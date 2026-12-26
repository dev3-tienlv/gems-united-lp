import Link from "next/link";
import { NewYearScene } from "./NewYearScene";
import { Magnetic } from "@/components/effects/Magnetic";
import { getMessages } from "@/i18n/messages";
import type { Locale } from "@/i18n/types";

interface HeroProps {
  locale: Locale;
}

export function Hero({ locale }: HeroProps) {
  const text = getMessages(locale);
  return (
    <section id="home" className="ny-hero">
      <NewYearScene />
      <div className="relative mx-auto w-full max-w-7xl px-5 md:px-8">
        <div className="ny-copy">
          <p className="hero-badge">{text.hero.badge}</p>
          <h1 className="mt-5 text-balance">
            {text.hero.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[color:var(--muted)] md:text-lg">
            {text.hero.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Link
                href="/#contact"
                className="group inline-flex items-center gap-2 rounded-full bg-[color:var(--accent)] px-5 lg:px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(86,61,199,0.35)] transition hover:bg-[color:var(--accent-strong)]"
              >
                {text.hero.ctaPrimary}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="transition group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link
                href="/#designs"
                className="inline-flex items-center gap-2 rounded-full border border-[color:var(--line)] bg-[color:var(--surface)] px-5 lg:px-7 py-3.5 text-sm font-semibold text-[color:var(--ink-2)] transition hover:border-[color:var(--brand-light)] hover:text-[color:var(--brand)]"
              >
                {text.hero.ctaSecondary}
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
