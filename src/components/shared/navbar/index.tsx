"use client";

import React from 'react';
import Link from 'next/link';
import { ThemeSwitcher } from '../theme-switcher';
import { Button } from '../../base/buttons/button';
import { Menu01 } from '@untitledui/icons';
import { usePathname } from 'next/navigation';
import { useQuizStore } from '../../../stores/quiz-store';

export const Navbar = () => {
    const pathname = usePathname();
    const isPlayground = pathname === '/playground';
    const { status, toggleMobileNav } = useQuizStore();

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-secondary bg-primary/80 backdrop-blur-md">
            <div className="mx-auto flex h-16 w-full max-w-container items-center justify-between px-4 lg:px-8">
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center gap-2.5 outline-focus-ring rounded-lg">
                        <img src="/logo.png" alt="Logo" className="size-8" />
                        <span className="text-xl font-bold text-primary tracking-tight">
                            Matematika AI
                        </span>
                    </Link>
                </div>

                <div className="flex items-center gap-3">
                    {isPlayground && (
                        <Button
                            size="sm"
                            color="secondary"
                            className="lg:hidden h-10 w-10 p-0! flex items-center justify-center"
                            aria-label="Menu Soal"
                            id="mobile-nav-toggle"
                            onClick={() => toggleMobileNav(true)}
                        >
                            <Menu01 className="size-5" />
                        </Button>
                    )}
                    <ThemeSwitcher />
                </div>
            </div>
        </nav>
    );
};
