"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  COMMUNITY_LEADERS,
  FOUNDER,
  TEAM_DIVISIONS,
  TEAM_PROFILES,
  getMemberInitials,
  type PersonProfile,
  type TeamYear,
  type TeamYearFilter,
} from "@/data/team";

type SwitchCategoryId = "leaders" | "technical" | "operations" | "media-pr";

interface SwitchMemberSlide {
  key: string;
  profile: PersonProfile;
  /** Top red label inside the Switch screen (e.g. "OUR FOUNDER" or role) */
  headline: string;
  /** Secondary subtitle/committee line */
  subcommitteeTitle: string;
  subcommitteeId: string;
  years: readonly TeamYear[];
}

interface SwitchCategoryConfig {
  id: SwitchCategoryId;
  label: string;
  icon: string;
  accent: "teal" | "red";
  subcommittees: Array<{ id: string; title: string }>;
}

const CATEGORIES: readonly SwitchCategoryConfig[] = [
  {
    id: "leaders",
    label: "LEADERS",
    icon: "/assets/team-ui/icon-leaders.png",
    accent: "red",
    subcommittees: [
      { id: "all", title: "All Leaders" },
      { id: "founder", title: "Founder" },
      { id: "community-leaders", title: "Community Leaders" },
    ],
  },
  {
    id: "technical",
    label: "TECHNICAL",
    icon: "/assets/team-ui/icon-technical.png",
    accent: "teal",
    subcommittees: [
      { id: "all", title: "All Technical" },
      ...(TEAM_DIVISIONS.find((d) => d.id === "technical")?.subcommittees.map((s) => ({
        id: s.id,
        title: s.title,
      })) ?? []),
    ],
  },
  {
    id: "operations",
    label: "OPERATIONS",
    icon: "/assets/team-ui/icon-operations.png",
    accent: "red",
    subcommittees: [
      { id: "all", title: "All Operations" },
      ...(TEAM_DIVISIONS.find((d) => d.id === "operations")?.subcommittees.map((s) => ({
        id: s.id,
        title: s.title,
      })) ?? []),
    ],
  },
  {
    id: "media-pr",
    label: "MEDIA & PR",
    icon: "/assets/team-ui/icon-media.png",
    accent: "teal",
    subcommittees: [
      { id: "all", title: "All Media & PR" },
      ...(TEAM_DIVISIONS.find((d) => d.id === "media-pr")?.subcommittees.map((s) => ({
        id: s.id,
        title: s.title,
      })) ?? []),
    ],
  },
];

const YEAR_OPTIONS: readonly { value: TeamYearFilter; label: string }[] = [
  { value: "all", label: "ALL" },
  { value: "2026", label: "2026" },
  { value: "2025", label: "2025" },
];

/** Split a member's full name into Left (first) and Right (last) vertical letter stacks. */
function splitVerticalName(fullName: string): { left: string; right: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { left: "NUCPA", right: "TEAM" };
  if (parts.length === 1) {
    const single = parts[0].replace(/[^a-zA-Z]/g, "").toUpperCase();
    // Split single-word names (e.g. "AbdelRahman" -> "ABDEL" | "RAHMAN")
    if (single === "ABDELRAHMAN") return { left: "ABDEL", right: "RAHMAN" };
    const mid = Math.ceil(single.length / 2);
    return { left: single.slice(0, mid), right: single.slice(mid) || "NUCPA" };
  }
  const left = parts[0].replace(/[^a-zA-Z]/g, "").toUpperCase();
  const right = parts
    .slice(1)
    .join("")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase();
  return { left, right };
}

/** Auto-scale vertical letter size so short names match Figma's bold 80-96px look while long names fit cleanly. */
function getVerticalLetterSizeClass(charCount: number): string {
  if (charCount <= 4) {
    return "text-[clamp(1.75rem,5.2vw,4.5rem)] leading-[0.95]";
  }
  if (charCount === 5) {
    return "text-[clamp(1.5rem,4.3vw,3.75rem)] leading-[0.96]";
  }
  if (charCount <= 7) {
    return "text-[clamp(1.15rem,3.1vw,2.75rem)] leading-[0.98]";
  }
  if (charCount <= 9) {
    return "text-[clamp(0.9rem,2.35vw,2.1rem)] leading-[0.98]";
  }
  return "text-[clamp(0.75rem,1.9vw,1.68rem)] leading-[0.98]";
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
    </svg>
  );
}

function buildCategorySlides(
  categoryId: SwitchCategoryId,
  yearFilter: TeamYearFilter,
  subcommitteeId: string
): SwitchMemberSlide[] {
  const matchesYear = (years: readonly TeamYear[]) =>
    yearFilter === "all" || years.includes(yearFilter);

  if (categoryId === "leaders") {
    const slides: SwitchMemberSlide[] = [];
    if (
      (subcommitteeId === "all" || subcommitteeId === "founder") &&
      matchesYear(FOUNDER.years)
    ) {
      const profile = TEAM_PROFILES[FOUNDER.personId];
      if (profile) {
        slides.push({
          key: `founder-${profile.id}`,
          profile,
          headline: "OUR FOUNDER",
          subcommitteeTitle: "FOUNDER OF NUCPA",
          subcommitteeId: "founder",
          years: FOUNDER.years,
        });
      }
    }

    if (subcommitteeId === "all" || subcommitteeId === "community-leaders") {
      for (const entry of COMMUNITY_LEADERS) {
        if (!matchesYear(entry.years)) continue;
        const profile = TEAM_PROFILES[entry.personId];
        if (!profile) continue;
        const role =
          yearFilter !== "all" && entry.roleByYear?.[yearFilter]
            ? entry.roleByYear[yearFilter]!
            : entry.role;
        slides.push({
          key: `leader-${entry.personId}-${entry.years.join("-")}`,
          profile,
          headline: role.replace(/\s*\([^)]*\)/g, "").toUpperCase(),
          subcommitteeTitle: `COMMUNITY LEADERS - ${entry.years.join(" / ")}`,
          subcommitteeId: "community-leaders",
          years: entry.years,
        });
      }
    }
    return slides;
  }

  const division = TEAM_DIVISIONS.find((d) => d.id === categoryId);
  if (!division) return [];

  const slides: SwitchMemberSlide[] = [];
  for (const sub of division.subcommittees) {
    if (subcommitteeId !== "all" && sub.id !== subcommitteeId) continue;
    for (const entry of sub.members) {
      if (!matchesYear(entry.years)) continue;
      const profile = TEAM_PROFILES[entry.personId];
      if (!profile) continue;
      const role =
        yearFilter !== "all" && entry.roleByYear?.[yearFilter]
          ? entry.roleByYear[yearFilter]!
          : entry.role;
      slides.push({
        key: `${sub.id}-${entry.personId}-${entry.years.join("-")}`,
        profile,
        headline: role.replace(/·/g, "/").toUpperCase(),
        subcommitteeTitle: sub.title.toUpperCase(),
        subcommitteeId: sub.id,
        years: entry.years,
      });
    }
  }
  return slides;
}

export default function TeamSwitch() {
  const [categoryId, setCategoryId] = useState<SwitchCategoryId>("leaders");
  const [subcommitteeId, setSubcommitteeId] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<TeamYearFilter>("all");
  const [memberIndex, setMemberIndex] = useState<number>(0);

  // One-shot retro Nintendo Switch boot splash when scrolled into view
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [showBootSplash, setShowBootSplash] = useState<boolean>(false);
  const hasPlayedBootRef = useRef<boolean>(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasPlayedBootRef.current) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      hasPlayedBootRef.current = true;
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasPlayedBootRef.current) {
          hasPlayedBootRef.current = true;
          setShowBootSplash(true);
          timeoutId = setTimeout(() => {
            setShowBootSplash(false);
          }, 1150);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  const activeCategory = useMemo(
    () => CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0],
    [categoryId]
  );

  const slides = useMemo(
    () => buildCategorySlides(categoryId, yearFilter, subcommitteeId),
    [categoryId, yearFilter, subcommitteeId]
  );

  const safeIndex = slides.length > 0 ? memberIndex % slides.length : 0;
  const activeSlide = slides[safeIndex] ?? null;

  const handleCategoryChange = useCallback((nextCategory: SwitchCategoryId) => {
    setCategoryId(nextCategory);
    setSubcommitteeId("all");
    setMemberIndex(0);
  }, []);

  const handleSubcommitteeChange = useCallback((nextSub: string) => {
    setSubcommitteeId(nextSub);
    setMemberIndex(0);
  }, []);

  const handleYearChange = useCallback((nextYear: TeamYearFilter) => {
    setYearFilter(nextYear);
    setMemberIndex(0);
  }, []);

  const goPrev = useCallback(() => {
    if (slides.length <= 1) return;
    setMemberIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goNext = useCallback(() => {
    if (slides.length <= 1) return;
    setMemberIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const { left: firstNameLetters, right: lastNameLetters } = useMemo(
    () => splitVerticalName(activeSlide?.profile.name ?? "Doaa Mahdy"),
    [activeSlide?.profile.name]
  );

  return (
    <div
      id="team"
      ref={sectionRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Our Team interactive Nintendo Switch showcase"
      className="mt-16 sm:mt-20 scroll-mt-24 outline-none"
    >
      {/* Section Heading matching ABOUT NUCPA & OUR SPONSORS */}
      <h3 className="text-center font-pixel text-2xl sm:text-4xl text-ink mb-6 sm:mb-8">
        OUR TEAM
      </h3>

      {/* ================= DESKTOP / TABLET NINTENDO SWITCH CONSOLE ================= */}
      <div className="hidden sm:block relative mx-auto w-full max-w-[1060px] select-none">
        {/* Aspect-locked 170:74 Switch container */}
        <div className="relative w-full aspect-[170/74]">
          {/* Layer 1: Inner White Screen (exact 60% width x 81% height opening, with 0.5% bleed behind bezel to prevent subpixel gaps) */}
          <div className="absolute left-[19.5%] right-[19.5%] top-[9%] bottom-[9%] z-10 bg-white overflow-hidden">
            {activeSlide ? (
              <div className="relative w-full h-full flex flex-col justify-between px-[3.5%] py-[2.8%]">
                {/* Main 3-Column Figma Layout: [FIRST NAME] [ROLE + PHOTO] [LAST NAME] */}
                <div className="flex-1 min-h-0 flex items-center justify-between gap-2 md:gap-4">
                  {/* Left Vertical Name Stack (#2CC4D1) */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "w-[15%] h-full flex flex-col items-center justify-center font-pixel uppercase text-[#2CC4D1] shrink-0 select-none",
                      getVerticalLetterSizeClass(firstNameLetters.length)
                    )}
                  >
                    {firstNameLetters.split("").map((ch, idx) => (
                      <span key={`l-${idx}`} className="block text-center">
                        {ch}
                      </span>
                    ))}
                  </div>

                  {/* Center Column: Red Role Header (#FA425A) + Framed Photo (#403E4B border) */}
                  <div className="flex-1 min-w-0 h-full flex flex-col items-center justify-center gap-1 md:gap-1.5 py-0.5">
                    <p
                      title={activeSlide.headline}
                      className="font-pixel uppercase text-[#FA425A] text-center leading-tight line-clamp-2 text-[clamp(0.7rem,1.45vw,1.35rem)] tracking-wide px-1"
                    >
                      {activeSlide.headline}
                    </p>

                    {/* Framed Portrait matching Figma `border: 10px solid #403E4B` */}
                    <div className="relative w-[min(100%,260px)] md:w-[min(100%,300px)] lg:w-[min(100%,325px)] flex-1 min-h-0 max-h-[82%] aspect-[38/35] border-[5px] md:border-[8px] lg:border-[10px] border-[#403E4B] bg-[#f3f4f6] overflow-hidden shadow-sm">
                      {activeSlide.profile.image ? (
                        <Image
                          key={activeSlide.profile.image}
                          src={activeSlide.profile.image}
                          alt={activeSlide.profile.name}
                          fill
                          sizes="(max-width: 1024px) 320px, 380px"
                          unoptimized
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#2CC4D1]/15 via-white to-[#FA425A]/15">
                          <span className="font-pixel text-3xl md:text-5xl text-[#403E4B]">
                            {getMemberInitials(activeSlide.profile.name)}
                          </span>
                          <span className="mt-1 font-pixel text-[9px] md:text-[11px] text-muted uppercase tracking-wider">
                            {activeSlide.profile.name}
                          </span>
                        </div>
                      )}

                      {/* Subtle LinkedIn Badge inside bottom-right of portrait */}
                      {activeSlide.profile.linkedin && (
                        <a
                          href={activeSlide.profile.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${activeSlide.profile.name} on LinkedIn`}
                          title={`View ${activeSlide.profile.name} on LinkedIn`}
                          className="absolute bottom-1.5 right-1.5 z-10 inline-flex items-center gap-1 px-2 py-1 rounded bg-[#403E4B]/90 hover:bg-[#0A66C2] text-white transition-colors shadow"
                        >
                          <LinkedInIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          <span className="hidden md:inline font-pixel text-[9px] tracking-wider">
                            IN
                          </span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Right Vertical Name Stack (#46A4B0) */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "w-[15%] h-full flex flex-col items-center justify-center font-pixel uppercase text-[#46A4B0] shrink-0 select-none",
                      getVerticalLetterSizeClass(lastNameLetters.length)
                    )}
                  >
                    {lastNameLetters.split("").map((ch, idx) => (
                      <span key={`r-${idx}`} className="block text-center">
                        {ch}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Screen Bottom Status Strip: Committee + Years + Counter */}
                <div className="flex items-center justify-between gap-2 pt-1 text-[9px] md:text-[11px] font-pixel text-[#403E4B]/75 border-t border-[#403E4B]/10">
                  <span className="truncate">
                    {activeSlide.subcommitteeTitle}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-1.5 py-0.5 rounded bg-[#2CC4D1]/15 text-[#46A4B0]">
                      {activeSlide.years.join(" / ")}
                    </span>
                    <span className="text-[#403E4B]">
                      {String(safeIndex + 1).padStart(2, "0")} /{" "}
                      {String(slides.length).padStart(2, "0")}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-center px-6">
                <p className="font-pixel text-sm md:text-lg text-[#403E4B]">
                  NO MEMBERS IN THIS FILTER
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setYearFilter("all");
                    setSubcommitteeId("all");
                  }}
                  className="mt-3 px-4 py-1.5 rounded-full bg-[#FA425A] text-white font-pixel text-xs"
                >
                  RESET FILTER
                </button>
              </div>
            )}
          </div>

          {/* Layer 2: Crisp Pixel-Art Nintendo Switch Frame */}
          <Image
            src="/assets/team-ui/switch-frame.png"
            alt="Nintendo Switch Team Showcase Frame"
            fill
            sizes="(max-width: 1200px) 95vw, 1060px"
            unoptimized
            priority
            className="z-20 pointer-events-none object-contain pixelated"
          />

          {/* Layer 2.5: One-Shot Retro NUCPA Boot Splash GIF */}
          {showBootSplash && (
            <Image
              src="/assets/team-ui/switch-boot.gif"
              alt=""
              fill
              sizes="(max-width: 1200px) 95vw, 1060px"
              unoptimized
              className="z-20 pointer-events-none object-contain pixelated"
            />
          )}

          {/* Layer 3: Clickable Joy-Con Navigation Hitboxes */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous team member"
                title="Previous member (Left Joy-Con)"
                className="group absolute left-[1%] top-[10%] w-[15%] h-[80%] z-30 rounded-l-[40px] cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80 flex items-end justify-center pb-3"
              >
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#403E4B]/80 text-white font-pixel text-[9px] md:text-[10px] opacity-80 group-hover:opacity-100 group-hover:scale-105 transition">
                  <ChevronLeft className="w-3 h-3" strokeWidth={3} />
                  PREV
                </span>
              </button>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next team member"
                title="Next member (Right Joy-Con)"
                className="group absolute right-[1%] top-[10%] w-[15%] h-[80%] z-30 rounded-r-[40px] cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80 flex items-end justify-center pb-3"
              >
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#403E4B]/80 text-white font-pixel text-[9px] md:text-[10px] opacity-80 group-hover:opacity-100 group-hover:scale-105 transition">
                  NEXT
                  <ChevronRight className="w-3 h-3" strokeWidth={3} />
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ================= MOBILE SWITCH-STYLED CARD (< 640px) ================= */}
      <div className="sm:hidden mx-auto max-w-sm">
        <div className="rounded-3xl border-[6px] border-[#403E4B] bg-white shadow-soft overflow-hidden border-l-[14px] border-l-[#2CC4D1] border-r-[14px] border-r-[#FA425A]">
          {activeSlide ? (
            <div className="p-4 flex flex-col items-center text-center">
              <p className="font-pixel text-xs uppercase text-[#FA425A] tracking-wide mb-2">
                {activeSlide.headline}
              </p>

              <div className="relative w-52 h-52 border-[6px] border-[#403E4B] bg-[#f3f4f6] overflow-hidden">
                {activeSlide.profile.image ? (
                  <Image
                    key={activeSlide.profile.image}
                    src={activeSlide.profile.image}
                    alt={activeSlide.profile.name}
                    fill
                    sizes="220px"
                    unoptimized
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#2CC4D1]/15 via-white to-[#FA425A]/15">
                    <span className="font-pixel text-3xl text-[#403E4B]">
                      {getMemberInitials(activeSlide.profile.name)}
                    </span>
                  </div>
                )}
              </div>

              <h4 className="mt-3 font-pixel text-xl uppercase tracking-wide">
                <span className="text-[#2CC4D1]">{firstNameLetters}</span>{" "}
                <span className="text-[#46A4B0]">{lastNameLetters}</span>
              </h4>

              <p className="mt-1 font-pixel text-[10px] text-[#403E4B]/75 uppercase">
                {activeSlide.subcommitteeTitle} ({activeSlide.years.join(" / ")})
              </p>

              {activeSlide.profile.linkedin && (
                <a
                  href={activeSlide.profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#403E4B] hover:bg-[#0A66C2] text-white font-pixel text-[10px] transition-colors"
                >
                  <LinkedInIcon className="w-3.5 h-3.5" />
                  LINKEDIN
                </a>
              )}

              {slides.length > 1 && (
                <div className="mt-4 w-full flex items-center justify-between gap-2 pt-3 border-t border-line">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#2CC4D1] text-white font-pixel text-xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    PREV
                  </button>
                  <span className="font-pixel text-xs text-[#403E4B]">
                    {String(safeIndex + 1).padStart(2, "0")} /{" "}
                    {String(slides.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FA425A] text-white font-pixel text-xs"
                  >
                    NEXT
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="font-pixel text-sm text-[#403E4B]">
                NO MEMBERS IN THIS FILTER
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ================= CATEGORY CARTRIDGES, FILTERS & QUICK-SELECT ROSTER ================= */}
      <div className="mt-6 mx-auto max-w-4xl flex flex-col items-center gap-3.5">
        {/* Pixel-Art Category Cartridges (using designer's 4 pixel icons) */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === categoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                aria-pressed={isActive}
                className={cn(
                  "group inline-flex items-center gap-2.5 px-3.5 sm:px-5 py-2 rounded-full border-2 transition-all duration-200 cursor-pointer",
                  isActive
                    ? cat.accent === "red"
                      ? "bg-[#FA425A] border-[#403E4B] text-white shadow-soft scale-[1.03]"
                      : "bg-[#2CC4D1] border-[#403E4B] text-white shadow-soft scale-[1.03]"
                    : "bg-white/85 border-line text-ink hover:border-[#403E4B] hover:bg-white"
                )}
              >
                <span className="relative w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-md bg-white/90 p-0.5 flex items-center justify-center border border-black/10">
                  <Image
                    src={cat.icon}
                    alt=""
                    width={32}
                    height={32}
                    unoptimized
                    className="w-full h-full object-contain pixelated"
                  />
                </span>
                <span className="font-pixel text-[11px] sm:text-xs tracking-wider uppercase">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subcommittee + Year Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {activeCategory.subcommittees.length > 1 &&
            activeCategory.subcommittees.map((sub) => {
              const isSelected = sub.id === subcommitteeId;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSubcommitteeChange(sub.id)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border",
                    isSelected
                      ? "bg-[#403E4B] text-white border-[#403E4B]"
                      : "bg-white/80 text-ink border-line hover:border-[#403E4B]/50"
                  )}
                >
                  {sub.title}
                </button>
              );
            })}

          {/* Year Pill Toggle */}
          <div className="inline-flex items-center rounded-full bg-white/90 border border-line p-0.5 ml-1">
            {YEAR_OPTIONS.map((opt) => {
              const isSelected = yearFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleYearChange(opt.value)}
                  className={cn(
                    "px-2.5 py-0.5 rounded-full font-pixel text-[10px] transition-all cursor-pointer",
                    isSelected
                      ? "bg-[#FA425A] text-white"
                      : "text-ink/70 hover:text-ink"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick-Jump Member Pills */}
        {slides.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-3xl">
            {slides.map((slide, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={slide.key}
                  type="button"
                  onClick={() => setMemberIndex(idx)}
                  aria-current={isCurrent ? "true" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer border",
                    isCurrent
                      ? "bg-[#2CC4D1] text-white border-[#403E4B] shadow-sm font-semibold"
                      : "bg-white/75 text-ink/85 border-line/80 hover:bg-white hover:border-[#2CC4D1]"
                  )}
                >
                  <span className="relative w-5 h-5 rounded-full overflow-hidden shrink-0 bg-[#403E4B]/10 flex items-center justify-center text-[9px] font-bold">
                    {slide.profile.image ? (
                      <Image
                        src={slide.profile.image}
                        alt=""
                        fill
                        sizes="20px"
                        unoptimized
                        className="object-cover object-top"
                      />
                    ) : (
                      getMemberInitials(slide.profile.name)
                    )}
                  </span>
                  <span>{slide.profile.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
