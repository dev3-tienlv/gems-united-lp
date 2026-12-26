"use client";

import type { PointerEvent } from "react";

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  radius?: number;
  maxOffset?: number;
}

export function Magnetic({ children, className, radius = 120, maxOffset = 8 }: MagneticProps) {
  function followPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const strength = maxOffset / Math.max(radius, Math.hypot(x, y), 1);
    element.style.setProperty("--pull-x", `${x * strength}px`);
    element.style.setProperty("--pull-y", `${y * strength}px`);
  }

  return (
    <div className={`magnetic ${className ?? ""}`} onPointerMove={followPointer}>
      {children}
    </div>
  );
}
