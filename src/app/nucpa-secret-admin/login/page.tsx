"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGoogleLogin } from "@/hooks/useGoogleLogin";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PixelButton from "@/components/ui/PixelButton";

export default function AdminLoginPage() {
    const router = useRouter();

    const handleSuccess = useCallback(() => {
        router.push("/nucpa-secret-admin/dashboard");
    }, [router]);

    const { login, isLoading, error } = useGoogleLogin({
        scope: "admin",
        onSuccess: handleSuccess,
    });

    // If already authenticated with a valid admin session, go straight to dashboard
    useEffect(() => {
        let active = true;
        fetch("/api/registration/check-admin/")
            .then((res) => {
                if (active && res.ok) {
                    router.replace("/nucpa-secret-admin/dashboard");
                }
            })
            .catch(() => {
                // Not logged in
            });
        return () => {
            active = false;
        };
    }, [router]);

    return (
        <div className="flex flex-col min-h-screen bg-bg">
            <Navbar />
            <main className="flex-grow flex items-center justify-center py-12 px-4 bg-dots-about">
                <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="text-center mb-8">
                        <h1 className="font-pixel text-3xl sm:text-5xl text-teal-bright pixel-outline mb-2">
                            ADMIN ACCESS
                        </h1>
                        <p className="text-muted text-sm font-bold uppercase tracking-widest">
                            Authorized Gmail Accounts Only
                        </p>
                    </div>

                    <div className="bg-white border-2 border-line p-8 rounded-3xl shadow-xl relative overflow-hidden">
                        {/* Decorative background element */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-teal/5 rounded-bl-full -mr-16 -mt-16 pointer-events-none" />

                        {error && (
                            <div className="mb-6 p-4 rounded-xl bg-red/5 border border-red/20 text-red text-sm font-bold text-center">
                                {error}
                            </div>
                        )}

                        <div className="space-y-6 text-center">
                            <div className="mx-auto w-14 h-14 rounded-2xl bg-teal/10 border border-teal/20 flex items-center justify-center">
                                <svg className="w-7 h-7" viewBox="0 0 24 24" aria-hidden="true">
                                    <path
                                        fill="#4285F4"
                                        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.17 7.17 0 0 1-10.67-3.76H1.39v3.09A12 12 0 0 0 12 24Z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.39 14.33a7.2 7.2 0 0 1 0-4.66V6.58H1.39a12 12 0 0 0 0 10.84l4-3.09Z"
                                    />
                                    <path
                                        fill="#EA4335"
                                        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.58l4 3.09A7.16 7.16 0 0 1 12 4.77Z"
                                    />
                                </svg>
                            </div>

                            <div className="space-y-2">
                                <h2 className="font-pixel text-lg text-ink2">
                                    SIGN IN WITH GMAIL
                                </h2>
                                <p className="text-xs text-muted font-medium leading-relaxed">
                                    Sign in with your assigned NUCPA Gmail account. Access level (Admin or Moderator) is granted automatically.
                                </p>
                            </div>

                            <div className="pt-2">
                                <PixelButton
                                    type="button"
                                    onClick={login}
                                    variant="primary"
                                    className="w-full py-4 text-base sm:text-lg"
                                    disabled={isLoading}
                                >
                                    {isLoading ? "CONNECTING TO GOOGLE..." : "SIGN IN WITH GOOGLE"}
                                </PixelButton>
                            </div>
                        </div>
                    </div>

                    <p className="mt-8 text-center text-xs text-muted font-bold uppercase tracking-widest opacity-50">
                        &copy; {new Date().getFullYear()} Nile University Competitive Programming Arena
                    </p>
                </div>
            </main>
            <Footer />
        </div>
    );
}
