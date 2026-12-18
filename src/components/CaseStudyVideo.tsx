"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A screen recording in a case study.
 *
 * Two things a bare autoplaying <video> gets wrong, both of which read as a
 * broken embed rather than a slow one:
 *
 * 1. With no `preload`, the element paints nothing until enough of the file
 *    has arrived. The desktop Triceratops recording is 9.2MB, so on a slow
 *    connection that is several seconds of an empty rectangle sitting inside
 *    a bordered white frame. `preload="metadata"` gets the first frame up
 *    almost immediately, which is what a poster image would have done.
 *
 * 2. Autoplay is not guaranteed. iOS Low Power Mode, Safari's per-site
 *    auto-play setting and most data-saver modes all refuse it, and with no
 *    controls there is then no way to start the video at all -- it just sits
 *    there dead. So we attempt play() ourselves and, if the promise rejects,
 *    reveal native controls so it is always playable.
 */
/**
 * 3. (added with the Threadit rebuild) THE FILE IS NOT FETCHED UNTIL THE
 *    VIDEO IS NEARLY ON SCREEN. `src` is held off the element and only
 *    attached once an IntersectionObserver says we are close. Before
 *    this, every recording on a page began downloading at mount: the
 *    Threadit case study carries eight, about 50MB, and all of them
 *    started at once on a page where you can see at most one. 600px of
 *    rootMargin is roughly two-thirds of a laptop viewport, enough for
 *    the first frame to be up by the time it is scrolled to.
 */
/**
 * Does this browser decode WebM's alpha channel?
 *
 * Safari plays VP9 WebM but throws the alpha away, so a transparent
 * clip arrives with a hard black background -- and `canPlayType` says
 * "maybe" either way, so the container and codec tell us nothing. The
 * only honest test is to decode a frame and look at it. Run once per
 * page, shared by every caller through this promise.
 */
let alphaProbe: Promise<boolean> | null = null;
function supportsWebmAlpha(src: string): Promise<boolean> {
  if (alphaProbe) return alphaProbe;
  alphaProbe = new Promise<boolean>((resolve) => {
    if (typeof document === "undefined") return resolve(false);
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    // Give up rather than hang: a wrong "no" costs a black-free
    // fallback, a hang costs the video entirely.
    const bail = setTimeout(() => resolve(false), 4000);
    const done = (answer: boolean) => { clearTimeout(bail); v.removeAttribute("src"); resolve(answer); };
    v.onerror = () => done(false);
    v.onloadeddata = () => {
      try {
        const c = document.createElement("canvas");
        c.width = 8; c.height = 8;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) return done(false);
        // A corner of these clips is empty by construction. If alpha
        // survived the decode it reads transparent; if Safari dropped
        // it, it reads opaque black.
        ctx.clearRect(0, 0, 8, 8);
        ctx.drawImage(v, 0, 0, 8, 8);
        done(ctx.getImageData(0, 0, 1, 1).data[3] < 128);
      } catch {
        done(false); // tainted canvas, no readback -- assume no alpha
      }
    };
    v.src = src;
  });
  return alphaProbe;
}

export default function CaseStudyVideo({
  src,
  label,
  className,
  style,
  altSrc,
  playOnce,
  holdAt,
  paused,
}: {
  src: string;
  label: string;
  className?: string;
  style?: React.CSSProperties;
  /** Shown instead of `src` where WebM alpha is not decoded (Safari). */
  altSrc?: string;
  /**
   * Run through once, and not until the whole clip is on screen.
   *
   * For a one-shot animation that plays its point and stops -- the
   * Overview card writes its headline in beside the pile of clothes.
   * Looping it turns a statement into a twitch in the corner of the
   * eye, and starting it 600px early means it has finished before
   * anyone has scrolled far enough to see it.
   */
  playOnce?: boolean;
  /**
   * Hold it still from outside. The solution reveal keeps both of its
   * clips mounted and pauses whichever step is not on screen, so two
   * recordings are never running at once behind a cross-fade.
   */
  paused?: boolean;
  /**
   * Stop a `playOnce` clip at this timestamp instead of at its end, and
   * hold that frame.
   *
   * Some of these recordings clear themselves down before the last
   * frame -- di.circle's problem clip assembles its pile of unanswered
   * notes over two and a half seconds, holds it until 7.25s, then
   * takes it all away again. Played to the end it therefore settles on
   * an almost empty frame, which looks like the animation fading out
   * rather than landing. Naming the last good second keeps the picture
   * the clip was made to leave behind.
   */
  holdAt?: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [needsControls, setNeedsControls] = useState(false);
  const [near, setNear] = useState(false);
  const [shown, setShown] = useState(false);
  const [inView, setInView] = useState(false);
  const [resolved, setResolved] = useState(altSrc ? "" : src);
  /** A playOnce clip that has reached its end and must not restart. */
  const spent = useRef(false);

  useEffect(() => {
    if (!altSrc) { setResolved(src); return; }
    let live = true;
    supportsWebmAlpha(src).then((ok) => { if (live) setResolved(ok ? src : altSrc); });
    return () => { live = false; };
  }, [src, altSrc]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // No observer (old browser, jsdom): load it rather than never show it.
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        // Latch on. Un-setting `src` when it scrolls away would throw
        // away a file already paid for and restart it from frame one on
        // the way back.
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // A SECOND, STRICTER GATE, only for playOnce. The loading gate above
  // deliberately fires early so the file is ready; this one waits until
  // the clip is wholly on screen, so the one run anybody gets is one
  // they are actually looking at. Separate observers because the two
  // want opposite things: load early, play late.
  useEffect(() => {
    if (!playOnce) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(
      ([e]) => { if (e.intersectionRatio >= 0.98) { setShown(true); io.disconnect(); } },
      // 0.98, not 1: a fractional layout height can leave a sub-pixel
      // sliver outside the viewport forever, and a clip that never
      // plays is a worse failure than one that starts a pixel early.
      { threshold: [0.98, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [playOnce]);

  /* A THIRD GATE: NOTHING RUNS OFF SCREEN.
     The loading gate above fires 600px early so the file is ready, and
     it latches -- which meant that once a clip had been passed it kept
     looping for the rest of the visit, several at a time, none of them
     visible. This one tracks presence rather than latching: it is the
     only one that un-sets. Zero threshold, so a clip is "in view" the
     moment any part of it is, and holds its frame the moment it is
     not. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !near || !resolved) return;
    if (playOnce && !shown) return;
    // Out of view, held still, or a one-shot that has already run: all
    // three mean "do not be playing". `spent` is what stops a playOnce
    // clip rewinding and running again every time it is scrolled back
    // past -- play() on an ended element restarts it from frame one.
    if (paused || !inView || (playOnce && spent.current)) { el.pause(); return; }
    // play() on a playing element resolves harmlessly.
    //
    // THE REJECTION IS NOT NECESSARILY PERMANENT, and treating it as
    // permanent is what put a controls bar across a clip that was
    // perfectly able to play. A hidden or backgrounded tab refuses
    // playback, and with autoPlay gone this programmatic call is the
    // only one made -- so a page that first rendered while its pane
    // was hidden latched `needsControls` and wore a player bar for the
    // rest of the visit. Success clears it, and the visibility handler
    // below asks again, so controls appear only where playback really
    // cannot start.
    const p = el.play();
    if (p && typeof p.then === "function") {
      p.then(() => setNeedsControls(false)).catch(() => setNeedsControls(true));
    }
  }, [near, resolved, playOnce, shown, paused, inView]);

  /* Ask again when the tab (or the preview pane) comes back. */
  useEffect(() => {
    const retry = () => {
      const el = ref.current;
      if (!el || document.hidden || !inView || paused) return;
      if (playOnce && (spent.current || !shown)) return;
      const p = el.play();
      if (p && typeof p.then === "function") {
        p.then(() => setNeedsControls(false)).catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", retry);
    return () => document.removeEventListener("visibilitychange", retry);
  }, [inView, paused, playOnce, shown]);

  const live = near && resolved ? resolved : undefined;

  return (
    <video
      ref={ref}
      src={live}
      /* NO autoPlay AT ALL, for any clip. It fires the moment the src
         is attached, and the src is attached 600px before the clip is
         on screen -- so autoPlay started every recording offstage, and
         for playOnce it spent the single run before the visibility
         gate got a say. The effect above is the only thing that starts
         playback now, which is what keeps it to clips in view. */
      onEnded={() => { if (playOnce) spent.current = true; }}
      /* Snap BACK to holdAt rather than just pausing at whatever time
         this fired on: timeupdate only fires about four times a second,
         so by the time it reports 7.0s the clip may be at 7.25 and
         already clearing itself. Rewinding to the named frame makes the
         resting picture exact however late the event arrives. */
      onTimeUpdate={(e) => {
        if (!playOnce || holdAt === undefined) return;
        const el = e.currentTarget;
        if (el.currentTime >= holdAt) {
          el.pause();
          el.currentTime = holdAt;
          spent.current = true;
        }
      }}
      loop={!playOnce}
      muted
      playsInline
      preload={live ? "metadata" : "none"}
      controls={needsControls}
      aria-label={label}
      className={className}
      style={style}
    />
  );
}
