"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** `sub` indents the item under the one above it. Threadit's four
 *  numbered explorations are one stage of the story told in four
 *  sections, and a flat list of twelve made them read as twelve
 *  unrelated stops. */
export type SidebarSection = { id: string; label: string; sub?: boolean };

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
  const [fillStyle, setFillStyle] = useState<{ top: number; height: number }>({ top: 0, height: 0 });
  const [showBackTop, setShowBackTop] = useState(false);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const spy = () => {
      let nextActive: string | null = null;
      for (const s of SECTIONS) {
        const sec = document.getElementById(s.id);
        if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.4) {
          nextActive = s.id;
        }
      }
      setActiveId(nextActive);
      if (nextActive && linkRefs.current[nextActive]) {
        const a = linkRefs.current[nextActive]!;
        setFillStyle({ top: a.offsetTop, height: a.offsetHeight });
      } else {
        setFillStyle((f) => ({ ...f, height: 0 }));
      }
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

      {/* The progress rail is scoped to the section list. On the <aside>
          it also ran the height of the Back to home link above, which
          made that link look like an unvisitable thirteenth section. */}
      <div style={{ position: "relative", paddingLeft: 16 }}>
        <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 2, borderRadius: 2, background: "#eceef1" }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: fillStyle.top,
              width: "100%",
              height: fillStyle.height,
              borderRadius: 2,
              background: "#2f9fe0",
              transition: "top .25s ease, height .25s ease",
            }}
          />
        </div>
        <nav ref={navRef} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            ref={(el) => {
              linkRefs.current[s.id] = el;
            }}
            href={`#${s.id}`}
            className="t-label"
            style={{
              paddingLeft: s.sub ? 14 : 0,
              // Section jump navigation is Label, which is already the medium
              // weight, so the active item is carried entirely by colour and
              // the blue rail beside it.
              color: activeId === s.id ? "var(--color-headline)" : "var(--color-label-muted)",
              textDecoration: "none",
            }}
          >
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
