"use client";

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '../../stores/quiz-store';
import { Button } from '../../components/base/buttons/button';
import { Badge, BadgeWithIcon } from '../../components/base/badges/badges';
import { FeaturedIcon } from '../../components/foundations/featured-icon/featured-icon';
import { Trophy01, RefreshCcw01, CheckCircle, XCircle, InfoCircle, Clock } from '@untitledui/icons';
import { cx } from '../../utils/cx';
import { Markdown } from '../../components/shared/markdown';

export const ResultPage = () => {
    const router = useRouter();
    const { questions, userAnswers, startTime, endTime, resetQuiz } = useQuizStore();

    const stats = useMemo(() => {
        const correct = questions.filter((q, idx) => userAnswers[idx] === q.answer).length;
        const total = questions.length;
        const score = total > 0 ? Math.round((correct / total) * 100) : 0;

        let durationStr = "N/A";
        if (startTime && endTime) {
            const diff = Math.floor((endTime - startTime) / 1000); // seconds
            const mins = Math.floor(diff / 60);
            const secs = diff % 60;
            durationStr = `${mins}m ${secs}s`;
        }

        return { correct, total, score, durationStr };
    }, [questions, userAnswers, startTime, endTime]);

    const handleReset = () => {
        resetQuiz();
        router.push('/');
    };

    if (questions.length === 0) {
        return (
            <div className="min-h-screen bg-primary flex items-center justify-center p-6">
                <Button onClick={() => router.push('/')}>Kembali ke Beranda</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-primary flex flex-col items-center p-6 md:p-12">
            <div className="max-w-3xl w-full flex flex-col gap-10">

                {/* Score Summary Card */}
                <div className="bg-primary border border-secondary rounded-2xl p-10 shadow-lg text-center flex flex-col items-center gap-6 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1 bg-brand-solid" />

                    <FeaturedIcon icon={Trophy01} color="brand" size="lg" theme="modern" />

                    <div className="flex flex-col gap-1">
                        <h1 className="text-display-sm font-semibold text-primary">Ujian Selesai!</h1>
                        <p className="text-lg text-tertiary">Kerja bagus! Inilah rangkuman hasil ujian Anda.</p>
                    </div>

                    <div className="flex gap-4 md:gap-12 py-4">
                        <div className="flex flex-col items-center">
                            <span className="text-display-md font-bold text-brand-secondary">{stats.score}</span>
                            <span className="text-sm font-medium text-tertiary uppercase tracking-wider">Skor Akhir</span>
                        </div>
                        <div className="w-px bg-secondary self-stretch" />
                        <div className="flex flex-col items-center">
                            <span className="text-display-md font-bold text-brand-secondary">{stats.correct}/{stats.total}</span>
                            <span className="text-sm font-medium text-tertiary uppercase tracking-wider">Benar</span>
                        </div>
                        <div className="w-px bg-secondary self-stretch" />
                        <div className="flex flex-col items-center">
                            <div className="flex items-center gap-2">
                                <Clock className="size-5 text-tertiary" />
                                <span className="text-display-xs md:text-display-md font-bold text-brand-secondary">{stats.durationStr}</span>
                            </div>
                            <span className="text-sm font-medium text-tertiary uppercase tracking-wider">Durasi</span>
                        </div>
                    </div>

                    <Button size="xl" color="primary" iconLeading={RefreshCcw01} onClick={handleReset}>
                        Ulangi Ujian Kembali
                    </Button>
                </div>

                {/* Detailed Review Table/List */}
                <div className="flex flex-col gap-4">
                    <h2 className="text-display-xs font-semibold text-primary px-2">Review Soal</h2>
                    <div className="flex flex-col gap-4">
                        {questions.map((q, idx) => {
                            const isCorrect = userAnswers[idx] === q.answer;
                            return (
                                <div key={idx} className="bg-primary border border-secondary rounded-xl p-6 flex flex-col gap-4">
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex gap-3">
                                            <span className="text-md font-bold text-tertiary mt-0.5">{idx + 1}.</span>
                                            <Markdown
                                                content={q.question}
                                                className="text-md font-medium text-primary leading-relaxed"
                                            />
                                        </div>
                                        {isCorrect ? (
                                            <BadgeWithIcon color="success" size="md" iconLeading={CheckCircle}>Benar</BadgeWithIcon>
                                        ) : (
                                            <BadgeWithIcon color="error" size="md" iconLeading={XCircle}>Salah</BadgeWithIcon>
                                        )}
                                    </div>

                                    <div className="pl-8 flex flex-col gap-3">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs font-semibold text-tertiary uppercase tracking-wider">Jawaban Anda</span>
                                            <div className={cx(
                                                "text-sm p-2 rounded-lg border",
                                                isCorrect ? "bg-success-secondary/10 border-success-secondary text-success-tertiary" : "bg-error-secondary/10 border-error-secondary text-error-tertiary"
                                            )}>
                                                <Markdown content={userAnswers[idx]} />
                                            </div>
                                        </div>

                                        {!isCorrect && (
                                            <div className="flex flex-col gap-1">
                                                <span className="text-xs font-semibold text-tertiary uppercase tracking-wider">Jawaban Benar</span>
                                                <div className="text-sm p-2 rounded-lg border border-success-secondary bg-success-secondary/10 text-success-tertiary">
                                                    <Markdown content={q.answer} />
                                                </div>
                                            </div>
                                        )}

                                        {q.explanation && (
                                            <div className="mt-2 bg-secondary/50 rounded-lg p-3 flex gap-3">
                                                <InfoCircle className="size-5 text-brand-secondary shrink-0 mt-0.5" />
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-xs font-bold text-brand-secondary uppercase">Pembahasan</span>
                                                    <Markdown
                                                        content={q.explanation}
                                                        className="text-sm text-secondary"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="pb-12 text-center">
                    <Button color="secondary" onClick={handleReset}>
                        Kembali ke Menu Utama
                    </Button>
                </div>
            </div>
        </div>
    );
};
