"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
    getScheduledRegistrationState,
    type RegistrationScheduleState,
} from "@/lib/site";

export default function RegistrationClosedPage() {
    const router = useRouter();
    const [regState, setRegState] = useState<RegistrationScheduleState>("closed");

    useEffect(() => {
        let active = true;

        async function checkStatus() {
            try {
                const res = await fetch("/api/registration/status");
                const data = await res.json().catch(() => null);
                if (!active) return;

                if (data && typeof data.registration_open === "boolean") {
                    if (data.registration_open) {
                        router.replace("/registration");
                        return;
                    }
                    setRegState(data.registration_state === "upcoming" ? "upcoming" : "closed");
                    return;
                }
            } catch {
                // Fallback to local timeline schedule
            }

            if (!active) return;
            const scheduled = getScheduledRegistrationState();
            if (scheduled === "open") {
                router.replace("/registration");
            } else {
                setRegState(scheduled);
            }
        }

        checkStatus();
        return () => {
            active = false;
        };
    }, [router]);

    const isUpcoming = regState === "upcoming";

    return (
        <main className="min-h-screen bg-bg relative overflow-hidden">
            <Navbar />

            {/* Dot background */}
            <div className="absolute inset-0 dot-bg opacity-30 pointer-events-none" />

            <div className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] px-4">
                <div className="max-w-lg w-full text-center space-y-8">
                    {/* Icon with animation */}
                    <div className="flex justify-center">
                        <div className="relative">
                            <div
                                className={`absolute inset-0 rounded-full animate-ping ${
                                    isUpcoming ? "bg-teal-bright/20" : "bg-red-500/20"
                                }`}
                            />
                            <div
                                className={`relative p-6 rounded-full shadow-lg ${
                                    isUpcoming
                                        ? "bg-gradient-to-br from-teal-bright to-teal shadow-teal-500/30"
                                        : "bg-gradient-to-br from-red-500 to-red-700 shadow-red-500/30"
                                }`}
                            >
                                <svg
                                    className="w-12 h-12 text-white"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    {isUpcoming ? (
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    ) : (
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                        />
                                    )}
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Title */}
                    <div className="space-y-4">
                        <h1 className="text-3xl md:text-4xl font-bold text-ink font-pixel tracking-wide">
                            {isUpcoming ? "REGISTRATION OPENS SOON" : "REGISTRATION CLOSED"}
                        </h1>
                        <div
                            className={`w-24 h-1 mx-auto rounded-full ${
                                isUpcoming
                                    ? "bg-gradient-to-r from-teal-bright to-teal"
                                    : "bg-gradient-to-r from-red-500 to-red-700"
                            }`}
                        />
                    </div>

                    {/* Description */}
                    <p className="text-muted text-base md:text-lg max-w-md mx-auto leading-relaxed">
                        {isUpcoming
                            ? "Applications for NUCPA 2027 will open automatically on December 15th, 2026 and close on February 2nd, 2027."
                            : "Registration for NUCPA is currently closed. Please check back later or follow our social media channels for updates."}
                    </p>

                    {/* Info box */}
                    <div
                        className={`rounded-xl p-4 max-w-md mx-auto border ${
                            isUpcoming
                                ? "bg-teal-50 border-teal-200"
                                : "bg-red-50 border-red-200"
                        }`}
                    >
                        <div className="flex items-center gap-3 text-left">
                            <div className="flex-shrink-0">
                                <span className="relative flex h-3 w-3">
                                    <span
                                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                                            isUpcoming ? "bg-teal-400" : "bg-red-400"
                                        }`}
                                    />
                                    <span
                                        className={`relative inline-flex rounded-full h-3 w-3 ${
                                            isUpcoming ? "bg-teal-500" : "bg-red-500"
                                        }`}
                                    />
                                </span>
                            </div>
                            <p
                                className={`text-sm font-medium ${
                                    isUpcoming ? "text-teal-800" : "text-red-700"
                                }`}
                            >
                                {isUpcoming
                                    ? "Registration opens on December 15th, 2026 (Cairo time)."
                                    : "New team registrations are not being accepted at this time."}
                            </p>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 px-8 py-3 bg-teal-bright text-white font-pixel text-sm rounded-lg hover:bg-teal-600 transition-all duration-200 hover:shadow-lg hover:shadow-teal-500/30"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            RETURN HOME
                        </Link>
                        <Link
                            href="/#contact"
                            className="inline-flex items-center gap-2 px-8 py-3 border-2 border-ink/20 text-ink font-pixel text-sm rounded-lg hover:border-teal-bright hover:text-teal-bright transition-all duration-200"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            CONTACT US
                        </Link>
                    </div>
                </div>
            </div>

            <Footer />
        </main>
    );
}
