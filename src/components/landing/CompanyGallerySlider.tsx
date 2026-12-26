"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/types";
import { withWixImageDelivery } from "@/lib/wix-media";
import type { CompanyImageItem } from "@/types/landing";

export interface CompanyGallerySliderLabels {
  sliderAriaLabel: string;
  prevSlide: string;
  nextSlide: string;
  goToSlide: string;
  badge: string;
  pauseAutoplay: string;
  playAutoplay: string;
}

interface CompanyGallerySliderProps {
  items: CompanyImageItem[];
  locale: Locale;
  labels: CompanyGallerySliderLabels;
}

const SWIPE_THRESHOLD = 48;
const AUTOPLAY_MS = 6000;

function getDefaultSlideIndex(count: number): number {
  if (count <= 0) return 0;
  return Math.floor(count / 2);
}

function getHeroImageUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  return withWixImageDelivery(url, {
    width: 1600,
    quality: 82,
    mode: "fit",
  });
}

function getThumbImageUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  return withWixImageDelivery(url, {
    width: 192,
    height: 120,
    quality: 72,
    mode: "fill",
  });
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d={direction === "left" ? "M11 4L6 9l5 5" : "M7 4l5 5-5 5"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface SlideImageProps {
  imageUrl: string | undefined;
  title: string;
}

function SlideImage({ imageUrl, title }: SlideImageProps) {
  if (!imageUrl) {
    return (
      <div className="flex h-full min-h-[280px] w-full items-center justify-center bg-gradient-to-br from-[color:var(--brand)] via-[color:var(--brand-light)] to-[color:var(--brand-strong)]">
        <span className="font-display text-5xl font-black text-white/90 md:text-6xl">
          {title.charAt(0).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      <Image
        src={imageUrl}
        alt={title}
        fill
        sizes="(max-width: 768px) 94vw, (max-width: 1280px) 60vw, 820px"
        className="object-contain"
      />
    </div>
  );
}

export function CompanyGallerySlider({ items, labels }: CompanyGallerySliderProps) {
  const text = labels;
  const defaultIndex = getDefaultSlideIndex(items.length);
  const [activeIndex, setActiveIndex] = useState(defaultIndex);
  const [isPaused, setIsPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [progressCycle, setProgressCycle] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const regionRef = useRef<HTMLDivElement | null>(null);
  const slideCount = items.length;
  const activeItem = items[activeIndex];
  const showAutoplayProgress =
    slideCount > 1 && isInView && !isPaused && !isInteracting && !prefersReducedMotion;

  function tiltPhoto(event: React.PointerEvent<HTMLDivElement>) {
    if (prefersReducedMotion || event.pointerType !== "mouse") return;
    const stage = event.currentTarget;
    const bounds = stage.getBoundingClientRect();
    stage.style.setProperty("--turn", `${(event.clientX - bounds.left) / bounds.width - 0.5}`);
    stage.style.setProperty("--lift", `${(event.clientY - bounds.top) / bounds.height - 0.5}`);
  }

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobileViewport(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const region = regionRef.current;
    if (!region) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry?.isIntersecting ?? false),
      { rootMargin: "200px 0px" },
    );
    observer.observe(region);
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      const next = ((index % slideCount) + slideCount) % slideCount;
      setActiveIndex(next);
      setProgressCycle((cycle) => cycle + 1);
    },
    [slideCount],
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (!showAutoplayProgress) return;
    const timer = window.setInterval(goNext, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [goNext, showAutoplayProgress, progressCycle]);

  const onTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(slideCount - 1);
    }
  };

  if (!activeItem) return null;

  return (
    <div
      ref={regionRef}
      className="group/gallery relative"
      role="region"
      aria-roledescription="carousel"
      aria-label={text.sliderAriaLabel}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocus={() => setIsInteracting(true)}
      onBlur={(event) => {
        if (regionRef.current?.contains(event.relatedTarget as Node | null)) return;
        setIsInteracting(false);
      }}
      tabIndex={0}
    >
      <div className="gallery-frame relative rounded-[35px]">
        <div
          className="gallery-stage relative overflow-hidden rounded-[35px] bg-[#431512]"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onPointerMove={tiltPhoto}
          onPointerLeave={({ currentTarget }) => {
            currentTarget.style.removeProperty("--turn");
            currentTarget.style.removeProperty("--lift");
          }}
        >
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(204,115,31,0.28),transparent_68%)]" />
            <div className="absolute inset-0 opacity-[0.035] [background-image:radial-gradient(rgba(255,255,255,0.95)_0.5px,transparent_0.5px)] [background-size:4px_4px]" />
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgba(0,0,0,0.55),transparent)]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center justify-between gap-4 px-4 pt-4 md:px-7 md:pt-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-white/88 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--accent)] shadow-[0_0_10px_rgba(180,41,24,0.85)]" />
              {text.badge}
            </div>
            <div className="flex items-center gap-3">
              <span className="gallery-count" aria-live={showAutoplayProgress ? "off" : "polite"}>
                <span key={activeIndex}>{String(activeIndex + 1).padStart(2, "0")}</span>
                <span className="text-white/70"> / {String(slideCount).padStart(2, "0")}</span>
              </span>
              {slideCount > 1 && !prefersReducedMotion ? (
                <button
                  type="button"
                  className="grid size-10 cursor-pointer place-items-center rounded-full border border-white/40 text-white hover:bg-white/15"
                  aria-label={isPaused ? text.playAutoplay : text.pauseAutoplay}
                  onClick={() => {
                    setIsPaused(!isPaused);
                    setIsInteracting(false);
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d={isPaused ? "M4 2L14 8L4 14Z" : "M3 2h3v12H3zM10 2h3v12h-3z"} />
                  </svg>
                </button>
              ) : null}
            </div>
          </div>

          {slideCount > 1 ? (
            <div className="relative z-10 mx-4 mt-3 h-[2px] overflow-hidden rounded-full bg-white/10 md:mx-7">
              <div
                key={progressCycle}
                className={[
                  "h-full origin-left rounded-full bg-gradient-to-r from-[color:var(--accent)] via-[#ffda81] to-[color:var(--brand-light)]",
                  showAutoplayProgress ? "gallery-progress-bar" : "w-0",
                ].join(" ")}
                style={showAutoplayProgress ? { animationDuration: `${AUTOPLAY_MS}ms` } : undefined}
                aria-hidden="true"
              />
            </div>
          ) : null}

          <div className="relative z-10 px-2 py-5 md:px-6 md:py-8">
            <div className="gallery-deck">
              <div className={slideCount > 2 ? "gallery-track" : "gallery-track compact"}>
                {slideCount > 2 && !isMobileViewport ? (
                  <>
                    <button type="button" tabIndex={-1} aria-label={text.prevSlide} onClick={goPrev} className="gallery-side gallery-prev right-full" />
                    <button type="button" tabIndex={-1} aria-label={text.nextSlide} onClick={goNext} className="gallery-side gallery-next left-full" />
                  </>
                ) : null}
                {items.map((item, index) => {
                  // Wrap neighbours around the ends of the filmstrip.
                  const distance = (index - activeIndex + slideCount) % slideCount;
                  const offset = distance > slideCount / 2 ? distance - slideCount : distance;
                  const isActive = offset === 0;
                  const backdrop = isActive && getThumbImageUrl(item.imageUrl);
                  const isPreview = slideCount > 2 && !isMobileViewport && Math.abs(offset) === 1;
                  return (
                    <article
                      key={item.id}
                      aria-hidden={!isActive}
                      aria-current={isActive ? "true" : undefined}
                      data-offset={offset}
                      className="gallery-photo"
                    >
                      {backdrop ? (
                        <Image
                          src={backdrop}
                          alt=""
                          fill
                          sizes="(max-width: 767px) 64px, 96px"
                          className="scale-110 object-cover opacity-60 blur-xl"
                        />
                      ) : null}
                      {isActive || isPreview ? (
                        <SlideImage
                          imageUrl={getHeroImageUrl(item.imageUrl)}
                          title={item.title}
                        />
                      ) : null}
                    </article>
                  );
                })}

                {slideCount > 1 ? (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label={text.prevSlide}
                      className="absolute left-1 top-1/2 z-30 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-black/45 text-white shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition hover:border-[color:var(--brand-light)] hover:bg-[color:var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand-light)] md:-left-6 md:h-11 md:w-11"
                    >
                      <ChevronIcon direction="left" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label={text.nextSlide}
                      className="absolute right-1 top-1/2 z-30 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-black/45 text-white shadow-[0_12px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition hover:border-[color:var(--brand-light)] hover:bg-[color:var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand-light)] md:-right-6 md:h-11 md:w-11"
                    >
                      <ChevronIcon direction="right" />
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          {slideCount > 1 ? (
            <div className="relative z-10 border-t border-white/8 bg-black/20 px-3 py-3 md:px-7 md:py-5">
              <div className="mx-auto flex max-w-6xl items-center justify-center-safe gap-1 overflow-x-auto py-1 [scrollbar-width:thin] md:gap-2">
                {items.map((item, index) => {
                  const thumbUrl = getThumbImageUrl(item.imageUrl);
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={`${item.id}-thumb`}
                      type="button"
                      onClick={() => goTo(index)}
                      aria-label={`${text.goToSlide} ${index + 1}`}
                      aria-current={isActive ? "true" : undefined}
                      className={[
                        "group/thumb relative h-11 w-[clamp(44px,12vw,64px)] shrink-0 cursor-pointer overflow-hidden rounded-lg border transition duration-300 md:h-16 md:w-24",
                        isActive
                          ? "border-[color:var(--brand-light)] shadow-[0_0_24px_rgba(204,115,31,0.35)] ring-2 ring-[color:var(--brand-light)]/50"
                          : "border-white/15 opacity-70 hover:border-white/35 hover:opacity-100",
                      ].join(" ")}
                    >
                      {thumbUrl ? (
                        <Image
                          src={thumbUrl}
                          alt={item.title}
                          fill
                          sizes="(max-width: 767px) 64px, 96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-[color:var(--brand)]/65" />
                      )}
                      <span
                        className={[
                          "absolute inset-0 transition duration-300",
                          isActive ? "bg-transparent" : "bg-black/35 group-hover/thumb:bg-black/15",
                        ].join(" ")}
                        aria-hidden="true"
                      />
                      {isActive ? (
                        <span
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-[color:var(--accent)]"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
