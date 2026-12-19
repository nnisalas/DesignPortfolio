"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Full-screen intro: the brand-blue sheet is peeled off the landing page
// from the top-left corner, playing the exported cut that fits the
// viewport -- "Intro Blue Desktop" in landscape, "Intro Blue Mobile" in
// portrait.
//
// The peel is a REAL reveal, not a cut. Both files end on opaque white,
// so simply fading one out would show a blank white screen where the
// sheet lifted and only then drop the page in. Instead the overlay is
// clipped along the same line the fold edge travels, so the sheet lifts
// off the live page: the video keeps supplying the crease, the shadow and
// the sheet's pale underside, while everything already peeled is clipped
// away and the real homepage shows through.
//
// WHY A HALF-PLANE CLIP IS EXACT. The fold is a corner turned down, so
// the whole of it lives inside a square of side S anchored at the
// top-left: the page shows in the triangle (0,0),(S,0),(0,S) and the
// folded-back flap fills the other half of that square. Clipping the
// half-plane x + y < S is still exactly right, because x + y < S already
// forces x < S and y < S -- the exposed triangle lies wholly inside that
// square, so there is nothing beyond it for the clip to wrongly remove.
// (The distinction matters only if you try to DRAW the flap and sheet
// yourself, where the square's hard edges at x = S and y = S are the
// whole character of the fold.)
// The filenames carry -v2 deliberately. Each table below is measured
// off one exact encode, so a browser serving a cached older file at the
// same URL would drive the clip with the wrong numbers and the fold edge
// would visibly drift away from it. Versioning the path makes that
// pairing impossible; bump it again with any re-export.
type Cut = {
  src: string;
  w: number;
  h: number;
  /** Fold edge over time: seconds -> S as a fraction of the frame's own
   *  corner-to-corner extent (w + h). */
  peel: [number, number][];
  /** When the sheet has fully left; the files hold white past this. */
  end: number;
};

// Measured off each file: for every frame, each scanline that still has
// an exposed run is scanned for its first blue pixel, giving S = x + y.
// Across every such scanline those readings agree to within 4px at every
// frame, which is what pins the fold edge to the anti-diagonal and lets
// one number drive the whole peel.
//
// The desktop cut is 2880x1800 -- a 16:10 retina frame, so it is sharp
// on the displays most of these visits come from, and it matches a
// 1440x900 window exactly with no cropping at all.
const DESKTOP: Cut = {
  src: "/assets/intro/intro-blue-desktop-v2.mp4",
  w: 2880,
  h: 1800,
  end: 3.43,
  peel: [
    [2.58, 0], [2.6, 0.0098], [2.64, 0.0175], [2.68, 0.0291], [2.72, 0.0434],
    [2.76, 0.062], [2.8, 0.1132], [2.84, 0.1472], [2.88, 0.1876], [2.92, 0.2353],
    [2.96, 0.2895], [3.0, 0.415], [3.04, 0.4821], [3.08, 0.5485], [3.12, 0.6124],
    [3.16, 0.672], [3.2, 0.7763], [3.24, 0.8209], [3.28, 0.8613], [3.32, 0.8972],
    [3.36, 0.9297], [3.4, 0.9844], [3.43, 1],
  ],
};

// Same choreography, reframed for portrait -- and measurably NOT the same
// curve: it crosses the frame noticeably slower and finishes at 3.62s
// against desktop's 3.43s, so it carries its own table rather than
// borrowing the desktop one. (At 3.2s it is 0.709 across where desktop
// is already 0.776.)
const MOBILE: Cut = {
  src: "/assets/intro/intro-blue-mobile-v2.mp4",
  w: 780,
  h: 1688,
  end: 3.62,
  peel: [
    [2.58, 0], [2.6, 0.0089], [2.64, 0.0162], [2.68, 0.0263], [2.72, 0.0397],
    [2.76, 0.0567], [2.8, 0.1037], [2.84, 0.1345], [2.88, 0.1718], [2.92, 0.2147],
    [2.96, 0.2642], [3.0, 0.3788], [3.04, 0.44], [3.08, 0.5008], [3.12, 0.5592],
    [3.16, 0.6135], [3.2, 0.7091], [3.24, 0.75], [3.28, 0.7865], [3.32, 0.8193],
    [3.36, 0.8489], [3.4, 0.8987], [3.44, 0.9198], [3.48, 0.9388], [3.52, 0.9558],
    [3.56, 0.9708], [3.6, 0.9959], [3.62, 1],
  ],
};

const SHEET_COLOR = "#81b5eb";
const FAILSAFE_MS = 9000;

export const REPLAY_EVENT = "intro-peel:replay";

// Module-level, so it survives a route change remounting this component
// but starts fresh on a genuine page load. Same device PixelIntro.tsx
// uses, and for the same reason: an intro should play when someone
// arrives, not every time they click back to "/".
let hasPlayed = false;

// Portrait, or simply narrow, takes the portrait cut. Under `cover` the
// wrong one is not broken, only badly cropped -- the desktop frame keeps
// about a quarter of its width on a phone, which is where its centred
// mark and cursor live.
const pick = (): Cut =>
  window.innerWidth < window.innerHeight || window.innerWidth < 700 ? MOBILE : DESKTOP;

function sAt(cut: Cut, t: number): number {
  const p = cut.peel;
  if (t <= p[0][0]) return 0;
  const last = p[p.length - 1];
  if (t >= last[0]) return last[1];
  for (let i = 1; i < p.length; i++) {
    if (t <= p[i][0]) {
      const [t0, s0] = p[i - 1];
      const [t1, s1] = p[i];
      return s0 + ((t - t0) / (t1 - t0)) * (s1 - s0);
    }
  }
  return last[1];
}

// The visible half-plane x + y >= T, clipped to the W x H viewport
// (Sutherland-Hodgman against a single edge). Returned as a polygon()
// because clip-path has no half-plane primitive.
function halfPlane(W: number, H: number, T: number): string {
  const box: [number, number][] = [
    [0, 0],
    [W, 0],
    [W, H],
    [0, H],
  ];
  const keep = (p: [number, number]) => p[0] + p[1] >= T;
  const cut = (a: [number, number], b: [number, number]): [number, number] => {
    const sa = a[0] + a[1];
    const sb = b[0] + b[1];
    const u = (T - sa) / (sb - sa);
    return [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])];
  };
  const out: [number, number][] = [];
  for (let i = 0; i < box.length; i++) {
    const a = box[i];
    const b = box[(i + 1) % box.length];
    if (keep(b)) {
      if (!keep(a)) out.push(cut(a, b));
      out.push(b);
    } else if (keep(a)) {
      out.push(cut(a, b));
    }
  }
  if (out.length < 3) return "polygon(0px 0px, 0px 0px, 0px 0px)";
  return `polygon(${out.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(", ")})`;
}

export default function IntroPeel() {
  const [cut, setCut] = useState<Cut | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const raf = useRef<number | null>(null);
  const bail = useRef<number | null>(null);

  const end = useCallback(() => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    if (bail.current !== null) window.clearTimeout(bail.current);
    bail.current = null;
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    setCut(null);
  }, []);

  const tick = useCallback(() => {
    const v = videoRef.current;
    const root = rootRef.current;
    if (!v || !root || !cut) return;
    const W = window.innerWidth;
    const H = window.innerHeight;

    // Where the frame actually lands under object-fit: cover, so the clip
    // tracks the real fold edge rather than an idealised one. A video
    // pixel (xv, yv) is drawn at (ox + k*xv, oy + k*yv), so the fold line
    // xv + yv = S arrives on screen as x + y = k*S + ox + oy. It stays an
    // anti-diagonal under cover because cover scales both axes equally --
    // which is why this survives any viewport shape.
    const k = Math.max(W / cut.w, H / cut.h);
    const ox = (W - cut.w * k) / 2;
    const oy = (H - cut.h * k) / 2;
    const T = k * sAt(cut, v.currentTime) * (cut.w + cut.h) + ox + oy;

    root.style.clipPath = halfPlane(W, H, T);

    if (v.currentTime >= cut.end) {
      end();
      return;
    }
    raf.current = requestAnimationFrame(tick);
  }, [cut, end]);

  const run = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.scrollTo(0, 0);
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    setCut(pick());
  }, []);

  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).has("intro");
    // Mounted from the root layout, because a fixed overlay cannot live
    // inside PageTransition -- that wrapper transforms itself during the
    // entrance animation, and a transformed ancestor becomes the
    // containing block for every fixed descendant. So the "landing page
    // only" rule is enforced here rather than by where it is rendered.
    if (window.location.pathname !== "/") return;
    if (forced || !hasPlayed) {
      hasPlayed = true;
      run();
    }
    const onReplay = () => run();
    window.addEventListener(REPLAY_EVENT, onReplay);
    return () => {
      window.removeEventListener(REPLAY_EVENT, onReplay);
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      if (bail.current !== null) window.clearTimeout(bail.current);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Drive the clip from the video's own clock, and keep a wall-clock
  // failsafe: if the file stalls or never decodes, the visitor must not
  // be left under a blue sheet with the page locked behind it.
  useEffect(() => {
    if (!cut) return;
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    const started = v.play();
    // Autoplay is muted + playsInline so it is allowed, but a refusal
    // must fail open, not trap the page.
    if (started && typeof started.catch === "function") started.catch(end);
    raf.current = requestAnimationFrame(tick);
    bail.current = window.setTimeout(end, FAILSAFE_MS);
    const skip = () => end();
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      if (bail.current !== null) window.clearTimeout(bail.current);
    };
  }, [cut, tick, end]);

  if (!cut) return null;

  return (
    <div
      ref={rootRef}
      onClick={end}
      aria-hidden="true"
      data-intro-peel=""
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        // Painted before the first frame decodes, so the intro opens on
        // the sheet rather than flashing the page it is meant to cover.
        background: SHEET_COLOR,
        overflow: "hidden",
        cursor: "pointer",
      }}
    >
      <video
        ref={videoRef}
        src={cut.src}
        muted
        playsInline
        preload="auto"
        onEnded={end}
        onError={end}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </div>
  );
}
