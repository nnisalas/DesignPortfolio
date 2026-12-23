"use client";

import { useState } from "react";

/**
 * A pile of polaroids you click through.
 *
 * WHAT THE PILE IS MADE OF
 *
 *   Each photo is a single image with its white frame, its caption and
 *   its drop shadow already in it -- these are exports, not photos the
 *   page dresses up. So there is no <figcaption> here: the caption is
 *   part of the picture, and it goes in the alt text instead.
 *
 *   They arrived with a ROTATION baked in as well, between 2 and 20
 *   degrees, because that is how they sat on the board they came from.
 *   Every one was un-rotated on the way into public/ (measured off the
 *   card's own corners, then counter-rotated), which is what lets the
 *   front card sit dead straight -- a tilted front card is a caption
 *   you have to tip your head to read. The scatter is CSS now, so the
 *   angle a card shows is the angle this file gives it.
 *
 * HOW THE SHUFFLE WORKS
 *
 *   One piece of state: which photo is on top. A photo's position is
 *   not stored, it is derived -- photo k sits in slot (k - top) mod n,
 *   and the slot is what carries the offset, angle and depth. Click
 *   and `top` moves on by one, so every card moves back a slot and the
 *   pile re-deals itself.
 *
 *   Nothing has to be animated by hand: the cards are already
 *   transitioning to wherever their new slot is. The curve is an
 *   ease-out that LANDS on the slot rather than carrying past it --
 *   smooth, with no bounce at the end. Each photo sits in a wrapper so
 *   the hover lift can be eased separately from that travel.
 *
 * THE ONE AWKWARD BIT
 *
 *   The card you click has to go from the front of the pile to the
 *   back, and z-index cannot be eased -- it would snap behind the
 *   others the instant you clicked, which reads as the card vanishing
 *   rather than being tucked under. So z-index gets its own
 *   transition with a delay: it holds the old value for 240ms while
 *   the card is visibly travelling, then flips. You watch it move,
 *   and then it is underneath.
 */

export type Pola = {
  src: string;
  /** Includes the caption printed on the card -- it is part of the image. */
  alt: string;
};

/**
 * Where each slot sits. x and y are multiples of --fan (so the spread
 * scales with the viewport rather than with the card, which matters in
 * the communities pile where a panorama and a square share a stage);
 * r is degrees; slot 0 is the front and is deliberately 0, 0, 0.
 *
 * Eight entries covers the longest pile with one to spare. Past that
 * it wraps, which only costs two cards the same resting place -- and
 * they are the two deepest in the pile.
 */
const SCATTER = [
  { x: 0, y: 0, r: 0 },
  { x: -2.0, y: 0.35, r: -7.5 },
  { x: 1.9, y: -0.25, r: 6.5 },
  { x: -1.0, y: -0.6, r: 3.5 },
  { x: 1.4, y: 0.65, r: -4.5 },
  { x: -2.4, y: -0.15, r: 9.5 },
  { x: 0.8, y: 0.8, r: -9.5 },
  { x: -0.4, y: -0.9, r: 5 },
];

export default function PolaroidStack({
  photos,
  label,
  variant = "life",
}: {
  photos: Pola[];
  /** Names the pile in the button and the announcement. */
  label: string;
  /** Sets the stage: `community` photos are much larger on the page. */
  variant?: "life" | "community";
}) {
  const n = photos.length;
  const [top, setTop] = useState(0);

  return (
    <div className="ps-wrap">
      <div className={`ps-stage is-${variant}`}>
        {photos.map((p, k) => {
          const slot = (k - top + n) % n;
          const s = SCATTER[slot % SCATTER.length];
          return (
            <div
              key={p.src}
              className="ps-card"
              data-front={slot === 0}
              style={
                {
                  "--x": s.x,
                  "--y": s.y,
                  "--r": s.r,
                  // A touch smaller the further back it is. Not enough to
                  // read as a size difference -- enough to read as depth.
                  "--s": 1 - Math.min(slot, 7) * 0.018,
                  zIndex: n - slot,
                } as React.CSSProperties
              }
            >
              <span className="ps-lift">
                <img
                  src={p.src}
                  alt={slot === 0 ? p.alt : ""}
                  aria-hidden={slot === 0 ? undefined : true}
                  loading="lazy"
                  draggable={false}
                />
              </span>
            </div>
          );
        })}

        {n > 1 && (
          <button
            type="button"
            className="ps-hit"
            onClick={() => setTop((t) => (t + 1) % n)}
            aria-label={`${label}: show the next photo`}
          />
        )}
      </div>

      {n > 1 && (
        <p className="sr-only" aria-live="polite">
          {photos[top].alt} — {top + 1} of {n}
        </p>
      )}
    </div>
  );
}
