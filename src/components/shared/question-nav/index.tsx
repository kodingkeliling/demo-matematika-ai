"use client";

import React from 'react';
import { cx } from '../../../utils/cx';
import { useQuizStore } from '../../../stores/quiz-store';
import { Check } from '@untitledui/icons';

interface QuestionNavProps {
    onSelect?: (index: number) => void;
    className?: string;
}

export const QuestionNav = ({ onSelect, className }: QuestionNavProps) => {
    const {
        questions,
        userAnswers,
        currentIndex,
        setCurrentIndex,
        settings
    } = useQuizStore();

    const total = settings.numQuestions;

    return (
        <div className={cx("bg-primary border border-secondary rounded-2xl p-6 shadow-sm", className)}>
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h3 className="text-lg font-semibold text-primary">Navigasi Soal</h3>
                    <p className="text-sm text-tertiary">Pilih nomor untuk beralih soal</p>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                    {Array.from({ length: total }).map((_, idx) => {
                        const isAnswered = !!userAnswers[idx];
                        const isActive = currentIndex === idx;
                        const isGenerated = idx < questions.length;

                        return (
                            <button
                                key={idx}
                                disabled={!isGenerated}
                                onClick={() => {
                                    setCurrentIndex(idx);
                                    onSelect?.(idx);
                                }}
                                className={cx(
                                    "size-10 rounded-lg border flex items-center justify-center text-sm font-medium transition-all relative",
                                    isActive
                                        ? "bg-brand-solid border-brand-solid text-white"
                                        : isAnswered
                                            ? "bg-brand-secondary/5 border-brand-solid text-brand-secondary"
                                            : isGenerated
                                                ? "bg-primary border-secondary text-secondary hover:border-brand-solid"
                                                : "bg-secondary/20 border-secondary text-quaternary cursor-not-allowed"
                                )}
                            >
                                {idx + 1}
                                {isAnswered && !isActive && (
                                    <div className="absolute -top-1 -right-1 size-3 bg-success-solid rounded-full border-2 border-primary flex items-center justify-center">
                                        <Check className="size-2 text-white" strokeWidth={4} />
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-col gap-3 pt-4 border-t border-secondary">
                    <div className="flex items-center gap-2 text-xs text-secondary">
                        <div className="size-3 rounded-full bg-brand-solid" />
                        <span>Sedang Dikerjakan</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-secondary">
                        <div className="size-3 rounded-full bg-brand-secondary/20 border border-brand-solid" />
                        <span>Sudah Dijawab</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-secondary">
                        <div className="size-3 rounded-full bg-primary border border-secondary" />
                        <span>Belum Dijawab</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
