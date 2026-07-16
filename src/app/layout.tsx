import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import { ThemeProvider } from "@/components/theme-provider";
import { ClerkProvider } from "@clerk/nextjs";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "AuraLearn | Browser-Native AI Tutor",
    description: "The world's first zero-infrastructure, offline-capable AI learning system.",
};
export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                {}
                {}
                <Script
                    id="theme-init"
                    strategy="beforeInteractive"
                    dangerouslySetInnerHTML={{
                        __html: `
                            (function() {
                                try {
                                    var theme = localStorage.getItem('auralearn-theme') || localStorage.getItem('theme');
                                    var systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                                    var effectiveTheme = theme === 'system' ? systemTheme : (theme || 'dark');
                                    document.documentElement.classList.toggle('dark', effectiveTheme === 'dark');
                                } catch (e) {}
                            })();
                        `,
                    }}
                />
            </head>
            <ClerkProvider>
                <body
                    className={`${inter.className} radial-bg min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50`}
                    suppressHydrationWarning
                >
                    <ThemeProvider
                        attribute="class"
                        defaultTheme="dark"
                        enableSystem
                        disableTransitionOnChange={false}
                        storageKey="auralearn-theme"
                    >
                        {children}
                    </ThemeProvider>
                </body>
            </ClerkProvider>
        </html>
    );
}