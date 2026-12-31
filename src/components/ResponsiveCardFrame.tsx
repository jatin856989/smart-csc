"use client";

import React, { useEffect, useRef, useState } from "react";

export const CARD_BASE_WIDTH = 428;
export const CARD_BASE_HEIGHT = 270;

interface ResponsiveCardFrameProps {
  label?: string;
  cardRef: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
  className?: string;
  cardStyle?: React.CSSProperties;
}

/**
 * Keeps the inner card node at exact logical CR80 dimensions (428 x 270 px = 85.6 x 54 mm @ 5 px/mm)
 * for razor-sharp 300+ DPI PNG/PDF exports, while visually scaling it smoothly to fit ANY screen width
 * with zero horizontal scrolling and zero excess empty space.
 */
export function ResponsiveCardFrame({
  label,
  cardRef,
  children,
  className = "",
  cardStyle,
}: ResponsiveCardFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const available = el.clientWidth;
      if (available > 0) {
        setScale(Math.min(1, available / CARD_BASE_WIDTH));
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const scaledWidth = Math.round(CARD_BASE_WIDTH * scale);
  const scaledHeight = Math.round(CARD_BASE_HEIGHT * scale);

  return (
    <div ref={containerRef} className="w-full min-w-0 flex flex-col items-center">
      {label && (
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-center">
          {label}
        </div>
      )}
      <div
        className="relative overflow-hidden mx-auto"
        style={{ width: scaledWidth, height: scaledHeight }}
      >
        <div
          style={{
            width: CARD_BASE_WIDTH,
            height: CARD_BASE_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <div
            ref={cardRef}
            style={{
              width: CARD_BASE_WIDTH,
              height: CARD_BASE_HEIGHT,
              ...cardStyle,
            }}
            className={className}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Clean responsive grid for Front & Back CR80 card previews:
 * - Single column on mobile (< 768px)
 * - Side-by-side 2-column on tablet/desktop (>= 768px)
 * Zero horizontal scrollbars at any viewport width.
 */
export function CardPairGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 w-full items-start">
      {children}
    </div>
  );
}
