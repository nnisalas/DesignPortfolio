"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The swipeable asset group from the Threadit board.
 *
 * In Figma the extra slides sit on the canvas OUTSIDE the page frame,
 * next to the one that is shown -- they are the rest of a set, not
 * separate sections. On the page they become one clipped track: the
 * first slide is visible, the others are off to the right, and you
 * swipe (or click a dot) to bring the next one in.
 *
 * SCROLL-SNAP, NOT A TRANSFORM. A translated track has to re-implement
 * touch, trackpad momentum and keyboard scrolling by hand, and gets all
 * three slightly wrong. A scroll container gets them from the browser:
 * a two-finger swipe on a trackpad and a thumb-drag on a phone both
 * work, and the dots are a readout of scrollLeft rather than a second
 * source of truth that can drift out of step with it.
 *
 * The indicator is the board's own: a 53x10 bar in #3F9FE5 for the
 * active slide, 20x10 in #D9D9D9 for the rest, 10px apart.
 */
export default function CaseStudyCarousel({
  label,
  children,
  slide,
}: {
  /** Names the set for a screen reader, e.g. "Testing insights". */
  label: string;
  children: React.ReactNode;
  /**
   * Slide width. Leave unset for slides that fill the column; give the
   * drawn width (e.g. "min(100%, 617px)") for a set drawn narrower than
   * the column, so the next card reaches the edge and is clipped.
   */
  slide?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [count, setCount] = useState(0);
  /**
   * Which sides still have slides on them, and whether a slide is
   * actually cut by the track edge. `peek` gates the fades: when the
   * slides fill the column the next one is fully offstage, and fading
   * the edge would dim a visible image to hint at something you cannot
   * see anyway.
   */
  const [edges, setEdges] = useState({ prev: false, more: false, peek: false });

  // The slide count comes from the DOM rather than Children.count, so a
  // caller can pass a fragment or a mapped array without the dots
  // silently counting one item.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    setCount(el.children.length);
  }, [children]);

  // Which slide is showing = whichever one's left edge is nearest the
  // track's own left edge. Cheaper and steadier than an
  // IntersectionObserver per slide, and it cannot report two at once.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const max = el.scrollWidth - el.clientWidth;
      let best = 0;
      let bestD = Infinity;
      for (let i = 0; i < el.children.length; i++) {
        const d = Math.abs((el.children[i] as HTMLElement).offsetLeft - el.scrollLeft);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      // At the far end the last slide is showing whatever the offsets
      // say. When slides are narrower than the track its left edge
      // never reaches the track's, so measuring that distance alone
      // could hand the dot to the slide before it.
      if (max > 0 && el.scrollLeft >= max - 1) best = el.children.length - 1;
      setAt(best);
      const first = el.children[0] as HTMLElement | undefined;
      setEdges({
        prev: el.scrollLeft > 1,
        more: max > 0 && el.scrollLeft < max - 1,
        peek: !!first && first.getBoundingClientRect().width < el.clientWidth - 2,
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    el.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      el.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [children]);

  const go = (i: number) => {
    const el = trackRef.current;
    const slide = el?.children[i] as HTMLElement | undefined;
    if (!el || !slide) return;
    // Clamped, because the last slide's start can sit past the end of
    // the scroll range -- see the :last-child snap rule in globals.css.
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: Math.min(slide.offsetLeft, max), behavior: "smooth" });
  };

  return (
    <div className="csc" aria-roledescription="carousel" aria-label={label}>
      {/* Dots ABOVE the track, which is where the board puts them --
          the indicator frame sits at y=0 with the card at y=29. Below
          the artwork they read as a caption for the slide; above, they
          read as "there are four of these". */}
      {count > 1 && (
        <div className="csc-dots">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              className="csc-dot"
              data-on={i === at}
              onClick={() => go(i)}
              aria-label={`Show ${i + 1} of ${count} in ${label}`}
              aria-current={i === at}
            />
          ))}
        </div>
      )}

      <div
        ref={trackRef}
        className="csc-track"
        data-prev={edges.peek && edges.prev ? "true" : undefined}
        data-more={edges.peek && edges.more ? "true" : undefined}
        style={slide ? ({ "--csc-slide": slide } as React.CSSProperties) : undefined}
        /* Focusable so the arrow keys work: a scroll container is only
           keyboard-scrollable once it can hold focus. */
        tabIndex={0}
        role="group"
        aria-label={`${label} — swipe or use the arrow keys`}
      >
        {children}
      </div>

      <p className="sr-only" aria-live="polite">
        {label} — {at + 1} of {count}
      </p>
    </div>
  );
}
