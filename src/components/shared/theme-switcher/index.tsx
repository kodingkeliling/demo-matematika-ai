"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon01, Sun } from "@untitledui/icons";
import { Button } from "../../base/buttons/button";

export const ThemeSwitcher = () => {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return <div className="size-10" />;

    const isDark = theme === "dark" || theme === "dark-mode";

    return (
        <Button
            size="sm"
            color="secondary"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label="Toggle theme"
            className="rounded-full p-2 h-10 w-10 flex items-center justify-center p-0!"
        >
            {isDark ? (
                <Sun className="size-5 text-secondary" />
            ) : (
                <Moon01 className="size-5 text-secondary" />
            )}
        </Button>
    );
};
