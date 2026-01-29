export type Branch = 'Aljabar' | 'Geometri' | 'Aritmatika' | 'Kalkulus' | 'Statistika & Probabilitas';
export type QuestionType = 'Multiple Choice' | 'Essay';
export type Difficulty = 'Mudah' | 'Sedang' | 'Sulit';

export interface QuizSettings {
    numQuestions: number;
    branches: Branch[];
    types: QuestionType[];
    difficulty: Difficulty;
}

export interface Question {
    id: string;
    question: string;
    options: string[];
    answer: string;
    explanation: string;
}

export interface QuizHistory {
    id: string;
    date: number;
    score: number;
    total: number;
    settings: QuizSettings;
    duration: string;
}

export interface QuizState {
    settings: QuizSettings;
    questions: Question[];
    userAnswers: Record<number, string>; // index -> answer string (or option label)
    status: 'idle' | 'generating' | 'ongoing' | 'completed';
    currentIndex: number;
    startTime: number | null;
    endTime: number | null;
    isMobileNavOpen: boolean;
    history: QuizHistory[];
}
