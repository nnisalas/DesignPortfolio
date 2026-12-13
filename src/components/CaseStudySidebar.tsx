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

export default function CaseStudySidebar({ sections = THREADIT_SECTIONS }: { sections?: SidebarSection[] }) {
  const SECTIONS = sections;
  const navRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const spy = () => {
      let nextActive: string | null = null;
      for (const s of SECTIONS) {
        // An entry may stand for several sections -- see `covers`. It
        // counts as reached once ANY of them has been, so the label
        // stays lit across the whole run rather than going dark between
        // the parts it represents.
        for (const id of s.covers ?? [s.id]) {
          const sec = document.getElementById(id);
          if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.4) {
            nextActive = s.id;
          }
        }
      }
      setActiveId(nextActive);
      const art = document.getElementById("ts-article");
      setShowBackTop(art ? art.getBoundingClientRect().bottom <= window.innerHeight : false);
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();
    return () => window.removeEventListener("scroll", spy);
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

      {/* A thin line with a square at each eyebrow heading. The line is
          scoped to the section list: on the <aside> it also ran the
          height of the Back to home link above, which made that link
          look like an unvisitable extra section.

          The old sliding blue block is gone. The squares mark where the
          headings are whether or not you have reached them, so the
          active one only has to change colour -- there is nothing left
          for a moving indicator to tell you. */}
      <div className="csn">
        <span className="csn-line" aria-hidden="true" />
        <nav ref={navRef} className="csn-nav">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="t-label csn-link"
              data-on={activeId === s.id ? "true" : undefined}
              data-sub={s.sub ? "true" : undefined}
            >
              {/* Withheld from sub-items: the squares are the headings. */}
              {s.sub ? null : <span className="csn-sq" aria-hidden="true" />}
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
