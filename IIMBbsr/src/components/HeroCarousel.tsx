'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { photos, type Photo } from '@/data/photos';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

const SLIDES: Photo[] = [
  photos.steelPour,
  photos.rourkelaSms,
  photos.oreWashing,
  photos.pearlite,
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-advance slides every 5.5s
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleNext = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  const activePhoto = SLIDES[currentSlide];

  return (
    <section
      className="relative isolate overflow-hidden bg-[#120f0d] text-white w-full flex flex-col justify-between select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Chapter Introduction and Metallurgical Showcase"
    >
      {/* Background Auto-Adjusted Carousel Images */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        {SLIDES.map((photo, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={photo.src}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                priority={index === 0}
                sizes="100vw"
                className={`object-cover object-[55%_50%] transition-transform duration-[8000ms] ease-out ${
                  isActive ? 'scale-105' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Ambient Dark Gradient Overlays for Guaranteed High Contrast & Readability */}
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#120f0d] via-[#120f0d]/60 to-transparent lg:bg-gradient-to-r lg:from-[#120f0d] lg:via-[#120f0d]/80 lg:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 z-20 bg-gradient-to-t from-[#120f0d] via-[#120f0d]/80 to-transparent" />
      </div>

      {/* Hero Content Container - Auto-Adjusted to Fit Every Screen Window */}
      <div className="relative z-30 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 min-h-[460px] sm:min-h-[500px] lg:min-h-[calc(100vh-7.5rem)] lg:max-h-[740px] flex flex-col justify-between">
        {/* Top/Middle Text & Action Buttons */}
        <div className="max-w-xl my-auto">
          {/* Eyebrow Council Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-[#f4be55] text-xs font-semibold uppercase tracking-[0.18em] mb-3.5 backdrop-blur-md shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>The Indian Institute of Metals</span>
          </div>

          {/* Main Display Headline */}
          <h1 className="font-display-lg text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.05]">
            Bhubaneswar
            <br />
            Chapter
          </h1>

          {/* Subtitle Description */}
          <p className="mt-3 sm:mt-4 text-sm sm:text-base lg:text-[16px] leading-relaxed text-stone-300">
            Metallurgists, mineral engineers and materials scientists of Bhubaneswar and Eastern India,
            convening at CSIR – Institute of Minerals and Materials Technology for technical conferences,
            industrial courses and student awards.
          </p>

          {/* PROMINENT ACTION BUTTONS - Restored original classic colors & auto-adjusted for all screen sizes */}
          <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-3">
            <a
              href="https://iim-india.net"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md bg-[#c9661f] hover:bg-[#b2571a] px-5 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              Apply for membership
            </a>

            <Link
              href="/events"
              className="inline-flex items-center justify-center rounded-md border border-white/30 hover:border-white/70 hover:bg-white/5 px-5 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Events and meetings
            </Link>
          </div>
        </div>

        {/* Bottom Secretariat Details & Carousel Controls Strip */}
        <div className="mt-6 pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          {/* Institutional Fast Facts */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-stone-400 block text-[11px] font-medium">Regional Secretariat</span>
              <span className="font-semibold text-stone-100 block mt-0.5">CSIR-IMMT, Bhubaneswar</span>
            </div>
            <div>
              <span className="text-stone-400 block text-[11px] font-medium">Charter Year</span>
              <span className="font-semibold text-stone-100 block mt-0.5">Chartered 1978</span>
            </div>
            <div className="hidden sm:block">
              <span className="text-stone-400 block text-[11px] font-medium">Parent Body</span>
              <span className="font-semibold text-stone-100 block mt-0.5">IIM Kolkata (Est. 1946)</span>
            </div>
          </div>

          {/* Carousel Slide Indicators & Prev/Next Navigation */}
          <div className="flex items-center gap-3 self-end sm:self-auto">
            {/* Slide Dots */}
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Carousel slide selectors">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.src}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentSlide
                      ? 'w-6 bg-amber-400'
                      : 'w-2 bg-white/30 hover:bg-white/60'
                  }`}
                  aria-label={`Switch to slide ${idx + 1}: ${slide.caption}`}
                  role="tab"
                  aria-selected={idx === currentSlide}
                />
              ))}
            </div>

            {/* Manual Arrows */}
            <div className="flex items-center gap-1 ml-2">
              <button
                onClick={handlePrev}
                className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 text-white/80 hover:text-white border border-white/15 backdrop-blur-md transition cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 text-white/80 hover:text-white border border-white/15 backdrop-blur-md transition cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Photo Attribution Credit */}
      <div className="hidden md:block absolute bottom-2 right-4 z-30 max-w-[50%] text-right text-[10px] text-white/45 truncate pointer-events-none">
        <span>{activePhoto.caption} • </span>
        <a
          href={activePhoto.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-white/80 pointer-events-auto"
        >
          {activePhoto.author}
        </a>
      </div>
    </section>
  );
}
