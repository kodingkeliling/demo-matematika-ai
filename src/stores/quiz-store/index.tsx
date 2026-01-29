"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { QuizSettings, Question, QuizState, QuizHistory } from '../../types/quiz/index';

interface QuizActions {
    setSettings: (settings: QuizSettings) => void;
    addQuestion: (question: Question) => void;
    setAnswer: (index: number, answer: string) => void;
    setStatus: (status: QuizState['status']) => void;
    setCurrentIndex: (index: number) => void;
    startQuiz: () => void;
    completeQuiz: () => void;
    resetQuiz: () => void;
    toggleMobileNav: (open?: boolean) => void;
    clearHistory: () => void;
}

const initialState: QuizState = {
    settings: {
        numQuestions: 10,
        branches: ['Aljabar'],
        types: ['Multiple Choice'],
        difficulty: 'Sedang',
    },
    questions: [],
    userAnswers: {},
    status: 'idle',
    currentIndex: 0,
    startTime: null,
    endTime: null,
    isMobileNavOpen: false,
    history: [],
};

export const useQuizStore = create<QuizState & QuizActions>()(
    persist(
        (set) => ({
            ...initialState,

            setSettings: (settings) => set({ settings }),
            addQuestion: (question) => set((state) => ({
                questions: [...state.questions, question]
            })),
            setAnswer: (index, answer) => set((state) => ({
                userAnswers: { ...state.userAnswers, [index]: answer }
            })),
            setStatus: (status) => set({ status }),
            setCurrentIndex: (index) => set({ currentIndex: index }),

            startQuiz: () => set({
                status: 'generating',
                questions: [],
                userAnswers: {},
                currentIndex: 0,
                startTime: Date.now(),
                endTime: null
            }),

            completeQuiz: () => set((state) => {
                const correct = state.questions.filter((q, idx) => state.userAnswers[idx] === q.answer).length;
                const total = state.questions.length;
                const score = total > 0 ? Math.round((correct / total) * 100) : 0;
                const endTime = Date.now();
                const durationMs = state.startTime ? endTime - state.startTime : 0;
                const secs = Math.floor(durationMs / 1000) % 60;
                const mins = Math.floor(durationMs / (1000 * 60));

                const newEntry: QuizHistory = {
                    id: `hist-${Date.now()}`,
                    date: endTime,
                    score,
                    total,
                    settings: { ...state.settings },
                    duration: `${mins}m ${secs}s`
                };

                return {
                    status: 'completed',
                    endTime,
                    history: [newEntry, ...(state.history || [])]
                };
            }),

            resetQuiz: () => set((state) => ({
                ...initialState,
                history: state.history // Persist history through resets
            })),
            clearHistory: () => set({ history: [] }),
            toggleMobileNav: (open) => set((state) => ({
                isMobileNavOpen: open !== undefined ? open : !state.isMobileNavOpen
            })),
        }),
        {
            name: 'matematika-ai-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
);
