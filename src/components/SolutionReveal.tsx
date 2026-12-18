"use client";

import { useEffect, useRef, useState } from "react";
import CaseStudyVideo from "./CaseStudyVideo";

/**
 * THE SOLUTION REVEAL -- the scroll-pinned sequence between The Problem
 * and Research.
 *
 * A tall track holds a sticky stage. Every step is stacked in the same
 * grid cell of that stage, and scroll position decides which one is
 * visible: "The Solution?" fades up onto white, the style-quiz mockup
 * rises in with its copy and back out, the moodboard does the same,
 * and "How did I shape the solution?" lands last and holds until the
 * pin releases into the rest of the page.
 *
 * THREE THINGS WORTH KNOWING BEFORE EDITING:
 *
 * 1. NO REACT STATE PER SCROLL FRAME. Opacity and transform are written
 *    straight onto the nodes through refs inside a rAF. Driving this
 *    from state would re-render four steps and two <video>s on every
 *    scroll event, and the pin would stutter on exactly the machines
 *    least able to hide it. The one piece of state is which step is
 *    active, which changes four times in the whole sequence.
 *
 * 2. IT STARTS IN "flow" AND ONLY THEN PINS. Server-rendered, and with
 *    JavaScript off, the steps are an ordinary stack of readable
 *    blocks. Pinning is switched on after mount. Were it the other way
 *    round, no-JS readers would get four steps piled in one cell with
 *    inline opacity on none of them.
 *
 * 3. REDUCED MOTION KEEPS "flow". Someone who has asked the system for
 *    less movement should not be handed a 420vh scroll-jack. They get
 *    the same content, stacked, which is why the fallback has to carry
 *    the whole argument rather than being a degraded teaser.
 */

export type SolutionStep =
  | { id: string; headline: string; cue?: boolean; clovers?: boolean }
  | { id: string; src: string; label: string; title: string; copy: React.ReactNode; ratio?: string; clovers?: undefined };

const isMock = (s: SolutionStep): s is Extract<SolutionStep, { src: string }> => "src" in s;

/** Fade in over the first quarter of a step, hold, fade out over the last. */
const IN = 0.25;
const OUT = 0.75;

/**
 * STEPS DO NOT GET EQUAL TRACK. A mockup step has to land, be read and
 * leave; a one-line interstitial only has to land. Splitting the track
 * evenly spent the same scroll on both, which made the mockups feel
 * rushed and the headings feel padded.
 */
const W_MOCK = 1.35;
const W_TITLE = 0.8;

/** 0 before `a`, 1 after `b`, linear between. */
const ramp = (x: number, a: number, b: number) =>
  Math.min(1, Math.max(0, (x - a) / (b - a)));

/**
 * THE STAGGER INSIDE A MOCKUP STEP, in step-local progress. The mockup
 * arrives first and is alone on screen for a beat, then the heading,
 * then the body -- so the eye lands on the screen being described
 * before the description of it exists. They overlap rather than queue:
 * fully sequential reads as three separate events, not one entrance.
 */
const MEDIA_IN: [number, number] = [0, 0.18];
const TITLE_IN: [number, number] = [0.16, 0.34];
const COPY_IN: [number, number] = [0.3, 0.5];

export default function SolutionReveal({
  steps,
  variant = "phone",
  stacked = false,
  decor = false,
}: {
  steps: SolutionStep[];
  /**
   * "phone" (default) is Threadit's tall mockups on white. "desktop" is
   * for landscape screen recordings -- di.circle's -- which need a wide
   * media column, a 12px corner and a soft shadow instead of a phone's
   * rounded silhouette, and sit on a white card per the board.
   */
  variant?: "phone" | "desktop";
  /**
   * Put the copy UNDER the mockup, centred, instead of beside it.
   *
   * The two-column step is built for a tall phone, which leaves a
   * column of free space next to it for the words. A landscape desktop
   * recording wants the full width of the stage, so beside it the copy
   * squeezes the recording into a little over half the room it needs.
   */
  stacked?: boolean;
  /**
   * Draw di.circle's clover motifs behind the stage, the way they sit
   * behind the hero frame and in the How-might-we clip. The pinned
   * stage is otherwise four screens of white, and these tie it to the
   * rest of the page.
   */
  decor?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [pinned, setPinned] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A pinned stage needs somewhere to pin. Below this the stage is
    // shorter than its own contents and the step would be cropped
    // rather than revealed.
    const roomy = window.innerHeight >= 520;
    setPinned(motionOk && roomy);
  }, []);

  useEffect(() => {
    if (!pinned) return;
    const root = rootRef.current;
    if (!root) return;

    let raf = 0;
    const n = steps.length;

    // Where each step starts and ends along the track, as fractions of
    // it. Computed once per mount rather than per frame.
    const weights = steps.map((s) => (isMock(s) ? W_MOCK : W_TITLE));
    const total = weights.reduce((a, b) => a + b, 0);
    const bounds: { start: number; span: number }[] = [];
    let acc = 0;
    for (const w of weights) {
      bounds.push({ start: acc / total, span: w / total });
      acc += w;
    }

    const paint = () => {
      raf = 0;
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight;
      const travel = root.offsetHeight - vh;
      const p = travel <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / travel));

      // THE APPROACH. Before the track's top reaches the top of the
      // viewport there is no progress to read -- p is pinned at 0 --
      // yet a whole screen of empty stage has already scrolled into
      // view. Left to p alone the reader gets a blank white screen for
      // a full viewport before anything fades in, which reads as a
      // broken page rather than a beat of silence. So the first step
      // fades on the stage's approach instead, and is already there
      // when the pin engages.
      const approach = Math.min(1, Math.max(0, (vh - rect.top) / vh));

      let nearest = 0;
      let nearestDist = Infinity;

      for (let i = 0; i < n; i++) {
        const el = stepRefs.current[i];
        if (!el) continue;
        const { start, span } = bounds[i];
        const local = (p - start) / span;
        const last = i === n - 1;
        const mock = isMock(steps[i]);
        const inside = local >= 0 && local <= 1;

        // The step's own envelope. For a mockup step this is only the
        // exit: its entrance is staggered across the children below, so
        // the wrapper has to be fully opaque while they arrive or every
        // child's fade would be multiplied by the wrapper's.
        let o = 0;
        if (inside) {
          if (mock) o = local > OUT && !last ? (1 - local) / (1 - OUT) : 1;
          // Only the first step, and only while it is still entering:
          // after that it holds and fades out on the normal schedule.
          else if (local < IN) o = i === 0 ? Math.max(local / IN, approach) : local / IN;
          // The last step holds instead of fading: it has to still be
          // there when the pin releases, or the heading blinks out a
          // moment before Research scrolls up to replace it.
          else if (local > OUT && !last) o = (1 - local) / (1 - OUT);
          else o = 1;
        } else if (last && local > 1) {
          o = 1;
        }

        el.style.opacity = String(o);
        el.style.visibility = o < 0.01 ? "hidden" : "visible";

        if (mock) {
          // Each child rides its own ramp in, and the step's envelope
          // out, so they enter one after another and leave together.
          const mediaO = inside || local > 1 ? ramp(local, ...MEDIA_IN) : 0;
          const titleO = inside || local > 1 ? ramp(local, ...TITLE_IN) : 0;
          const copyO = inside || local > 1 ? ramp(local, ...COPY_IN) : 0;
          // Entering, each child rises by (1 - its own progress);
          // leaving, all three rise together by (1 - the envelope).
          // The media travels furthest, so it separates from the words
          // beside it instead of sliding as one flat card.
          el.style.setProperty("--sol-media-o", String(mediaO));
          el.style.setProperty("--sol-h-o", String(titleO));
          el.style.setProperty("--sol-p-o", String(copyO));
          el.style.setProperty("--sol-media-y", `${(1 - mediaO) * 64 - (1 - o) * 64}px`);
          el.style.setProperty("--sol-h-y", `${(1 - titleO) * 24 - (1 - o) * 24}px`);
          el.style.setProperty("--sol-p-y", `${(1 - copyO) * 24 - (1 - o) * 24}px`);
          el.style.setProperty("--sol-scale", String(0.94 + 0.06 * Math.min(mediaO, o)));
        }

        const d = Math.abs(local - 0.5);
        if (inside && d < nearestDist) { nearestDist = d; nearest = i; }
      }
      setActive((cur) => (cur === nearest ? cur : nearest));
    };

    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pinned, steps.length]);

  return (
    <div
      ref={rootRef}
      className={`sol${variant === "desktop" ? " sol--desktop" : ""}${stacked ? " sol--stacked" : ""}`}
      data-mode={pinned ? "pinned" : "flow"}
    >
      <div className="sol-stage">
        {steps.map((s, i) => (
          <div
            key={s.id}
            ref={(el) => { stepRefs.current[i] = el; }}
            className={isMock(s) ? "sol-step sol-step--mock" : "sol-step sol-step--title"}
          >
            {decor && s.clovers && <Clovers spinning={!pinned || active === i} />}
            {isMock(s) ? (
              <>
                <div className="sol-media">
                  <CaseStudyVideo
                    src={s.src}
                    label={s.label}
                    // Both clips stay mounted so neither has to reload
                    // when you scroll back up; the inactive one is held
                    // still rather than left running behind the fade.
                    paused={pinned && active !== i}
                    // The clip's own shape ("w / h"). The CSS sizes the
                    // box from it, so a height cap shrinks the whole box
                    // instead of leaving white bars beside the video.
                    style={s.ratio ? ({ "--ar": s.ratio } as React.CSSProperties) : undefined}
                  />
                </div>
                <div className="sol-copy">
                  <h3 className="sol-h">{s.title}</h3>
                  <p className="sol-p">{s.copy}</p>
                </div>
              </>
            ) : (
              <>
                <p className="sol-headline">{s.headline}</p>
                {/* The cue belongs on the first step only. At this
                    point the page has just cleared to white and the
                    only thing that advances it is scrolling, so it has
                    to say so; by the second step the sequence is
                    self-evidently scroll-driven and a repeated prompt
                    would just be noise. */}
                {s.cue ? (
                  <span className="sol-cue" aria-hidden="true">
                    (Scroll to view)
                  </span>
                ) : null}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * di.circle's clovers, flanking a title step.
 *
 * They belong to the STEP, not the stage, so they fade in and out with
 * the words they frame -- scroll on to the first recording and they go
 * with the title rather than hanging around behind the work. The slow
 * turn is the How-might-we clip's, and it only runs while this step is
 * the active one.
 */
function Clovers({ spinning }: { spinning: boolean }) {
  const state = spinning ? "running" : "paused";
  return (
    <div className="sol-decor" aria-hidden="true">
      <img className="sol-decor-a" src="/assets/dicircle/clover-cool.webp" alt="" style={{ animationPlayState: state }} />
      <img className="sol-decor-b" src="/assets/dicircle/clover-warm.webp" alt="" style={{ animationPlayState: state }} />
    </div>
  );
}
