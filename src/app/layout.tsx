import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
// import CustomCursor from "@/components/CustomCursor"; // unmounted for now
import PageTransition from "@/components/PageTransition";
import HakoBot from "@/components/HakoBot";
import SideNav from "@/components/SideNav";
import CityscapeFooter from "@/components/CityscapeFooter";
import IntroPeel from "@/components/IntroPeel";

// The type system in globals.css runs on 400 and 500. 600 is a third,
// added for the one place that needs to read as bold *against* 500 --
// the "Chosen:" label on the pay-off the design went with. Without it
// the browser synthesises the weight by smearing the 500, which on
// Figtree's open counters looks like a rendering fault rather than
// emphasis.
//
// VENDORED, not next/font/google. The file is in ./fonts and is served
// from our own origin either way, so nothing about the delivered page
// changes -- what changes is the BUILD. next/font/google fetches the
// font over the network while compiling, and that fetch failed three
// separate times on this project in one afternoon, twice on Vercel and
// once locally:
//
//   Module not found: Can't resolve
//   '@vercel/turbopack-next/internal/font/google/font'
//   next/font/google queries have exactly one entry
//
// A build should not depend on a third party being reachable. This is
// the single variable file Google itself serves for the latin subset,
// 300-900 in 20 KB -- smaller than the three static weights it
// replaces -- with its OFL licence alongside it in ./fonts.
const figtree = localFont({
  src: "./fonts/Figtree-variable-latin.woff2",
  variable: "--font-figtree",
  weight: "300 900",
  style: "normal",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nathan Salas — Product Designer",
  description: "Portfolio of Nathan Salas, Product Designer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={figtree.variable}>
      <body>
        {/* ARM THE INTRO BEFORE THE FIRST PAINT. Inline, synchronous, and
            the first thing in <body> on purpose: everything below it is
            parsed and painted after it runs.

            IntroPeel is a client component, so it cannot exist until
            hydration -- the server HTML for "/" holds the whole homepage
            and no trace of the overlay. That guarantees the browser
            paints the homepage, then drops the sheet over it a moment
            later, then peels the sheet to show the same homepage again:
            page, gone, page. Measured at 50-70ms on a warm local load,
            and a cold visit on a slow device is far worse, because the
            gap is however long the bundle takes to arrive and hydrate.

            So the sheet is painted here instead, as a pseudo-element on
            <html> that owes nothing to React, and the overlay takes over
            from underneath it once mounted. The colourway is drawn here
            too and handed to IntroPeel, so both agree -- picking twice
            would hand off between two different colours.

            Conditions match IntroPeel's own gate: landing page only, real
            document load only (React never re-runs an inline script on a
            client-side navigation, which is exactly the behaviour we
            want), and never against prefers-reduced-motion. The 10s
            self-removal is a dead-man's switch: if the bundle fails and
            IntroPeel never mounts to clear this, the visitor must not be
            left staring at a blank coloured rectangle. It sits beyond the
            component's own 9s failsafe so it never fires first. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
if(location.pathname!=="/")return;
if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var C=[["blue","#86b6e8"],["green","#8ab969"],["orange","#f2a738"],["yellow","#eec94f"]];
var c=C[Math.floor(Math.random()*C.length)];
window.__introCut={name:c[0],sheet:c[1],portrait:window.innerWidth<window.innerHeight||window.innerWidth<700};
var d=document.documentElement;
d.style.setProperty("--intro-sheet",c[1]);
d.classList.add("intro-arming");
setTimeout(function(){d.classList.remove("intro-arming")},10000);
}catch(e){}})();`,
          }}
        />

        {/* The homepage always opens at the top. Two native browser
            behaviours work against that, both running before any React
            effect gets a chance to: (1) scroll-to-fragment for a lingering
            "#work" hash, and (2) automatic scroll-position restoration for
            this history entry (the default history.scrollRestoration =
            "auto"), which can win independently of the hash. Disabling
            restoration and stripping the hash here, as early as possible
            (before hydration), beats both.

            This began as support for PixelIntro, which is now unmounted,
            but it stands on its own and still defines how "/" opens. Note
            the side effect: a cold load of "/#work" from outside the site
            lands at the top rather than at the work section. */}
        <Script id="strip-home-hash" strategy="beforeInteractive">
          {`try {
            if ("scrollRestoration" in history) history.scrollRestoration = "manual";
            if (window.location.pathname === "/" && window.location.hash) {
              history.replaceState(null, "", window.location.pathname + window.location.search);
            }
          } catch (e) {}`}
        </Script>
        {/* Pixel-trail cursor, unmounted for now. The component is untouched
            in src/components/CustomCursor.tsx -- restore by uncommenting this
            line and its import above. */}
        {/* <CustomCursor /> */}

        {/* The rail lives outside PageTransition for the same reason
            HakoBot does, plus one of its own: that wrapper puts a
            transform on itself during the entrance animation, and a
            transformed ancestor becomes the containing block for every
            fixed descendant -- the rail would be dragged along with the
            page as it slid in. */}
        <SideNav />

        {/* THE WALL. Every page paints onto this surface, and the footer
            below is fixed behind it: scrolling to the end slides the wall
            up off the footer rather than bringing the footer up into
            view. Both the white background and the bottom margin (the
            footer's measured height) are in globals.css under THE RAIL +
            THE WALL -- without the margin there is nothing left to
            scroll once the wall ends, and the footer is unreachable. */}
        <div id="page-wall">
          <PageTransition>{children}</PageTransition>
        </div>

        {/* Global now, rather than rendered by each page. The reveal only
            works if the footer is a sibling painted behind the wall, and
            a per-page copy inside the wall could not be. Design Wall,
            which never had a footer, now gets one too. */}
        <CityscapeFooter />

        {/* Outside PageTransition on purpose: that wrapper is keyed on the
            pathname and remounts on every navigation, which would throw
            away an open conversation the moment a visitor clicked a link. */}
        <HakoBot />

        {/* Last child of <body> and outside PageTransition, for the same
            containing-block reason the rail is: this is a fixed overlay
            that has to sit above the rail, the wall and HakoBot alike,
            and a transformed ancestor would scope it to that wrapper
            instead of the viewport. It gates itself to "/" internally. */}
        <IntroPeel />
      </body>
    </html>
  );
}
