"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '../../stores/quiz-store';
import { Input } from '../../components/base/input/input';
import { Checkbox } from '../../components/base/checkbox/checkbox';
import { Button } from '../../components/base/buttons/button';
import { Badge } from '../../components/base/badges/badges';
import type { Branch, QuestionType, Difficulty } from '../../types/quiz';
import { Zap, Clock, Check } from '@untitledui/icons';

const BRANCHES: Branch[] = ['Aljabar', 'Geometri', 'Aritmatika', 'Kalkulus', 'Statistika & Probabilitas'];
const DIFFICULTIES: Difficulty[] = ['Mudah', 'Sedang', 'Sulit'];

export const MainConfigPage = () => {
    const router = useRouter();
    const { setSettings, startQuiz, history, clearHistory } = useQuizStore();

    const [numQuestions, setNumQuestions] = useState(10);
    const [selectedBranches, setSelectedBranches] = useState<Branch[]>(['Aljabar']);
    const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>(['Multiple Choice']);
    const [difficulty, setDifficulty] = useState<Difficulty>('Sedang');

    const handleStart = () => {
        if (selectedBranches.length === 0) {
            alert('Pilih setidaknya satu cabang ilmu!');
            return;
        }

        setSettings({
            numQuestions,
            branches: selectedBranches,
            types: selectedTypes,
            difficulty,
        });

        startQuiz();
        router.push('/playground');
    };

    const toggleBranch = (branch: Branch) => {
        setSelectedBranches(prev =>
            prev.includes(branch) ? prev.filter(b => b !== branch) : [...prev, branch]
        );
    };

    return (
        <div className="min-h-screen bg-primary flex flex-col items-center py-12 px-6 overflow-y-auto">
            <div className="max-w-xl w-full flex flex-col gap-8">
                <div className="text-center flex flex-col gap-2">
                    <h1 className="text-display-sm font-semibold text-primary">Matematika AI Test</h1>
                    <p className="text-lg text-tertiary">Uji kemampuan matematika Anda dengan soal yang dibuat oleh AI.</p>
                </div>

                <div className="bg-primary border border-secondary rounded-2xl p-8 shadow-sm flex flex-col gap-8">
                    {/* Jumlah Soal */}
                    <div className="flex flex-col gap-2">
                        <Input
                            label="Jumlah Soal"
                            type="number"
                            value={numQuestions.toString()}
                            onChange={(val) => setNumQuestions(Math.min(50, Math.max(1, parseInt(val) || 1)))}
                            hint="Maksimal 50 soal"
                        />
                    </div>

                    {/* Cabang Ilmu */}
                    <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium text-secondary">Cabang Ilmu</label>
                        <div className="grid grid-cols-2 gap-3">
                            {BRANCHES.map((branch) => (
                                <Checkbox
                                    key={branch}
                                    label={branch}
                                    isSelected={selectedBranches.includes(branch)}
                                    onChange={() => toggleBranch(branch)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Tipe Soal */}
                    <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium text-secondary">Tipe Soal</label>
                        <div className="flex gap-4">
                            <Checkbox
                                label="Multiple Choice"
                                isSelected={selectedTypes.includes('Multiple Choice')}
                                isReadOnly
                            />
                            <Checkbox
                                label="Essay (Coming Soon)"
                                isDisabled
                                isSelected={false}
                            />
                        </div>
                    </div>

                    {/* Difficulty */}
                    <div className="flex flex-col gap-3">
                        <label className="text-sm font-medium text-secondary">Tingkat Kesulitan</label>
                        <div className="flex gap-2">
                            {DIFFICULTIES.map((d) => (
                                <Button
                                    key={d}
                                    size="sm"
                                    color={difficulty === d ? 'primary' : 'secondary'}
                                    onClick={() => setDifficulty(d)}
                                    className="flex-1"
                                >
                                    {d}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <Button
                        size="lg"
                        color="primary"
                        onClick={handleStart}
                        className="w-full mt-4"
                        iconTrailing={Zap}
                    >
                        Mulai Ujian
                    </Button>
                </div>

                {/* History Section */}
                {history && history.length > 0 && (
                    <div className="flex flex-col gap-4 mt-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="flex items-center justify-between px-2">
                            <h2 className="text-display-xs font-semibold text-primary">Riwayat Pengerjaan</h2>
                            <Button size="sm" color="secondary" onClick={clearHistory}>Hapus Riwayat</Button>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                            {history.map((entry) => (
                                <div key={entry.id} className="bg-primary border border-secondary rounded-xl p-5 flex flex-col gap-4 shadow-sm hover:border-brand-solid transition-colors group">
                                    <div className="flex justify-between items-start">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs font-bold text-brand-secondary uppercase tracking-widest">
                                                {new Date(entry.date).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </span>
                                            <h3 className="text-lg font-bold text-primary">
                                                {entry.settings.branches.join(', ')}
                                            </h3>
                                        </div>
                                        <div className="flex flex-col items-end gap-0">
                                            <span className="text-display-xs font-bold text-brand-solid">{entry.score}</span>
                                            <span className="text-xs font-medium text-tertiary uppercase">Skor</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-secondary pt-3 border-t border-secondary">
                                        <div className="flex items-center gap-1.5">
                                            <div className="size-5 rounded-full bg-success-50 flex items-center justify-center">
                                                <Check className="size-3 text-success-600" />
                                            </div>
                                            <span className="font-medium text-secondary">{entry.total} Soal</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <div className="size-5 rounded-full bg-brand-50 flex items-center justify-center">
                                                <Clock className="size-3 text-brand-600" />
                                            </div>
                                            <span className="font-medium text-secondary">{entry.duration}</span>
                                        </div>
                                        <div className="ml-auto">
                                            <Badge size="sm" color="blue" type="pill-color">{entry.settings.difficulty}</Badge>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
