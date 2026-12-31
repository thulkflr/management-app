// app/login/page.js
'use client';

import { Suspense } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import logoOnCarbon from "@/assets/logo-full.png";
import logoOnIvory from "@/assets/logo-full-light.png";
import LoginButton from "@/components/auth/LoginButton";
import ThemeToggle from "@/components/ui/ThemeToggle";

function LoginError() {
    const error = useSearchParams().get("error");
    if (!error) return null;

    const denied = error === "AccessDenied" || error === "Configuration";
    return (
        <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger/8 p-3 text-sm">
            <AlertCircle size={17} className="mt-0.5 flex-shrink-0 text-danger" aria-hidden />
            <p>{denied
                ? "This account does not have access. Ask the studio admin to add your email, then try again."
                : "Sign-in did not finish. Please try again."}</p>
        </div>
    );
}

export default function LoginPage() {
    return (
        <main className="grid min-h-dvh grid-rows-[32dvh_1fr] bg-background text-foreground lg:grid-cols-[1.2fr_1fr] lg:grid-rows-1">
            {/* The logo panel wears the opposite theme on purpose, to break up the page colour.
                The carbon file is opaque in exactly this panel colour, and unoptimized keeps it
                exact so its edges never show. */}
            <div className="flex items-center justify-center bg-foreground px-6 sm:px-12 lg:px-14">
                <Image src={logoOnIvory} alt="Caprice Visual House" loading="eager" unoptimized className="login-mark h-auto w-full max-w-[720px] light:hidden" />
                <Image src={logoOnCarbon} alt="Caprice Visual House" loading="eager" unoptimized className="login-mark hidden h-auto w-full max-w-[720px] light:block" />
            </div>

            <section className="relative flex flex-col px-6 pb-8 pt-10 sm:px-12 lg:justify-center lg:py-12">
                <ThemeToggle className="absolute! right-4 top-4" />
                <div className="mx-auto w-full max-w-sm">
                    <h1 className="text-3xl font-semibold tracking-tight lg:text-4xl">Welcome back</h1>
                    <p className="mt-3 text-[15px] leading-relaxed text-text-muted">Sign in to see your shoots, tasks and finances.</p>
                    <Suspense>
                        <LoginError />
                    </Suspense>
                    <div className="mt-8"><LoginButton /></div>
                    <p className="mt-5 text-[13px] leading-relaxed text-text-muted">Only for the Caprice team. If you are new, ask the studio admin to add your email first.</p>
                </div>
            </section>
        </main>
    );
}
