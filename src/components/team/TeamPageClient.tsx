"use client";

import React, { useState } from "react";
import { cn } from "@/lib/cn";
import TeamCard from "@/components/team/TeamCard";
import TeamSection from "@/components/team/TeamSection";
import {
  COMMUNITY_LEADERS,
  FOUNDER,
  TEAM_DIVISIONS,
  TEAM_PROFILES,
  type TeamYearFilter,
} from "@/data/team";

const YEAR_FILTERS: { value: TeamYearFilter; label: string }[] = [
  { value: "all", label: "ALL YEARS" },
  { value: "2026", label: "2026" },
  { value: "2025", label: "2025" },
];

export default function TeamPageClient() {
  const [yearFilter, setYearFilter] = useState<TeamYearFilter>("all");

  const founderProfile = TEAM_PROFILES[FOUNDER.personId];
  const visibleLeaders = COMMUNITY_LEADERS.filter(
    (entry) => yearFilter === "all" || entry.years.includes(yearFilter)
  );

  return (
    <div className="container-max px-4 md:px-8 py-12 md:py-16">
      {/* Header */}
      <header className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-pixel text-ink mb-4 pixel-outline">
          MEET THE TEAM
        </h1>
        <p className="text-sm sm:text-lg text-muted font-medium leading-relaxed">
          The student leaders, problem setters, engineers, and organizers behind
          Egypt&apos;s largest student-led competitive programming arena.
        </p>

        {/* Year Filter Tabs (matches About & Scoreboard style) */}
        <div
          role="tablist"
          aria-label="Filter team by year"
          className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-6"
        >
          {YEAR_FILTERS.map((f) => {
            const isActive = yearFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setYearFilter(f.value)}
                className={cn(
                  "px-6 sm:px-8 py-1.5 rounded-full font-semibold text-sm sm:text-[16px] tracking-wide transition-all duration-200 cursor-pointer",
                  isActive
                    ? "bg-red text-white shadow-sm"
                    : "bg-white/70 text-ink border border-line hover:bg-red/10 hover:text-red hover:border-red/30"
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Quick Division Jump Links */}
        <nav
          aria-label="Team divisions"
          className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          <a
            href="#community-leaders"
            className="rounded-full border border-teal/30 bg-white/80 px-4 py-1 text-xs font-semibold text-teal transition hover:bg-teal hover:text-white"
          >
            Community Leaders
          </a>
          {TEAM_DIVISIONS.map((div) => (
            <a
              key={div.id}
              href={`#${div.id}`}
              className="rounded-full border border-teal/30 bg-white/80 px-4 py-1 text-xs font-semibold text-teal transition hover:bg-teal hover:text-white"
            >
              {div.title}
            </a>
          ))}
        </nav>
      </header>

      {/* Founder Spotlight */}
      {founderProfile && (
        <section className="mt-12">
          <TeamCard
            profile={founderProfile}
            role={FOUNDER.role}
            badge="FOUNDER"
            featured
          />
        </section>
      )}

      {/* Community Leaders */}
      {visibleLeaders.length > 0 && (
        <section id="community-leaders" className="mt-16 scroll-mt-28">
          <div className="mb-8 flex items-center gap-4">
            <h2 className="font-pixel text-lg sm:text-2xl uppercase tracking-wide text-red shrink-0">
              Community Leaders
            </h2>
            <div className="h-[2px] flex-1 rounded-full bg-red/25" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
            {visibleLeaders.map((entry) => {
              const profile = TEAM_PROFILES[entry.personId];
              if (!profile) return null;
              return (
                <TeamCard
                  key={`leader-${entry.personId}-${entry.years.join("-")}-${entry.role}`}
                  profile={profile}
                  role={entry.role}
                  years={entry.years}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Committee Divisions */}
      <div className="mt-16 space-y-20">
        {TEAM_DIVISIONS.map((division) => (
          <TeamSection
            key={division.id}
            division={division}
            yearFilter={yearFilter}
          />
        ))}
      </div>
    </div>
  );
}
