"use client";

/* The sticky left rail: the site's primary navigation from --rail-break up.
   Below that width it is display:none and SiteHeader / SubpageHeader -- the
   top bar this site has always had -- takes over untouched, which is why
   neither of those components was deleted.

   The rail is position:fixed rather than sticky, so it cannot be dragged
   around by a page's own scroll container, and it never reads --hb-inset:
   HakoBot opens from the right, so the left edge never moves. */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import HopLink from "./HopLink";
import { useRideWithWall } from "./useFooterReveal";

const RESUME_URL = "/resume.pdf";

/* The per-character spans the site's links animate on hover. HopLink does
   this for internal routes; an external href needs its own copy, which is
   the same thing SiteHeader and the footer already do for Resume. */
const hop = (text: string) =>
  text.split("").map((c, i) => (
    <span key={i} className="hl" style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>
      {c}
    </span>
  ));

/* Works is a section of the home page as well as a group of pages, so
   "am I on it?" needs more than the path: on / it depends on whether
   the reader has scrolled into #work. */
type Where = { path: string; inWork: boolean };
type Item = { label: string; href: string; external?: boolean; match: (w: Where) => boolean };

const NAV: Item[] = [
  { label: "Home", href: "/", match: (w) => w.path === "/" && !w.inWork },
  // A case study is a work page, so the rail keeps Works lit while you
  // are inside one -- those pages have no entry of their own -- and so
  // is the work section itself, which is where clicking Works lands you.
  {
    label: "Works",
    href: "/#work",
    match: (w) => w.path.endsWith("-case-study") || (w.path === "/" && w.inWork),
  },
  { label: "About Me", href: "/about-me", match: (w) => w.path === "/about-me" },
  { label: "Design Wall", href: "/design-wall", match: (w) => w.path === "/design-wall" },
  { label: "Stickies", href: "/stickies", match: (w) => w.path === "/stickies" },
  { label: "Resume", href: RESUME_URL, external: true, match: () => false },
];

/* True once #work has climbed into the top quarter of the viewport and
   has not yet scrolled past -- which is exactly where clicking Works
   puts it, so the link lights up on its own click.

   Not a single crossing line: the work section ends where the wall
   ends, so a line test would drop back to Home at the very bottom of
   the page, just as the reader finishes the last card. And not the
   upper half either: on a wide screen the headline is short enough
   that #work starts 319px down, which is already past half of a 760px
   window -- Works would be lit before the reader had scrolled at all.
   Only runs on a page that has a #work; everywhere else it stays
   false. */
function useInWorkSection(): boolean {
  const [inWork, setInWork] = useState(false);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const el = document.getElementById("work");
      if (!el) {
        setInWork(false);
        return;
      }
      const r = el.getBoundingClientRect();
      setInWork(r.top <= window.innerHeight * 0.25 && r.bottom > 0);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return inWork;
}

const CONTACTS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nathan-salas-a55565351" },
  { label: "Twitter/X", href: "https://x.com/Hojichakohako" },
  { label: "Email", href: "mailto:nnisalas710@gmail.com" },
];

export default function SideNav() {
  const pathname = usePathname() || "/";
  const where: Where = { path: pathname, inWork: useInWorkSection() };
  const ref = useRef<HTMLElement>(null);

  /* The rail is fixed for the whole scroll, then rides up with the wall
     for the last stretch -- it is part of the wall, and the footer is
     revealed from behind BOTH of them together. (Earlier it either slid
     out sideways, or stayed nailed to the viewport while the wall moved
     without it, which read as the footer sliding under a frame.)

     Because it leaves, the footer can run the full width again:
     #skyline is back to left:0 rather than starting at the rail's edge. */
  useRideWithWall(ref);

  return (
    <aside id="side-nav" ref={ref} className="rail" aria-label="Main">
      {/* logo-link on the anchor, not on the mark: the whole row is the
          link, so the crossfade should run from anywhere in it. The two
          images and the swap rule are the same ones SiteHeader uses. */}
      <Link href="/" className="rail-id logo-link">
        <span className="rail-logo">
          <img src="/assets/logo.svg" alt="" aria-hidden="true" />
          <img className="logo-hov" src="/assets/logo-hover.svg" alt="" aria-hidden="true" />
        </span>
        <span>Nathan Salas</span>
      </Link>

      <nav className="rail-nav">
        {NAV.map((i) =>
          i.external ? (
            <a key={i.label} className="rail-link hoplink" href={i.href} target="_blank" rel="noopener">
              {hop(i.label)}
            </a>
          ) : (
            <HopLink
              key={i.label}
              className={"rail-link" + (i.match(where) ? " is-on" : "")}
              href={i.href}
              aria-current={i.match(where) ? "page" : undefined}
            >
              {i.label}
            </HopLink>
          )
        )}
      </nav>

      {/* margin-top:auto in the stylesheet, so contacts sit at the foot of
          the rail at any viewport height rather than at a guessed offset. */}
      <div className="rail-contacts">
        <p className="rail-heading">My Contacts</p>
        {CONTACTS.map((c) => (
          <a
            key={c.label}
            /* No is-on here. The blue square means "this is the page you
               are on", and a contact is never that. */
            className="rail-link hoplink"
            href={c.href}
            {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
          >
            {hop(c.label)}
          </a>
        ))}
      </div>
    </aside>
  );
}
