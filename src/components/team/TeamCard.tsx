"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import {
  getMemberInitials,
  type PersonProfile,
  type TeamYear,
} from "@/data/team";

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

interface TeamCardProps {
  profile: PersonProfile;
  role: string;
  years?: readonly TeamYear[];
  badge?: string;
  featured?: boolean;
}

export default function TeamCard({
  profile,
  role,
  years,
  badge,
  featured = false,
}: TeamCardProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(profile.image) && !imgError;
  const initials = getMemberInitials(profile.name);

  if (featured) {
    return (
      <article className="group relative mx-auto max-w-2xl overflow-hidden rounded-xl2 border border-line bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-teal/50 hover:shadow-xl">
        <div className="flex flex-col sm:flex-row items-center gap-6 p-6 sm:p-8">
          <div className="relative h-36 w-36 sm:h-40 sm:w-40 shrink-0 overflow-hidden rounded-2xl border-2 border-teal/20 bg-bg">
            {showImage && profile.image ? (
              <Image
                src={profile.image}
                alt={profile.name}
                fill
                sizes="160px"
                unoptimized
                loading="lazy"
                onError={() => setImgError(true)}
                className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,rgba(56,177,192,0.16),rgba(255,77,92,0.12))]">
                <span className="font-pixel text-3xl text-teal">{initials}</span>
              </div>
            )}
          </div>

          <div className="flex-1 text-center sm:text-left">
            {badge && (
              <span className="inline-block rounded-full bg-red px-4 py-1 font-pixel text-[10px] tracking-wider text-white shadow-sm">
                {badge}
              </span>
            )}
            <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-ink">
              {profile.name}
            </h3>
            <p className="mt-1 text-sm sm:text-base font-semibold text-teal">
              {role}
            </p>

            {profile.linkedin && (
              <div className="mt-4 flex justify-center sm:justify-start">
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${profile.name} on LinkedIn`}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-bg/60 px-4 py-1.5 text-xs font-semibold text-ink2 transition-all duration-200 hover:border-[#0A66C2] hover:bg-[#0A66C2] hover:text-white"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  <span>LinkedIn</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl2 border border-line bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-teal/50 hover:shadow-xl">
      {/* Portrait Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-bg">
        {showImage && profile.image ? (
          <Image
            src={profile.image}
            alt={profile.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            unoptimized
            loading="lazy"
            onError={() => setImgError(true)}
            className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[linear-gradient(135deg,rgba(56,177,192,0.14),rgba(255,77,92,0.10))] p-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-teal/30 bg-white/80 shadow-sm">
              <span className="font-pixel text-2xl sm:text-3xl text-teal">
                {initials}
              </span>
            </div>
          </div>
        )}

        {/* Year Badges */}
        {years && years.length > 0 && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            {years.map((y) => (
              <span
                key={y}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide shadow-sm backdrop-blur-sm",
                  y === "2026"
                    ? "bg-teal/90 text-white"
                    : "bg-ink2/80 text-white"
                )}
              >
                {y}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Info Footer */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h4 className="text-base sm:text-lg font-bold text-ink leading-snug">
            {profile.name}
          </h4>
          <p className="mt-1 text-xs sm:text-sm font-semibold text-teal leading-relaxed">
            {role}
          </p>
        </div>

        {profile.linkedin && (
          <div className="mt-4 pt-3 border-t border-line/60 flex items-center justify-end">
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${profile.name} on LinkedIn`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg/60 px-3.5 py-1 text-xs font-semibold text-ink2 transition-all duration-200 hover:border-[#0A66C2] hover:bg-[#0A66C2] hover:text-white"
            >
              <LinkedInIcon className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
