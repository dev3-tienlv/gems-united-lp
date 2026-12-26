"use client";

import { useEffect, useRef } from "react";

export function SpringScene() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const hero = scene?.parentElement;
    if (!scene || !hero) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let pointer: PointerEvent | null = null;

    const schedule = () => {
      if (frame || !visible || reduce.matches) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = hero.getBoundingClientRect();
        const x = pointer ? (pointer.clientX - rect.left) / rect.width - 0.5 : 0;
        const y = pointer ? (pointer.clientY - rect.top) / rect.height - 0.5 : 0;
        const progress = Math.max(0, Math.min(1, (hero.offsetTop - rect.top) / rect.height));
        scene.style.setProperty("--pan", String(x));
        scene.style.setProperty("--pitch", String(y));
        scene.style.setProperty("--travel", String(progress));
      });
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = event;
      schedule();
    };
    const reset = () => {
      pointer = null;
      schedule();
    };
    const observe = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observe.observe(hero);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", reset, { passive: true });
    window.addEventListener("resize", reset);
    reduce.addEventListener("change", reset);
    return () => {
      observe.disconnect();
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", reset);
      window.removeEventListener("resize", reset);
      reduce.removeEventListener("change", reset);
    };
  }, []);

  return (
    <div className="spring-scene" ref={sceneRef} aria-hidden="true">
      <div className="spring-landscape">
        <svg className="sun-engraving" viewBox="-100 -100 200 200" fill="none" stroke="currentColor">
          <circle r="99" />
          <circle r="90" />
          {Array.from({ length: 36 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 10})`} d="M-8 -97 0 -91 8 -97 M-3 -97H3" />
          ))}
        </svg>
      </div>
      <div className="spring-cloud distant" />
      <div className="spring-goat" />
      <div className="spring-cloud near" />
      <div className="spring-breeze">
        {Array.from({ length: 7 }, (_, index) => <i key={index} />)}
      </div>
    </div>
  );
}
