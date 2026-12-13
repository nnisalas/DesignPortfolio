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
  | { id: string; headline: string; cue?: boolean }
  | { id: string; src: string; label: string; title: string; copy: React.ReactNode };

const isMock = (s: SolutionStep): s is Extract<SolutionStep, { src: string }> => "src" in s;

/** Fade in over the first quarter of a step, hold, fade out over the last. */
const IN = 0.25;
const OUT = 0.75;

export default function SolutionReveal({ steps }: { steps: SolutionStep[] }) {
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
        const local = p * n - i;
        const last = i === n - 1;

        let o = 0;
        if (local >= 0 && local <= 1) {
          // Only the first step, and only while it is still entering:
          // after that it holds and fades out on the normal schedule.
          if (local < IN) o = i === 0 ? Math.max(local / IN, approach) : local / IN;
          // The last step holds instead of fading: it has to still be
          // there when the pin releases, or the heading blinks out a
          // moment before Research scrolls up to replace it.
          else if (local > OUT && !last) o = (1 - local) / (1 - OUT);
          else o = 1;
        } else if (last && local > 1) {
          o = 1;
        }

        // Parallax: the media travels further than the words beside it,
        // so the two separate as they move instead of sliding as one
        // flat card.
        const shift = (1 - o) * (local < IN ? 1 : -1);
        el.style.opacity = String(o);
        el.style.visibility = o < 0.01 ? "hidden" : "visible";
        el.style.setProperty("--sol-media-y", `${shift * 72}px`);
        el.style.setProperty("--sol-copy-y", `${shift * 30}px`);
        el.style.setProperty("--sol-scale", String(0.94 + 0.06 * Math.min(1, o)));

        const d = Math.abs(local - 0.5);
        if (local >= 0 && local <= 1 && d < nearestDist) { nearestDist = d; nearest = i; }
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
    <div ref={rootRef} className="sol" data-mode={pinned ? "pinned" : "flow"}>
      <div className="sol-stage">
        {steps.map((s, i) => (
          <div
            key={s.id}
            ref={(el) => { stepRefs.current[i] = el; }}
            className={isMock(s) ? "sol-step sol-step--mock" : "sol-step sol-step--title"}
          >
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
