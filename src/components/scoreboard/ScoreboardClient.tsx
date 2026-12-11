"use client";

import React, { useState } from "react";
import ScoreboardTable, { TeamScore } from "@/components/scoreboard/ScoreboardTable";
import { cn } from "@/lib/cn";

const SCOREBOARD_YEARS = ["2025", "2026"] as const;
type ScoreboardYear = (typeof SCOREBOARD_YEARS)[number];

const PROBLEMS_BY_YEAR: Record<ScoreboardYear, readonly string[]> = {
  "2025": ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P"],
  "2026": ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O"],
};

interface ScoreboardClientProps {
  dataByYear: Record<ScoreboardYear, TeamScore[]>;
}

export default function ScoreboardClient({ dataByYear }: ScoreboardClientProps) {
  const [selectedYear, setSelectedYear] = useState<ScoreboardYear>("2026");

  const activeData = dataByYear[selectedYear];
  const activeProblems = PROBLEMS_BY_YEAR[selectedYear];

  return (
    <div className="container-max">
      <header className="mb-12 text-center">
        <h1 className="text-4xl md:text-6xl font-pixel text-ink mb-4 pixel-outline">
          NUCPA {selectedYear}
        </h1>
        <h2 className="text-xl md:text-2xl text-teal font-bold uppercase tracking-[0.2em]">
          Final Onsite Standings
        </h2>

        {/* Year Switcher */}
        <div
          role="tablist"
          aria-label="Scoreboard Year"
          className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-8"
        >
          {SCOREBOARD_YEARS.map((year) => {
            const isActive = selectedYear === year;
            return (
              <button
                key={year}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedYear(year)}
                className={cn(
                  "px-8 py-1.5 rounded-full font-semibold text-sm sm:text-[16px] tracking-wide transition-all duration-200 cursor-pointer",
                  isActive
                    ? "bg-red text-white shadow-sm"
                    : "bg-transparent text-ink hover:bg-red/10 hover:text-red"
                )}
              >
                {year}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[#1daa1d] rounded-sm" />
            <span>First to Solve</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[#60e760] rounded-sm" />
            <span>Solved</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[#e87272] rounded-sm" />
            <span>Attempted</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[#6666ff] rounded-sm" />
            <span>Frozen</span>
          </div>
        </div>
      </header>

      <section className="relative">
        <ScoreboardTable data={activeData} problems={activeProblems} />
      </section>
    </div>
  );
}
