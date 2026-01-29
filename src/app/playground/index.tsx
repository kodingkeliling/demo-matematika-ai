"use client";

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '../../stores/quiz-store';
import { generateQuestionChunk } from '../../services/dify-service';
import { Button } from '../../components/base/buttons/button';
import { BadgeWithIcon } from '../../components/base/badges/badges';
import { Check, ChevronLeft, ChevronRight, Menu01, X, HelpCircle, AlertTriangle } from '@untitledui/icons';
import { cx } from '../../utils/cx';
import { Markdown } from '../../components/shared/markdown';
import { QuestionNav } from '../../components/shared/question-nav';
import { DialogTrigger as AriaDialogTrigger, Heading as AriaHeading } from "react-aria-components";
import { Dialog, Modal, ModalOverlay } from "../../components/application/modals/modal";
import { FeaturedIcon } from "../../components/foundations/featured-icon/featured-icon";

export const PlaygroundPage = () => {
    const router = useRouter();
    const {
        settings,
        questions,
        currentIndex,
        userAnswers,
        status,
        addQuestion,
        setAnswer,
        setCurrentIndex,
        completeQuiz,
        setStatus,
        isMobileNavOpen,
        toggleMobileNav
    } = useQuizStore();

    const [error, setError] = useState<string | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const fetchingRef = useRef(false);

    const currentQuestion = questions[currentIndex];
    const total = settings.numQuestions;
    const answeredCount = Object.keys(userAnswers).length;
    const allAnswered = answeredCount === total;

    // Generation Logic: Generate all at once
    useEffect(() => {
        if (status === 'idle') {
            router.replace('/');
            return;
        }

        const fetchAllQuestions = async () => {
            if (fetchingRef.current) return;

            if (questions.length >= total) {
                if (status === 'generating') setStatus('ongoing');
                return;
            }

            fetchingRef.current = true;

            // Fetch questions one by one
            for (let i = questions.length; i < total; i++) {
                try {
                    const newQuestion = await generateQuestionChunk(i + 1, settings);
                    addQuestion(newQuestion);
                } catch (err: any) {
                    setError(err.message || "Gagal membuat soal. Silakan coba lagi.");
                    fetchingRef.current = false;
                    return;
                }
            }
            setStatus('ongoing');
            fetchingRef.current = false;
        };

        if (status === 'generating') {
            fetchAllQuestions();
        }
    }, [status, questions.length, total, settings, addQuestion, router, setStatus]);

    const handleSelectAnswer = (option: string) => {
        setAnswer(currentIndex, option);
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    const handleNext = () => {
        if (currentIndex + 1 < questions.length) {
            setCurrentIndex(currentIndex + 1);
        } else if (questions.length === total) {
            setIsConfirmModalOpen(true);
        }
    };

    const handleFinish = () => {
        completeQuiz();
        router.push('/result');
    };

    if (error) {
        return (
            <div className="min-h-screen bg-primary flex items-center justify-center p-6 text-center">
                <div className="flex flex-col gap-4 max-w-md">
                    <h2 className="text-display-xs font-semibold text-error-primary">Waduh! Sepertinya ada masalah</h2>
                    <p className="text-secondary">{error}</p>
                    <Button onClick={() => { setError(null); setStatus('generating'); }}>Coba Lagi</Button>
                </div>
            </div>
        );
    }

    const isGenerating = questions.length < total;

    if (isGenerating) {
        return (
            <div className="min-h-screen bg-primary flex flex-col items-center justify-center p-6 text-center gap-8">
                <div className="relative size-32 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-secondary border-t-brand-solid animate-spin" />
                    <span className="text-xl font-bold text-brand-secondary">
                        {Math.round((questions.length / total) * 100)}%
                    </span>
                </div>
                <div className="flex flex-col gap-2">
                    <h2 className="text-display-xs font-semibold text-primary">Sedang Menyiapkan Soal</h2>
                    <p className="text-tertiary">Mohon tunggu sebentar, AI sedang meracik {total} soal untukmu...</p>
                    <p className="text-sm font-medium text-brand-secondary mt-2">Mendapatkan soal ke-{questions.length + 1}...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-primary flex flex-col items-center p-4 md:p-8 lg:p-12 overflow-x-hidden">
            {isMobileNavOpen && (
                <div className="fixed inset-0 z-[60] lg:hidden animate-in fade-in duration-200">
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => toggleMobileNav(false)} />
                    <div className="absolute right-0 top-0 bottom-0 w-80 bg-primary shadow-2xl animate-in slide-in-from-right duration-300 p-6 flex flex-col gap-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-primary">Daftar Soal</h3>
                            <button onClick={() => toggleMobileNav(false)} className="text-tertiary hover:text-primary transition-colors">
                                <X className="size-6" />
                            </button>
                        </div>
                        <QuestionNav onSelect={() => toggleMobileNav(false)} className="border-none p-0! shadow-none" />
                    </div>
                </div>
            )}

            <div className="max-w-6xl w-full flex flex-col lg:flex-row gap-8">
                {/* Side Nav - Desktop Only */}
                <div className="hidden lg:block w-80 shrink-0">
                    <QuestionNav />
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-6">
                    {/* Header / Info */}
                    <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                            <div className="flex flex-col gap-1">
                                <span className="text-sm font-semibold text-brand-secondary uppercase tracking-wider">
                                    Soal {currentIndex + 1} dari {total}
                                </span>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-xl font-bold text-primary truncate max-w-[200px] md:max-w-md">
                                        {settings.branches.join(', ')}
                                    </h2>
                                    <BadgeWithIcon color="blue" size="sm" iconLeading={Check}>
                                        {settings.difficulty}
                                    </BadgeWithIcon>
                                </div>
                            </div>

                            <Button
                                color="secondary"
                                size="sm"
                                className="lg:hidden"
                                iconLeading={Menu01}
                                onClick={() => toggleMobileNav(true)}
                            >
                                Soal
                            </Button>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div
                                className="h-full bg-brand-solid transition-all duration-300 ease-out"
                                style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
                            />
                        </div>
                    </div>

                    {/* Question Content */}
                    <div className="bg-primary border border-secondary rounded-3xl p-6 md:p-10 shadow-sm min-h-[500px] flex flex-col gap-10">
                        {currentQuestion && (
                            <div className="flex-1 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-3 duration-500">
                                <div className="flex flex-col gap-4">
                                    <span className="text-xs font-bold text-tertiary uppercase tracking-widest px-1">Pertanyaan</span>
                                    <Markdown
                                        content={currentQuestion.question}
                                        className="text-xl md:text-3xl font-medium text-primary leading-tight"
                                    />
                                </div>

                                <div className="flex flex-col gap-4">
                                    <span className="text-xs font-bold text-tertiary uppercase tracking-widest px-1">Pilihan Jawaban</span>
                                    <div className="grid grid-cols-1 gap-3">
                                        {currentQuestion.options.map((option, idx) => {
                                            const isSelected = userAnswers[currentIndex] === option;
                                            return (
                                                <button
                                                    key={idx}
                                                    onClick={() => handleSelectAnswer(option)}
                                                    className={cx(
                                                        "group flex items-start gap-4 p-5 rounded-2xl border transition-all text-left",
                                                        isSelected
                                                            ? "bg-brand-secondary/5 border-brand-solid ring-1 ring-brand-solid shadow-sm"
                                                            : "border-secondary hover:border-brand-solid bg-primary hover:bg-secondary/10"
                                                    )}
                                                >
                                                    <div className={cx(
                                                        "size-7 rounded-full border-2 flex items-center justify-center text-sm font-bold shrink-0 mt-0.5 transition-colors",
                                                        isSelected ? "bg-brand-solid border-brand-solid text-white" : "border-secondary text-tertiary group-hover:border-brand-solid group-hover:text-brand-solid"
                                                    )}>
                                                        {String.fromCharCode(65 + idx)}
                                                    </div>
                                                    <div className="flex-1 pt-0.5">
                                                        <Markdown
                                                            content={option}
                                                            className={cx(
                                                                "text-md md:text-lg",
                                                                isSelected ? "text-primary font-semibold" : "text-secondary"
                                                            )}
                                                        />
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="mt-auto pt-8 flex items-center justify-between border-t border-secondary">
                                    <Button
                                        size="lg"
                                        color="secondary"
                                        isDisabled={currentIndex === 0}
                                        onClick={handlePrev}
                                        iconLeading={ChevronLeft}
                                    >
                                        Sebelumnya
                                    </Button>

                                    <Button
                                        size="lg"
                                        color="primary"
                                        isDisabled={!userAnswers[currentIndex]}
                                        onClick={handleNext}
                                        iconTrailing={currentIndex + 1 === total ? undefined : ChevronRight}
                                    >
                                        {currentIndex + 1 === total ? 'Selesaikan Ujian' : 'Berikutnya'}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Confirmation Modal */}
            <AriaDialogTrigger isOpen={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
                <ModalOverlay isDismissable>
                    <Modal>
                        <Dialog>
                            <div className="relative w-full overflow-hidden rounded-2xl bg-primary shadow-xl sm:max-w-md">
                                <div className="flex flex-col gap-4 p-6 text-center items-center">
                                    <FeaturedIcon
                                        color={allAnswered ? "brand" : "warning"}
                                        size="lg"
                                        theme="light"
                                        icon={allAnswered ? Check : AlertTriangle}
                                    />

                                    <div className="flex flex-col gap-2">
                                        <AriaHeading slot="title" className="text-display-xs font-semibold text-primary">
                                            Sudahi Ujian Ini?
                                        </AriaHeading>
                                        <p className="text-md text-tertiary">
                                            {allAnswered
                                                ? "Kamu telah menjawab semua soal. Apakah kamu yakin ingin menyelesaikan ujian dan melihat hasilnya?"
                                                : `Kamu baru menjawab ${answeredCount} dari ${total} soal. Yakin ingin mengakhiri sekarang?`}
                                        </p>
                                    </div>

                                    <div className="flex flex-col w-full gap-3 mt-4">
                                        <Button color="primary" size="lg" className="w-full" onClick={handleFinish}>
                                            Ya, Selesaikan
                                        </Button>
                                        <Button color="secondary" size="lg" className="w-full" onClick={() => setIsConfirmModalOpen(false)}>
                                            Batal
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Dialog>
                    </Modal>
                </ModalOverlay>
            </AriaDialogTrigger>
        </div>
    );
};
