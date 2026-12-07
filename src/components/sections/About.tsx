"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import SectionHeader from "@/components/ui/SectionHeader";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  STATS,
  ABOUT_GALLERY_YEARS,
  ABOUT_GALLERY_BY_YEAR,
  type AboutGalleryYear,
  SPONSORS,
} from "@/lib/data";

export default function About() {
  const [selectedYear, setSelectedYear] = useState<AboutGalleryYear>("2026");
  const [currentSlide, setCurrentSlide] = useState(0);

  const gallery = ABOUT_GALLERY_BY_YEAR[selectedYear];
  const safeSlide = currentSlide % gallery.length;

  // Auto-play slider
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % gallery.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [selectedYear, gallery.length]);

  const handleYearChange = (year: AboutGalleryYear) => {
    setSelectedYear(year);
    setCurrentSlide(0);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % gallery.length);
  };

  const prevSlide = () => {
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
          aria-label="NUCPA Gallery Year"
          className="mt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-8"
        >
          {ABOUT_GALLERY_YEARS.map((year) => {
            const isActive = selectedYear === year;
            return (
              <button
                key={year}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleYearChange(year)}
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

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          {/* Gallery Slider */}
          <div className="lg:col-span-2 relative px-8 sm:px-12">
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
                <Image
                  src={gallery[safeSlide]}
                  alt={`NUCPA ${selectedYear} Gallery Image ${safeSlide + 1}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover transition-opacity duration-500"
                  priority={safeSlide === 0}
                />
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

          {/* Stats */}
          <div className="pl-0 lg:pl-8 mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:space-y-12">
              {STATS.map((s) => (
                <div key={s.label} className="flex items-center lg:justify-start gap-4 sm:gap-6 group bg-white/40 p-4 rounded-2xl border border-line/20 lg:bg-transparent lg:p-0 lg:border-none">
                  <div className="text-teal transition-transform group-hover:scale-110 duration-300 shrink-0">
                    <s.Icon className={`${s.iconClass} w-8 h-8 sm:w-8 sm:h-8 md:w-16 md:h-16`} strokeWidth={2.5} />
                  </div>
                  <div>
                    <div className="font-pixel text-md sm:text-2xl text-teal">
                      {s.value} <span className="text-teal">{s.label}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sponsors */}
        <div className="mt-14 overflow-hidden">
          <h3 className="text-center font-pixel text-2xl sm:text-4xl mb-8">OUR SPONSORS</h3>

          <div className="relative w-full pb-2 [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
            <div className="flex w-max animate-scroll gap-4 sm:gap-6">
              {[...SPONSORS, ...SPONSORS].map((src, i) => (
                <div
                  key={i}
                  className="h-24 sm:h-40 w-40 sm:w-64 shrink-0 bg-transparent flex items-center justify-center p-4 sm:p-8"
                >
                  <div className="relative w-full h-full">
                    <Image
                      src={src}
                      alt="Sponsor Logo"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
