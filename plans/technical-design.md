# Technical Design: Matematika AI Test

## Application Architecture

### 1. State Management (Zustand + Persistence)
We will use Zustand to manage the quiz state. This allows for easy access across the three pages without complex prop drilling.
- **Store Path**: `my-app/src/stores/quiz-store/index.tsx`
- **Persistence**: `localStorage` will be used to store the `quizState` so users can resume after a refresh.

**State Shape:**
```typescript
interface QuizState {
  settings: {
    numQuestions: number;
    branches: string[];
    types: string[];
    difficulty: string;
  };
  questions: Array<{
    id: string;
    question: string;
    options: string[];
    answer: string;
    explanation: string;
  }>;
  userAnswers: Record<number, string>; // index -> answer
  status: 'idle' | 'generating' | 'ongoing' | 'completed';
  currentIndex: number;
}
```

### 2. Dify Integration (Chunk-based)
Instead of generating all questions at once, we call Dify for each question.
- **Environment Variables**:
  - `DIFY_HOST`: `https://api.dify.ai/v1`
  - `DIFY_EXAMS_QUESTIONS_GENERATOR_TOKEN`: `app-56mWELAsQWAyXFMJ4bE34nJO`
- **Request Pattern**:
  - Endpoint: `POST ${DIFY_HOST}/completion-messages`
  - Payload: `{ "inputs": { "request": "{index}, Branch: [...], Type: [...], Difficulty: ..." }, ... }`
  - *Note*: Dify typically returns a string. We will need the Dify workflow to return a JSON-stringified object containing the question, options, and correct answer.

### 3. Folder & File Structure (Strict Kebab-Case)
Following the requirement: **"folder kebab-case + index.tsx"**.
Example:
- `src/components/quiz-form/index.tsx`
- `src/components/question-card/index.tsx`
- `src/hooks/use-quiz/index.tsx`
- `src/services/dify-service/index.tsx`

For App Router pages:
- `src/app/playground/page.tsx` (Simple wrapper)
- `src/app/playground/index.tsx` (Main implementation)

### 4. UI Library: Untitled UI
- We will leverage the pre-installed components in `my-app/src/components/base`.
- Primarily and `CheckboxGroup`, `Input`, `Button`, and `Card` components.
