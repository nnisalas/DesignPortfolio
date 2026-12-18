"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * `sub` indents the item under the one above it and withholds its
 * square -- the squares mark eyebrow headings, so a sub-item is a stop
 * on the line rather than a station.
 *
 * `covers` lets one entry stand for several sections of the page.
 * Threadit's four explorations are one stage of the story told in four
 * parts: the nav says "Exploration" once, links to the first, and
 * stays lit through all four.
 */
export type SidebarSection = { id: string; label: string; sub?: boolean; covers?: string[] };

// ThreadIt's list, kept as the default so that page's <CaseStudySidebar />
// keeps working untouched. A second case study passes its own sections,
// mirroring its blue eyebrow headings.
const THREADIT_SECTIONS: SidebarSection[] = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "The Problem" },
  { id: "challenge", label: "Design Challenge" },
  { id: "exploration", label: "Design Exploration" },
  { id: "testing", label: "User Testing" },
  { id: "pivot", label: "The Pivot" },
  { id: "solution", label: "Final Solution" },
  { id: "reflection", label: "Reflection" },
  { id: "outcome", label: "The Outcome" },
];

const GREY = "#d9d9d9";
const BLUE = "#2f9fe0";
/** Where down the viewport a section counts as "reached". */
const LINE = 0.4;

export default function CaseStudySidebar({ sections = THREADIT_SECTIONS }: { sections?: SidebarSection[] }) {
  const SECTIONS = sections;
  const navRef = useRef<HTMLElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const sqRefs = useRef<(HTMLSpanElement | null)[]>([]);
  /** Cached layout, so the scroll handler is arithmetic and nothing else.
   *  `h` is the document height the cache was taken at -- see paint(). */
  const geom = useRef<{ pos: number[]; anchors: number[]; h: number }>({ pos: [], anchors: [], h: -1 });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let raf = 0;

    /* Read the geometry once, not per frame: where each item sits down
       the rail, and where its section sits down the document. The two
       are not proportional -- sections differ wildly in length while
       nav items are evenly spaced -- so the fill is interpolated
       BETWEEN item positions using section offsets. That is what makes
       it arrive at a square exactly as that section starts, instead of
       drifting ahead of or behind the headings it is describing. */
    const measure = () => {
      const top = root.getBoundingClientRect().top + window.scrollY;
      geom.current = {
        pos: linkRefs.current.map((el) => {
          if (!el) return 0;
          // Middle of the item's FIRST line, so a label that wraps does
          // not drag its point on the rail down into the gap below.
          const line = parseFloat(getComputedStyle(el).lineHeight) || el.offsetHeight;
          return el.getBoundingClientRect().top + window.scrollY - top + line / 2;
        }),
        anchors: SECTIONS.map((s) => {
          const el = document.getElementById((s.covers ?? [s.id])[0]);
          return el ? el.getBoundingClientRect().top + window.scrollY : 0;
        }),
        h: document.documentElement.scrollHeight,
      };
      const { pos } = geom.current;
      // The line runs centre-of-first-square to centre-of-last, so it
      // never overhangs the squares at either end.
      if (lineRef.current && pos.length) {
        lineRef.current.style.top = `${pos[0]}px`;
        lineRef.current.style.height = `${pos[pos.length - 1] - pos[0]}px`;
      }
      if (fillRef.current && pos.length) fillRef.current.style.top = `${pos[0]}px`;
    };

    const paint = () => {
      raf = 0;
      /* SELF-HEAL A STALE CACHE BEFORE USING IT.
         The ResizeObserver below watches the article's own box, which
         catches most of it -- but not everything that moves a section
         moves that box. The scroll-pinned solution track swaps a tall
         stack of steps for a fixed-height sticky stage after mount,
         and a lazily attached <video> settles its height inside a
         container that was already sized. Either shifts every anchor
         below it while the observer stays quiet, and the rail then
         lags a whole section for the rest of the visit -- which is
         exactly what it was doing on both case studies.
         Comparing the document height is one property read per frame
         and it recovers from any cause, named here or not. */
      if (document.documentElement.scrollHeight !== geom.current.h) measure();
      const { pos, anchors } = geom.current;
      const n = SECTIONS.length;
      if (!pos.length) return;
      const ref = window.scrollY + window.innerHeight * LINE;

      let i = -1;
      for (let k = 0; k < n; k++) if (anchors[k] <= ref) i = k;

      let at = pos[0];
      if (i >= n - 1) at = pos[n - 1];
      else if (i >= 0) {
        const span = anchors[i + 1] - anchors[i];
        const t = span > 0 ? Math.min(1, Math.max(0, (ref - anchors[i]) / span)) : 0;
        at = pos[i] + (pos[i + 1] - pos[i]) * t;
      }

      if (fillRef.current) fillRef.current.style.height = `${Math.max(0, at - pos[0])}px`;
      // A square is blue once the fill has run past it. Written through
      // refs rather than state: this changes on every scroll frame, and
      // re-rendering nine links and their labels that often is the one
      // thing that would make a sticky rail stutter.
      for (let k = 0; k < n; k++) {
        const el = sqRefs.current[k];
        if (el) el.style.background = i >= 0 && pos[k] <= at + 0.5 ? BLUE : GREY;
      }

      setActiveId(i >= 0 ? SECTIONS[i].id : null);
      const art = document.getElementById("ts-article");
      setShowBackTop(art ? art.getBoundingClientRect().bottom <= window.innerHeight : false);
    };

    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const onResize = () => { measure(); paint(); };

    measure();
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    // Sections grow as their media loads, which moves every anchor
    // below them; without this the fill stays calibrated to the
    // pre-load layout for the rest of the visit.
    const ro = new ResizeObserver(onResize);
    const art = document.getElementById("ts-article");
    if (art) ro.observe(art);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    };
    // SECTIONS is a dep now that it's a prop. Callers must pass a
    // module-level constant -- an inline array literal would change identity
    // every render and re-subscribe the scroll listener each time.
  }, [SECTIONS]);

  return (
    <aside id="ts-side" style={{ position: "sticky", top: 96, flex: "0 0 188px" }}>
      {/* The only way out of the case study. The site rail is hidden on
          this page -- see .cs-no-rail -- so this carries what it used
          to, and sits above the section list rather than inside it: it
          leaves the page, the links below move within it. */}
      <Link href="/" className="t-label cs-back">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M12.5 8h-9m0 0 3.75-3.75M3.5 8l3.75 3.75" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to home
      </Link>

      {/* A thin line with a square at each eyebrow heading, filling blue
          from the top as you read down. The line is scoped to the
          section list: on the <aside> it also ran the height of the
          Back to home link above, which made that link look like an
          unvisitable extra section.

          Both line and fill are sized in JS, from the centre of the
          first square to the centre of the last, so neither overhangs
          the squares at the ends. */}
      <div className="csn" ref={rootRef}>
        <span className="csn-line" ref={lineRef} aria-hidden="true" />
        <span className="csn-fill" ref={fillRef} aria-hidden="true" />
        <nav ref={navRef} className="csn-nav">
          {SECTIONS.map((s, i) => (
            <a
              key={s.id}
              ref={(el) => { linkRefs.current[i] = el; }}
              href={`#${s.id}`}
              className="t-label csn-link"
              data-on={activeId === s.id ? "true" : undefined}
              data-sub={s.sub ? "true" : undefined}
            >
              {/* Withheld from sub-items: the squares are the headings. */}
              {s.sub ? null : <span className="csn-sq" ref={(el) => { sqRefs.current[i] = el; }} aria-hidden="true" />}
              {s.label}
            </a>
          ))}
        </nav>
      </div>
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="t-label"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          marginTop: 28,
          color: "var(--color-label-muted)",
          textDecoration: "none",
          opacity: showBackTop ? 1 : 0,
          visibility: showBackTop ? "visible" : "hidden",
          transition: "opacity .3s ease, visibility .3s ease",
        }}
      >
        ↑ Back to top
      </a>
    </aside>
  );
}
