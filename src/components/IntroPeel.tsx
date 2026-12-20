"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Full-screen intro: a coloured sheet is peeled off the landing page from
// the top-left corner, playing the exported cut that fits the viewport --
// the desktop cut in landscape, the mobile cut in portrait -- in one of
// four colourways picked at random per page load.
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
// The filenames carry -v2 deliberately. The tables below are measured off
// one exact set of encodes, so a browser serving a cached older file at
// the same URL would drive the clip with the wrong numbers and the fold
// edge would visibly drift away from it. Versioning the path makes that
// pairing impossible; bump it again with any re-export.

/** The peel itself: identical across colourways, different per orientation. */
type Shape = {
  w: number;
  h: number;
  /** Fold edge over time: seconds -> S as a fraction of the frame's own
   *  corner-to-corner extent (w + h). */
  peel: [number, number][];
  /** When the sheet has fully left; the files hold white past this. */
  end: number;
};

type Cut = Shape & { src: string; sheet: string };

// Measured off every file: for each frame, each scanline that still has an
// exposed run is scanned for its first SATURATED pixel, giving S = x + y.
// Saturation rather than blueness is what makes one probe work across all
// four colourways -- the page under the fold is white and the shadow
// running into the crease is neutral grey, so the flap's tint is the first
// saturated thing along a scanline whatever its hue. Readings agree to
// within a few px across every scanline at every frame, which is what pins
// the fold edge to the anti-diagonal and lets one number drive the peel.
//
// The four colours are the same animation recoloured, not four animations:
// across shared timestamps they diverge by at most 0.0015 of the extent,
// inside the per-frame measurement spread, while desktop and mobile
// diverge by 0.0855 -- 57x more. So timing is keyed on orientation only,
// and each table is the mean of all four colours at that timestamp, which
// cancels per-file noise rather than trusting whichever file we picked.
//
// Sampled on frame boundaries: the files are 25fps, so intermediate
// samples only re-read the same frame and would turn the interpolation
// into a staircase.
//
// The desktop cut is 2880x1800 -- a 16:10 retina frame, so it is sharp on
// the displays most of these visits come from, and it matches a 1440x900
// window exactly with no cropping at all.
const DESKTOP: Shape = {
  w: 2880,
  h: 1800,
  end: 3.44,
  peel: [
    [2.56, 0],
    [2.6, 0.0094], [2.64, 0.0174], [2.68, 0.0285], [2.72, 0.043], [2.76, 0.0616],
    [2.8, 0.1129], [2.84, 0.1469], [2.88, 0.1875], [2.92, 0.2349], [2.96, 0.289],
    [3.0, 0.4145], [3.04, 0.4816], [3.08, 0.5482], [3.12, 0.6121], [3.16, 0.6717],
    [3.2, 0.7759], [3.24, 0.8206], [3.28, 0.8609], [3.32, 0.8969], [3.36, 0.9292],
    [3.4, 0.9839],
    // 3.40 is the last frame with any sheet left; the next one is wholly
    // white, so the clip finishes the job across that frame rather than
    // cutting at 0.984 and popping the last corner away.
    [3.44, 1],
  ],
};

// Same choreography, reframed for portrait -- and measurably NOT the same
// curve: it crosses the frame noticeably slower and finishes at 3.64s
// against desktop's 3.44s, so it carries its own table rather than
// borrowing the desktop one. (At 3.2s it is 0.709 across where desktop is
// already 0.776.)
const MOBILE: Shape = {
  w: 780,
  h: 1688,
  end: 3.64,
  peel: [
    [2.56, 0],
    [2.6, 0.0084], [2.64, 0.0159], [2.68, 0.0259], [2.72, 0.0392], [2.76, 0.056],
    [2.8, 0.103], [2.84, 0.1339], [2.88, 0.1709], [2.92, 0.2141], [2.96, 0.2639],
    [3.0, 0.3782], [3.04, 0.4394], [3.08, 0.5004], [3.12, 0.5586], [3.16, 0.6133],
    [3.2, 0.7085], [3.24, 0.7493], [3.28, 0.7859], [3.32, 0.8187], [3.36, 0.8481],
    [3.4, 0.8981], [3.44, 0.9193], [3.48, 0.9382], [3.52, 0.9552], [3.56, 0.9702],
    [3.6, 0.9955],
    [3.64, 1],
  ],
};

// One per exported colourway. `sheet` paints before the first frame
// decodes, so the intro opens on the sheet rather than flashing the page
// it is meant to cover -- which means it has to match the file exactly,
// not approximately.
//
// These are sampled at t=1.0, NOT at t=0. Frame 0 of every cut is a
// visibly different colour from the whole rest of the file (blue opens
// on #81b5eb and then sits on #86b6e8 for the remaining 4.6s), and the
// first pass took the constant from that one odd frame. The cost was a
// full-screen pulse: wherever the flat fill showed instead of a decoded
// frame, the entire sheet jumped 5/255 and back at the file's 25fps,
// which across the whole viewport is very easy to see.
const COLORS = [
  { name: "blue", sheet: "#86b6e8" },
  { name: "green", sheet: "#8ab969" },
  { name: "orange", sheet: "#f2a738" },
  { name: "yellow", sheet: "#eec94f" },
] as const;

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
//
// What the inline script in layout.tsx leaves behind for us.
type Armed = { name: string; sheet: string; portrait: boolean };

// The colourway is drawn fresh on every load -- but by the boot script,
// not here, and this reads its choice. Picking again would mean the
// pre-paint cover and the video could land on two different colours and
// the handoff would flash. The fallback only covers the forced `?intro`
// case on a path the script deliberately skips.
function pick(): Cut {
  const armed = (window as unknown as { __introCut?: Armed }).__introCut;
  const portrait =
    armed?.portrait ?? (window.innerWidth < window.innerHeight || window.innerWidth < 700);
  const shape = portrait ? MOBILE : DESKTOP;
  const fallback = COLORS[Math.floor(Math.random() * COLORS.length)];
  const name = armed?.name ?? fallback.name;
  const sheet = armed?.sheet ?? fallback.sheet;
  return {
    ...shape,
    sheet,
    src: `/assets/intro/intro-${name}-${portrait ? "mobile" : "desktop"}-v2.mp4`,
  };
}

/** Drop the pre-paint cover. Safe to call repeatedly. */
const disarm = () => document.documentElement.classList.remove("intro-arming");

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
// (Sutherland-Hodgman against a single edge). Returned as points rather
// than a polygon() string because the clip is applied on a canvas now --
// see the note on the render path below.
function halfPlane(W: number, H: number, T: number): [number, number][] {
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
  return out;
}

export default function IntroPeel() {
  const [cut, setCut] = useState<Cut | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const raf = useRef<number | null>(null);
  const bail = useRef<number | null>(null);
  /** Video time of the frame currently on the canvas. */
  const drawn = useRef<number>(-1);
  /** True once a real decoded frame has reached the canvas. */
  const painted = useRef(false);

  const end = useCallback(() => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    if (bail.current !== null) window.clearTimeout(bail.current);
    bail.current = null;
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    disarm();
    setCut(null);
  }, []);

  // WHY THIS DRAWS INSTEAD OF CLIPPING THE <video> ELEMENT.
  //
  // The obvious build is a <video> with a clip-path that moves. It is
  // wrong, and the failure is visible: a white flash over the page
  // partway through the peel.
  //
  // Video frames are composited independently of main-thread style
  // updates. While the page hydrates, the compositor keeps presenting
  // new frames, but clip-path can only be rewritten by the main thread,
  // so the clip falls behind the frame. Measured on the live site, the
  // clip sat at S=0.102 while the video had reached S=0.34 -- and the
  // video's already-peeled region is WHITE, so a white wedge a quarter
  // of the diagonal wide painted over the homepage and then snapped away
  // when the clip caught up. Median lag through the peel was 186ms, with
  // a worst case of 698ms.
  //
  // Drawing the frame and applying the clip in the SAME task makes the
  // two inseparable: they are now one operation, so they cannot disagree
  // whatever the main thread is doing. A stall now costs a dropped frame
  // -- the peel pauses and resumes -- instead of showing pixels from two
  // different moments at once. The <video> is kept only as the decoder
  // and is never itself displayed.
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
    const t = v.currentTime;
    const T = k * sAt(cut, t) * (cut.w + cut.h) + ox + oy;

    const c = canvasRef.current;
    if (c) {
      // Cap the backing store at 2x. The desktop cut is already a 2x
      // frame, so this is a 1:1 blit on the displays it was made for,
      // and nothing is gained by going higher.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(W * dpr);
      const ph = Math.round(H * dpr);
      if (c.width !== pw || c.height !== ph) {
        c.width = pw;
        c.height = ph;
        drawn.current = -1; // backing store is cleared by the resize
      }
      // Never go back to the flat fill once a real frame has been drawn.
      // The fill exists only to cover the gap before the decoder hands
      // over its first frame; if a later tick finds the video
      // momentarily unready and redraws anyway, the canvas drops from
      // the footage to a flat colour and back, which is a full-screen
      // flicker. Holding the last good frame instead costs nothing --
      // the next tick repaints it.
      const ready = v.readyState >= 2;
      if (!ready && painted.current) {
        raf.current = requestAnimationFrame(tick);
        return;
      }
      // Only the video's own clock can change what should be on screen,
      // so redrawing when it has not moved is pure waste -- this takes
      // the draw rate down from the display's to the file's 25fps.
      if (drawn.current !== t) {
        drawn.current = t;
        const ctx = c.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, W, H);
          const poly = halfPlane(W, H, T);
          if (poly.length >= 3) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(poly[0][0], poly[0][1]);
            for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
            ctx.closePath();
            ctx.clip();
            // The sheet colour underneath the frame, so the very first
            // draw is already opaque even though the decoder may not
            // have handed us a frame yet. This is what the overlay used
            // to get from a CSS background, which cannot be used now
            // that the element must be transparent where the page shows.
            ctx.fillStyle = cut.sheet;
            ctx.fillRect(0, 0, W, H);
            if (ready) {
              ctx.drawImage(v, ox, oy, cut.w * k, cut.h * k);
              painted.current = true;
            }
            ctx.restore();
          }
        }
      }
    }

    if (t >= cut.end) {
      end();
      return;
    }
    raf.current = requestAnimationFrame(tick);
  }, [cut, end]);

  const run = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      disarm();
      return;
    }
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
    //
    // The one shot is claimed on the first mount after a real page load
    // WHATEVER page that load landed on, and only then is the path
    // checked. Claiming it only on "/" would leave the shot unspent for
    // anyone who arrived on a case study from a shared link, and fire the
    // intro at them later when they clicked Home -- mid-session, over a
    // page they were already reading. The intro belongs to arriving, so
    // arriving anywhere has to use it up.
    const firstLoad = !hasPlayed;
    hasPlayed = true;
    if (forced || (firstLoad && window.location.pathname === "/")) run();
    // Nothing is going to run, so whatever the boot script armed has to
    // come down now rather than waiting out its dead-man's switch.
    else disarm();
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

    // Paint the first frame synchronously, THEN hand off from the boot
    // script's cover. The canvas starts empty and is what covers the page
    // now, so dropping the cover before anything has been drawn would
    // expose the page for exactly the frame this is all meant to prevent.
    tick();

    // Effects run after React has committed the DOM but before the
    // browser paints, so the overlay appearing and the cover going away
    // land in the same paint and there is no frame showing neither.
    // Waiting for rAF looked equivalent and was not: measured on a real
    // load the first frame was starved by hydration and did not arrive
    // for ~850ms. That was still ahead of the peel, but only by luck --
    // the cover is a plain fixed element and is NOT clipped, so had it
    // outlived the peel's start it would have sat over the reveal and
    // hidden the whole effect.
    disarm();
    bail.current = window.setTimeout(end, FAILSAFE_MS);

    // Escape skips. Scroll and click deliberately do NOT.
    //
    // They used to, and it made the intro feel broken: a trackpad's
    // inertial scroll and a stray click both land in the first second
    // without the visitor meaning anything by them, and the animation
    // would vanish mid-peel. An intro that disappears when you touch
    // the page reads as a glitch, not as a skip affordance. It is ~3.6s,
    // it never repeats within a visit, and prefers-reduced-motion skips
    // it outright -- so a deliberate key is the only exit it needs.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") end();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      if (bail.current !== null) window.clearTimeout(bail.current);
    };
  }, [cut, tick, end]);

  if (!cut) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-intro-peel=""
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        // No background here. The canvas paints the sheet inside the clip
        // and nothing outside it, and a background on this element would
        // sit under the whole viewport and hide the reveal.
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {/* The decoder, never shown. It has to stay in the layout and be
          genuinely rendered -- display:none lets a browser stop feeding
          frames, and a frameless video is nothing to draw -- so it is
          parked at zero opacity behind the canvas instead. */}
      <video
        ref={videoRef}
        src={cut.src}
        muted
        playsInline
        preload="auto"
        onEnded={end}
        onError={end}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0,
        }}
      />
      <canvas
        ref={canvasRef}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      />
    </div>
  );
}
