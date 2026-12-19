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
