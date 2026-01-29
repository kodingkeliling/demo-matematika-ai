import type { QuizSettings, Question } from '../../types/quiz';

const DIFY_HOST = process.env.NEXT_PUBLIC_DIFY_HOST;
const DIFY_API_KEY = process.env.NEXT_PUBLIC_DIFY_API_KEY;

export interface DifyResponse {
    answer: string;
    metadata?: any;
}

export const generateQuestionChunk = async (index: number, settings: QuizSettings): Promise<Question> => {
    const branchesStr = `["${settings.branches.join('", "')}"]`;
    const typesStr = `["${settings.types.join('", "')}"]`;
    const prompt = `Question number ${index}, Topic: ${branchesStr}, Type: ${typesStr}, Difficulty: ${settings.difficulty}`;

    try {
        const response = await fetch(`${DIFY_HOST}/workflows/run`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${DIFY_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                inputs: {
                    request: prompt
                },
                response_mode: 'blocking',
                user: 'matematika-ai-user'
            }),
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(`Dify API error: ${errData.message || response.statusText}`);
        }

        const data = await response.json();

        if (data.data?.status === 'failed' || data.error) {
            throw new Error(`Dify Workflow failed: ${data.data?.error || data.error || 'Unknown error'}`);
        }

        let result = data.data?.outputs?.result || data.data?.outputs?.text || data.data?.outputs?.output;

        if (!result) {
            console.error("Dify Full Response Data:", JSON.stringify(data, null, 2));
            throw new Error("No result received from AI Workflow. Check console for details.");
        }

        // Handle case where result itself is further escaped (as seen with some models)
        if (typeof result === 'string' && result.includes('\\\\')) {
            result = result.replace(/\\\\/g, '\\');
        }

        // Expected format: Question|->['Opt1','Opt2','Opt3','Opt4']|->Answer|->Branch|->Type<_>
        try {
            const cleanResult = result.replace('<_>', '').trim();
            const parts = cleanResult.split('|->');

            if (parts.length < 3) {
                throw new Error("Invalid output format from AI.");
            }

            const question = parts[0].trim();
            const rawOptions = parts[1].trim(); // "['Opt1', 'Opt2', ...]"
            const answer = parts[2].trim();

            // Parse options array: ['A','B'] or ["A","B"]
            const options: string[] = [];
            // Match content between either '...' or "..."
            const optionMatch = rawOptions.match(/['"]((?:\\.|[^'"])*)['"]/g);
            if (optionMatch) {
                optionMatch.forEach((m: string) => {
                    options.push(m.slice(1, -1)); // Remove the quotes
                });
            }

            return {
                id: `q-${index}-${Date.now()}`,
                question,
                options: options.length > 0 ? options : [answer], // Fallback
                answer,
                explanation: "Pembahasan otomatis dari AI."
            };
        } catch (parseError) {
            console.error("Failed to parse Dify output:", result);
            throw new Error("Gagal memproses format soal dari AI.");
        }
    } catch (error) {
        console.error("Error generating question chunk:", error);
        throw error;
    }
};
