"use client";

import { memo, useState, useEffect } from "react";
import Image from "next/image";
import SectionHeader from "@/components/ui/SectionHeader";
import TeamSwitch from "@/components/sections/TeamSwitch";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  STATS_BY_YEAR,
  ABOUT_TABS,
  ABOUT_GALLERY_BY_YEAR,
  type AboutTabKey,
  SPONSORS,
} from "@/data/content";

export default function About() {
  const [selectedTab, setSelectedTab] = useState<AboutTabKey>("2026");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const isComingSoon = selectedTab === "coming-soon";
  const gallery = isComingSoon ? [] : ABOUT_GALLERY_BY_YEAR[selectedTab];
  const activeStats = isComingSoon ? null : STATS_BY_YEAR[selectedTab];
  const safeSlide = gallery.length > 0 ? currentSlide % gallery.length : 0;
  const prevIdx = gallery.length > 0 ? (safeSlide - 1 + gallery.length) % gallery.length : 0;
  const nextIdx = gallery.length > 0 ? (safeSlide + 1) % gallery.length : 0;

  // Auto-play slider (resets full 4s timer after every manual change and pauses on hover)
  useEffect(() => {
    if (isPaused || isComingSoon || gallery.length === 0) return;
    const timer = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % gallery.length);
    }, 4000);
    return () => clearTimeout(timer);
  }, [selectedTab, isComingSoon, safeSlide, gallery.length, isPaused]);

  const handleTabChange = (tab: AboutTabKey) => {
    setSelectedTab(tab);
    setCurrentSlide(0);
  };

  const nextSlide = () => {
    if (gallery.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % gallery.length);
  };

  const prevSlide = () => {
    if (gallery.length === 0) return;
    setCurrentSlide(
      (prev) => (prev - 1 + gallery.length) % gallery.length
    );
  };

  return (
    <section id="about" className="bg-dots-about">
      <div className="container-max py-12">
        <SectionHeader
          title="ABOUT NUCPA"
          subtitle="NUCPA, Nile University Competitive Programming Arena, is the largest student-led national programming competition for Students in Egypt."
        />

        <div
          role="tablist"
          aria-label="NUCPA Edition"
          className="mt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-8"
        >
          {ABOUT_TABS.map((tab) => {
            const isActive = selectedTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.key)}
                className={cn(
                  "px-8 py-1.5 rounded-full font-semibold text-sm sm:text-[16px] tracking-wide transition-all duration-200 cursor-pointer",
                  isActive
                    ? "bg-red text-white shadow-sm"
                    : "bg-transparent text-ink hover:bg-red/10 hover:text-red"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          {/* Gallery Slider or Coming Soon Teaser */}
          <div
            className="lg:col-span-2"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {isComingSoon ? (
              <div className="px-4 sm:px-12">
                <div className="relative bg-white border-2 border-dashed border-teal/40 rounded-xl2 shadow-soft overflow-hidden aspect-video flex flex-col items-center justify-center text-center p-6 sm:p-10">
                  <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(56,177,192,.10),rgba(255,77,92,.08))]" />
                  <div className="relative z-10 flex flex-col items-center gap-4 max-w-md">
                    <span className="inline-flex items-center px-4 py-1 rounded-full bg-red/10 border border-red/30 font-pixel text-xs sm:text-sm text-red tracking-wider">
                      NUCPA 2027
                    </span>
                    <h3 className="font-pixel text-2xl sm:text-4xl text-ink tracking-wide">
                      COMING SOON
                    </h3>
                    <p className="text-sm sm:text-base text-muted font-medium leading-relaxed">
                      NUCPA 2027 highlights, gallery moments, and official edition stats will be revealed right here after the competition.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="relative px-8 sm:px-12">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous Slide"
                    className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 text-ink hover:text-teal transition z-10"
                  >
                    <ChevronLeft size={32} className="sm:w-10 sm:h-10" strokeWidth={3} />
                  </button>

                  <div className="relative bg-white border border-line rounded-xl2 shadow-soft overflow-hidden group aspect-video">
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(56,177,192,.08),rgba(255,77,92,.05))]" />

                    <div className="relative w-full h-full">
                      {gallery.map((src, index) => {
                        const isCurrent = index === safeSlide;
                        const isAdjacent = index === prevIdx || index === nextIdx;
                        if (!isCurrent && !isAdjacent) return null;

                        return (
                          <Image
                            key={`${selectedTab}-${src}`}
                            src={src}
                            alt={`NUCPA ${selectedTab} Gallery Image ${index + 1}`}
                            fill
                            sizes="(max-width: 1024px) 100vw, 66vw"
                            unoptimized={src.endsWith(".webp")}
                            priority={isCurrent}
                            className={cn(
                              "object-cover transition-opacity duration-500",
                              isCurrent ? "opacity-100 z-[2]" : "opacity-0 z-[1] pointer-events-none"
                            )}
                          />
                        );
                      })}
                    </div>

                    <div className="absolute bottom-3 right-3 z-10 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                      {safeSlide + 1} / {gallery.length}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next Slide"
                    className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 text-ink hover:text-teal transition z-10"
                  >
                    <ChevronRight size={32} className="sm:w-10 sm:h-10" strokeWidth={3} />
                  </button>
                </div>

                {/* Slide Indicator Dots */}
                <div className="mt-3 flex items-center justify-center gap-1.5">
                  {gallery.map((src, index) => {
                    const isActive = index === safeSlide;
                    return (
                      <button
                        key={`dot-${selectedTab}-${src}`}
                        type="button"
                        onClick={() => setCurrentSlide(index)}
                        aria-label={`Go to photo ${index + 1} of ${gallery.length}`}
                        aria-current={isActive ? "true" : undefined}
                        className={cn(
                          "h-2 rounded-full transition-all duration-200",
                          isActive
                            ? "w-6 bg-red"
                            : "w-2 bg-ink/25 hover:bg-teal"
                        )}
                      />
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Stats */}
          <div className="pl-0 lg:pl-8 mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:space-y-12 gap-4 lg:gap-0">
              {(activeStats ?? STATS_BY_YEAR["2026"]).map((s) => (
                <div
                  key={s.label}
                  className={cn(
                    "flex items-center lg:justify-start gap-4 sm:gap-6 group bg-white/40 p-4 rounded-2xl border border-line/20 lg:bg-transparent lg:p-0 lg:border-none",
                    isComingSoon && "opacity-65"
                  )}
                >
                  <div className="text-teal transition-transform group-hover:scale-110 duration-300 shrink-0">
                    <s.Icon className={`${s.iconClass} w-8 h-8 sm:w-8 sm:h-8 md:w-16 md:h-16`} strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="font-pixel text-md sm:text-2xl text-teal">
                      {isComingSoon ? "TBA" : s.value}{" "}
                      <span className="text-teal">{s.label}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Our Team — Interactive Switch Showcase */}
        <TeamSwitch />

        {/* Sponsors */}
        <SponsorsMarquee />
      </div>
    </section>
  );
}

const SponsorsMarquee = memo(function SponsorsMarquee() {
  return (
    <div className="mt-14 overflow-hidden">
      <h3 className="text-center font-pixel text-2xl sm:text-4xl mb-8">OUR SPONSORS</h3>

      <div className="relative w-full pb-2 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
        <div className="flex w-max animate-scroll will-change-transform hover:[animation-play-state:paused]">
          {[0, 1].map((trackIdx) => (
            <div
              key={trackIdx}
              aria-hidden={trackIdx === 1 || undefined}
              className="flex shrink-0 items-center gap-4 sm:gap-6 pr-4 sm:pr-6"
            >
              {SPONSORS.map((sponsor) => (
                <div
                  key={`${trackIdx}-${sponsor.src}`}
                  className="h-24 sm:h-40 w-40 sm:w-64 shrink-0 bg-transparent flex items-center justify-center p-4 sm:p-8"
                >
                  <div className="relative w-full h-full">
                    <Image
                      src={sponsor.src}
                      alt={trackIdx === 0 ? sponsor.alt : ""}
                      fill
                      sizes="(max-width: 640px) 160px, 256px"
                      loading="eager"
                      unoptimized
                      className="object-contain"
                    />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});
