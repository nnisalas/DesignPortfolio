"use client";

import { useEffect, useState, type RefObject } from "react";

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
/* How far the wall has risen off the footer, in pixels, written straight
   onto an element's transform. Deliberately NOT React state: this runs on
   every scroll event, and a setState per frame on a fixed element that the
   whole page is composited against drops frames on a trackpad flick.
   One rAF-coalesced style write instead. */
export function useRideWithWall(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let frame = 0;
    const apply = () => {
      frame = 0;
      const el = ref.current;
      const wall = document.getElementById("page-wall");
      if (!el || !wall) return;
      const risen = Math.max(0, window.innerHeight - wall.getBoundingClientRect().bottom);
      el.style.transform = risen > 0 ? `translateY(${-risen}px)` : "";
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    const wall = document.getElementById("page-wall");
    if (wall && ro) ro.observe(wall);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro?.disconnect();
    };
  }, [ref]);
}

/* Same measurement as useRideWithWall, spent differently: instead of
   moving the element up with the wall, this cuts the same number of
   pixels off its bottom edge.

   For a fixed, full-viewport background layer that is meant to belong to
   the page rather than to the window, riding up is wrong -- the layer
   would slide off the top and leave the content it sits behind bare.
   Clipping keeps it exactly where it is and lets the footer eat into it
   from below as the wall rises, so the layer ends where the page ends.

   clip-path rather than a height change on purpose: the layer holds a
   WebGL canvas sized from its own box, so shrinking the box would resize
   the drawing buffer and squash the scene. Clipping never touches it. */
export function useClipAtFooter(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let frame = 0;
    const apply = () => {
      frame = 0;
      const el = ref.current;
      const wall = document.getElementById("page-wall");
      if (!el || !wall) return;
      const risen = Math.max(0, window.innerHeight - wall.getBoundingClientRect().bottom);
      el.style.clipPath = risen > 0 ? `inset(0 0 ${risen}px 0)` : "";
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    const wall = document.getElementById("page-wall");
    if (wall && ro) ro.observe(wall);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro?.disconnect();
    };
  }, [ref]);
}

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
