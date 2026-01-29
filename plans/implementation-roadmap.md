# Implementation Roadmap: Matematika AI Test

## Phase 1: Project Foundation & Store Setup
- [ ] Initialize Store (`/stores/quiz-store/index.tsx`)
  - State: `settings`, `questions`, `currentStep`, `userAnswers`, `isGenerating`.
  - Actions: `setSettings`, `addQuestion`, `setAnswer`, `resetQuiz`.
  - Middleware: `persist` (localStorage).
- [ ] Define Types (`/types/quiz.ts`)
  - `Question`, `QuizSettings`, `UserAnswer`.

## Phase 2: Dify Service Integration
- [ ] Create Dify Service (`/services/dify/index.tsx`)
  - Integration with `DIFY_HOST` and `DIFY_EXAMS_QUESTIONS_GENERATOR_TOKEN`.
  - Function `generateQuestionChunk(index, settings)`:
    - Formats payload: `"{index}, Branch: [...], Type: [...], Difficulty: ..."`
    - Handles fetching and error management.
- [ ] Setup API Route (Optional, if CORS/Secrets need protection) or direct client call if safe.

## Phase 3: Main Page Implementation (`/app/page.tsx` or `/app/config/index.tsx`)
- [ ] Build Configuration Form using Untitled UI.
  - Number input (1-50).
  - Checkbox Group for Branches.
  - Checkbox Group for Question Types.
- [ ] Logic for "Start Test" -> Initialize store and navigate to `/playground`.

## Phase 4: Playground Implementation (`/app/playground/index.tsx`)
- [ ] Question Card Component (`/components/question-card/index.tsx`).
- [ ] Generation Loop Logic:
  - Fetch question $N$, wait, display, allow answer, fetch $N+1$ or finish.
- [ ] Loading states per question chunk.

## Phase 5: Result Page Implementation (`/app/result/index.tsx`)
- [ ] Score calculation logic.
- [ ] Result Summary components (Untitled UI).
- [ ] "Retake Test" functionality.

## Phase 6: Polish & Refactoring
- [ ] Re-use components across pages.
- [ ] Implement responsive design with Untitled UI tokens.
- [ ] Ensure SEO best practices.
- [ ] Final Build & Linting.

## Folder Structure Reference
```text
/app
  /playground
    page.tsx (calls index.tsx)
    index.tsx
  /result
    page.tsx
    index.tsx
  layout.tsx
  page.tsx
/components
  /form
    index.tsx
  /question-card
    index.tsx
/hooks
  /use-quiz.tsx
/stores
  /use-quiz-store.tsx
/services
  /dify.ts
```
