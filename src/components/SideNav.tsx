"use client";

/* The sticky left rail: the site's primary navigation from --rail-break up.
   Below that width it is display:none and SiteHeader / SubpageHeader -- the
   top bar this site has always had -- takes over untouched, which is why
   neither of those components was deleted.

   The rail is position:fixed rather than sticky, so it cannot be dragged
   around by a page's own scroll container, and it never reads --hb-inset:
   HakoBot opens from the right, so the left edge never moves. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import HopLink from "./HopLink";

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

type Item = { label: string; href: string; external?: boolean; match: (p: string) => boolean };

const NAV: Item[] = [
  { label: "Home", href: "/", match: (p) => p === "/" },
  // A case study is a work page, so the rail keeps Works lit while you are
  // inside one -- those pages have no entry of their own.
  { label: "Works", href: "/#work", match: (p) => p.endsWith("-case-study") },
  { label: "About Me", href: "/about-me", match: (p) => p === "/about-me" },
  { label: "Design Wall", href: "/design-wall", match: (p) => p === "/design-wall" },
  { label: "Stickies", href: "/stickies", match: (p) => p === "/stickies" },
  { label: "Resume", href: RESUME_URL, external: true, match: () => false },
];

const CONTACTS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nathan-salas-a55565351" },
  { label: "Twitter/X", href: "https://x.com/Hojichakohako" },
  { label: "Email", href: "mailto:nnisalas710@gmail.com" },
];

export default function SideNav() {
  const pathname = usePathname() || "/";

  /* The rail never leaves. It stayed put in the reference, and it is the
     only navigation at this width -- sliding it away at the end of a
     page would strand the reader exactly where they are most likely to
     want to go somewhere else.

     What makes that possible is that the footer starts at the rail's
     right edge rather than at x=0 (see #skyline in globals.css), so
     nothing of the cityscape is ever hidden behind it. The two top bars
     still slide away over the footer, because on a phone there is no
     rail and the footer does run the full width. */
  return (
    <aside id="side-nav" className="rail" aria-label="Main">
      <Link href="/" className="rail-id">
        <img src="/assets/about/me-headshot.webp" alt="" aria-hidden="true" />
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
              className={"rail-link" + (i.match(pathname) ? " is-on" : "")}
              href={i.href}
              aria-current={i.match(pathname) ? "page" : undefined}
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
