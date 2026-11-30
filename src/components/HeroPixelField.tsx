"use client";

/* The original hero's 3D pixel field, put back on the home page.
   PixelField.tsx itself is untouched -- the three.js point cloud, the
   screen-space repel around the cursor and the click ripple are all
   exactly as they were inside the train scene. This is only the box it
   lives in, which is the part that had to change: the scene is gone, so
   the field now sits behind the whole page instead of behind the hero.

   Two things it has to get right.

   IT IS PORTALLED INTO #page-wall rather than rendered where it is
   mounted. page.tsx renders inside PageTransition, and that wrapper
   puts a transform on itself for the entrance animation. A transformed
   ancestor becomes the containing block for a fixed descendant, so for
   the first ~300ms of every load the layer would be the full height of
   the page -- and PixelField sizes its drawing buffer from its own box,
   so it would allocate a canvas several thousand pixels tall and then
   resize it the moment the transform cleared. The wall is outside that
   wrapper, and is also the element the footer reveal is measured
   against, so it is the right host on both counts.

   IT IS CLIPPED, NOT MOVED, at the end of the scroll. The rail rides up
   with the wall; a background layer cannot, because sliding it up would
   strip the field out from behind content that is still on screen.
   useClipAtFooter takes the same measurement and cuts that many pixels
   off the bottom edge instead, so the footer rises into a layer that
   never moves, and the field ends exactly where the page does. */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PixelField from "./PixelField";
import { useClipAtFooter } from "./useFooterReveal";

function Layer() {
  const ref = useRef<HTMLDivElement>(null);
  useClipAtFooter(ref);
  return (
    <div ref={ref} className="pixel-field-layer" aria-hidden="true">
      {/* track="window" is the original setting and the one that matters
          here: the field reacts to the cursor anywhere on the page, which
          lets the layer itself stay pointer-events:none and never take a
          click off a work card. */}
      <PixelField track="window" />
    </div>
  );
}

export default function HeroPixelField() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.getElementById("page-wall")), []);
  return host ? createPortal(<Layer />, host) : null;
}
