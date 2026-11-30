"use client";

import { useEffect, useState } from "react";

/* The footer no longer sits at the end of the document. It is fixed to the
   bottom of the viewport, BEHIND the page, and #page-wall -- the white
   surface every page renders onto -- slides up off it at the end of the
   scroll. So "is the footer showing?" is not a question about the footer's
   own position (it never moves); it is the gap between the bottom edge of
   the wall and the bottom of the viewport.

   This replaces the IntersectionObserver on #skyline that the two top bars
   used to run. That test now reports true permanently, because a fixed
   footer is always intersecting the viewport, which would have left the
   navigation hidden on every page at every scroll position. */
export function useFooterReveal(threshold = 48): boolean {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const read = () => {
      const wall = document.getElementById("page-wall");
      if (!wall) {
        setRevealed(false);
        return;
      }
      const shown = window.innerHeight - wall.getBoundingClientRect().bottom;
      setRevealed(shown > threshold);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    // The wall's height changes as images load and as a case study's
    // toggles swap figures, and neither fires scroll or resize.
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(read) : null;
    const wall = document.getElementById("page-wall");
    if (wall && ro) ro.observe(wall);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      ro?.disconnect();
    };
  }, [threshold]);

  return revealed;
}
