"use client";

import Image from "next/image";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PixelButton from "@/components/ui/PixelButton";
import { TIMELINE_ITEMS } from "@/data/content";
import {
  REGISTRATION_CLOSE_ISO,
  REGISTRATION_OPEN_ISO,
  getNextTimelineStage,
  getScheduledRegistrationState,
  type RegistrationScheduleState,
} from "@/lib/site";
import { useGoogleLogin } from "@/hooks/useGoogleLogin";

function pad2(n: number) {
  return n.toString().padStart(2, "0");
}

interface BackendRegistrationStatus {
  registration_open: boolean;
  registration_state?: RegistrationScheduleState;
  auto_registration_schedule?: boolean;
  registration_open_at?: string | null;
  registration_close_at?: string | null;
}

function useNextStageCountdown() {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const nextStage = useMemo(() => {
    if (nowMs === null) return TIMELINE_ITEMS[0];
    return getNextTimelineStage(nowMs);
  }, [nowMs]);

  const diffMs = useMemo(() => {
    if (nowMs === null || !nextStage) return 0;
    return Math.max(0, new Date(nextStage.isoDate).getTime() - nowMs);
  }, [nowMs, nextStage]);

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / (3600 * 24));
  const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { nowMs, nextStage, days, hours, minutes, seconds };
}

export default function Hero() {
  const { nowMs, nextStage, days, hours, minutes, seconds } = useNextStageCountdown();
  const [backendStatus, setBackendStatus] = useState<BackendRegistrationStatus | null>(null);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    fetch("/api/registration/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.registration_open === "boolean") {
          setBackendStatus(data);
        }
      })
      .catch(() => {
        // Fallback to local timeline schedule
      });
    return () => {
      active = false;
    };
  }, []);

  const registrationState: RegistrationScheduleState = useMemo(() => {
    if (backendStatus && backendStatus.auto_registration_schedule === false) {
      return backendStatus.registration_open ? "open" : "closed";
    }
    const openIso = backendStatus?.registration_open_at || REGISTRATION_OPEN_ISO;
    const closeIso = backendStatus?.registration_close_at || REGISTRATION_CLOSE_ISO;
    if (nowMs === null) {
      return backendStatus?.registration_state ?? "upcoming";
    }
    return getScheduledRegistrationState(nowMs, openIso, closeIso);
  }, [backendStatus, nowMs]);

  const handleLoginSuccess = useMemo(() => {
    return () => router.push("/registration");
  }, [router]);

  const { login, isLoading } = useGoogleLogin({
    onSuccess: handleLoginSuccess,
  });

  const handlePrimaryAction = () => {
    if (registrationState === "upcoming") {
      router.push("/registration-closed");
      return;
    }
    login();
  };

  const primaryLabel = isLoading
    ? "OPENING..."
    : registrationState === "upcoming"
      ? "OPENS DEC 15"
      : registrationState === "closed"
        ? "TEAM PORTAL"
        : "REGISTER NOW";

  return (
    <section id="home">
      <div className="container-max">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center">
          <div>
            <h1 className="font-pixel text-4xl lg:text-7xl text-teal-bright pixel-outline">
              JOIN THE
            </h1>
            <h1 className="font-pixel text-4xl lg:text-7xl pt-6 text-teal-bright pixel-outline">
              CODING ARENA
            </h1>

            <p className="mt-4 text-lg font-semibold tracking-widest max-w-md">
              Egypt&apos;s largest student-led
              <br />
              problem-solving competition
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              <PixelButton onClick={handlePrimaryAction} variant="primary">
                {primaryLabel}
              </PixelButton>
              <PixelButton href="#about" variant="outline-red">
                LEARN MORE
              </PixelButton>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <Image
              src="/assets/dots-octopus.png"
              alt="Hero character - Octopus with laptop"
              width={480}
              height={480}
              className="w-[300px] sm:w-[380px] lg:w-[480px] h-auto select-none"
              priority
            />
          </div>
        </div>

        <div className="text-center">
          <p className="text-xs sm:text-xl font-semibold">
            {nextStage ? (
              <>
                {nextStage.countdownText}{" "}
                <span className="font-bold">{nextStage.date.toUpperCase()}</span>
              </>
            ) : (
              <span className="font-bold">NUCPA 2027 HAS CONCLUDED</span>
            )}
          </p>

          <div className="mt-4 flex items-center justify-center gap-8 sm:gap-24">
            <TimeBox value={days} label="days" />
            <TimeBox value={hours} label="hours" />
            <TimeBox value={minutes} label="min" />
            <TimeBox value={seconds} label="sec" />
          </div>
        </div>
      </div>
    </section>
  );
}

function TimeBox({ value, label }: { value: number; label: string }) {
  const display = label === "hours" || label === "min" || label === "sec" ? pad2(value) : String(value);
  return (
    <div className="text-center">
      <div className="font-pixel text-4xl sm:text-7xl text-ink2 tracking-wider">
        {display}
      </div>
      <div className="mt-2 text-sm text-muted">{label}</div>
    </div>
  );
}
