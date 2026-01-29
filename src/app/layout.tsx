import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { RouteProvider } from "../providers/router-provider";
import { Theme } from "../providers/theme";
import "../styles/globals.css";
import { cx } from "../utils/cx";

const inter = Inter({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-inter",
});

export const metadata: Metadata = {
    title: "Matematika AI",
    description: "Uji kemampuan matematika Anda dengan soal AI",
    icons: {
        icon: "/logo.png",
    },
};

export const viewport: Viewport = {
    themeColor: "#7f56d9",
    colorScheme: "light dark",
};

import { Navbar } from "../components/shared/navbar";

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={cx(inter.variable, "bg-primary antialiased")}>
                <RouteProvider>
                    <Theme>
                        <div className="flex flex-col min-h-screen">
                            <Navbar />
                            <main className="flex-1">{children}</main>
                        </div>
                    </Theme>
                </RouteProvider>
            </body>
        </html>
    );
}
