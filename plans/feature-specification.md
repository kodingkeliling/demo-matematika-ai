# Feature Specification: Matematika AI Test

## Project Overview
A simple, AI-powered mathematics testing application where users can generate custom math tests based on specific branches of mathematics, difficulty levels, and question types. The app will use Dify as the brainstorming engine for generating questions.

## Core Features

### 1. Configuration (Main Page)
- **Question Volume**: Input field for number of questions (Limit: 1-50).
- **Subject Branches**: Multi-select checkboxes for:
  - Aljabar (Algebra)
  - Geometri (Geometry)
  - Aritmatika (Arithmetic)
  - Kalkulus (Calculus)
  - Statistika & Probabilitas (Statistics & Probability)
- **Question Types**: 
  - Multiple Choice (Active)
  - Essay (Coming Soon - Disabled)
- **Difficulty Selection**: Integrated into the generation logic (Mudah, Sedang, Sulit).

### 2. Playground (Quiz Page)
- **Chunk-based Generation**: Questions are fetched from Dify one by one to optimize token usage and response time.
- **Interactive Interface**: 
  - Progress indicator.
  - Question display with options.
  - Navigation between questions (if applicable, though chunk-based might imply sequential).
- **Local State**: Current progress and answers stored in `localStorage`.

### 3. Results (Result Page)
- **Score Summary**: Final score based on correct answers.
- **Detailed Review**: List of questions, user answers, and correct answers.
- **Persistence**: Results accessible even after refresh (stored in `localStorage`).

## Technical Constraints
- **Framework**: Next.js (App Router) with kebab-case folder structure and `index.tsx` files.
- **UI Architecture**: Re-usable components from Untitled UI.
- **State Management**: Custom hooks and Zustand stores with `localStorage` persistence.
- **AI Integration**: Dify Workflow/App via `POST /completion-messages` or dedicated workflow endpoint.
- **No Database**: All data is client-side only.

## Dify Integration Logic
Each question is requested individually using the key `request` in the payload.
**Payload Example:**
`"1, Branch: ['Aljabar'], Type: ['Multiple Choice'], Difficulty: Sedang"`
