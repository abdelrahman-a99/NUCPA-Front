"use client";

import React from "react";
import { cn } from "@/lib/cn";
import TeamCard from "@/components/team/TeamCard";
import {
  TEAM_PROFILES,
  type TeamDivision,
  type TeamRoleEntry,
  type TeamYearFilter,
} from "@/data/team";

function resolveRole(entry: TeamRoleEntry, yearFilter: TeamYearFilter): string {
  if (yearFilter !== "all" && entry.roleByYear?.[yearFilter]) {
    return entry.roleByYear[yearFilter] as string;
  }
  return entry.role;
}

interface TeamSectionProps {
  division: TeamDivision;
  yearFilter: TeamYearFilter;
}

export default function TeamSection({ division, yearFilter }: TeamSectionProps) {
  const visibleSubcommittees = division.subcommittees
    .map((sub) => ({
      ...sub,
      members: sub.members.filter(
        (m) => yearFilter === "all" || m.years.includes(yearFilter)
      ),
    }))
    .filter((sub) => sub.members.length > 0);

  if (visibleSubcommittees.length === 0) return null;

  return (
    <section id={division.id} className="scroll-mt-28">
      {/* Division Heading */}
      <div className="mb-8 flex items-center gap-4">
        <h2
          className={cn(
            "font-pixel text-lg sm:text-2xl uppercase tracking-wide shrink-0",
            division.accent === "red" ? "text-red" : "text-teal"
          )}
        >
          {division.title}
        </h2>
        <div
          className={cn(
            "h-[2px] flex-1 rounded-full",
            division.accent === "red" ? "bg-red/25" : "bg-teal/25"
          )}
        />
      </div>

      <div className="space-y-12">
        {visibleSubcommittees.map((sub) => (
          <div key={sub.id}>
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <h3 className="text-lg sm:text-xl font-bold text-ink2">
                {sub.title}
              </h3>
              <span className="rounded-full bg-white border border-line px-2.5 py-0.5 text-xs font-semibold text-muted">
                {sub.members.length}{" "}
                {sub.members.length === 1 ? "member" : "members"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
              {sub.members.map((entry) => {
                const profile = TEAM_PROFILES[entry.personId];
                if (!profile) return null;
                const displayYears =
                  yearFilter === "all" ? entry.years : [yearFilter];
                return (
                  <TeamCard
                    key={`${sub.id}-${entry.personId}-${entry.role}`}
                    profile={profile}
                    role={resolveRole(entry, yearFilter)}
                    years={displayYears}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
