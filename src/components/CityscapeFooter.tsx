"use client";

import { useEffect, useRef, useState } from "react";
import HopLink from "./HopLink";
import RevealText from "./RevealText";

const RESUME_URL = "/resume.pdf";
// Bumped by hand whenever a change goes out -- not auto-computed, since a
// build-time Date() in a client component would drift/mismatch on hydration
// once a visitor loads the page after the actual deploy.
const LAST_UPDATED = "November 29, 2026";

/* THE DAY/NIGHT COLOURS LIVE IN GLOBALS.CSS, not here, and they are keyed
   off the [data-night] attribute this component sets. They used to be two
   objects in this file spread onto the section as inline custom
   properties -- which worked only while both layouts wanted the same
   answer. They don't:

     desktop  the city is a column beside the words, so only that column
              flips. A dark sky behind the contact details turned the
              page end into a second theme.
     stacked  the city is a full-width band beneath the words and there
              is no column to contain anything to, so the whole footer
              flips, as it always did.

   An inline style wins over a media query, so the choice cannot be made
   in here at all. See "#skyline -- day/night" in globals.css. */

/* Widths are a share of the SKY they sit in, not of the viewport. They
   used to be vw-based, from when the sky was a full-bleed band; in a
   column 43% as wide, 17vw came out at roughly 40% of the frame and the
   clouds read as bigger than the skyline under them. */
/* All four live in the TOP THIRD of the column, which is the only part
   of it that is sky -- the cityscape fills the bottom ~65%, and clouds
   at 50-66% were simply parked behind the buildings, which is why only
   one of them was ever visible. The centre-bottom of the band is left
   clear because that is where the sun sits.

   Widths are a share of the sky they sit in, not of the viewport. They
   used to be vw-based, from when the sky was a full-bleed band; in a
   column 43% as wide, 17vw came out at roughly 40% of the frame. */
const CLOUDS = [
  { day: "/assets/cloud1.webp", night: "/assets/night-cloud1.webp", top: "3%", left: "57%", dayW: "21%", nightW: "22%", dur: 15, delay: 0 },
  { day: "/assets/cloud3.webp", night: "/assets/night-cloud3.webp", top: "15%", left: "1%", dayW: "18%", nightW: "18%", dur: 18, delay: 1 },
  { day: "/assets/cloud4.webp", night: "/assets/night-cloud4.webp", top: "5%", left: "25%", dayW: "14%", nightW: "14%", dur: 17, delay: 2.4 },
  { day: "/assets/cloud2.webp", night: "/assets/night-cloud2.webp", top: "19%", left: "80%", dayW: "12%", nightW: "12%", dur: 13, delay: 0.6 },
];

// Night-sky sparkles. Positions are a fixed hand-placed list rather than
// Math.random() -- random values would differ between the server render and
// hydration and trip a mismatch. They keep clear of the moon toggle (47%/40%)
// and are weighted toward the upper sky, where the city doesn't reach.
// tier 1 = dot..plus, 2 = adds the diamond body and d=2 rays, 3 = adds d=3
// rays. `d` is a negative animation-delay, so every star starts mid-cycle at
// its own phase instead of the whole sky pulsing in unison.
const STARS = [
  { left: "4%", top: "22%", tier: 3, d: "-0.4s" },
  { left: "11%", top: "58%", tier: 1, d: "-3.4s" },
  { left: "16%", top: "12%", tier: 2, d: "-1.8s" },
  { left: "22%", top: "38%", tier: 1, d: "-4.2s" },
  { left: "27%", top: "68%", tier: 2, d: "-2.4s" },
  { left: "31%", top: "16%", tier: 1, d: "-1.0s" },
  { left: "36%", top: "45%", tier: 3, d: "-3.8s" },
  { left: "41%", top: "10%", tier: 1, d: "-4.6s" },
  { left: "45%", top: "72%", tier: 2, d: "-1.4s" },
  { left: "52%", top: "14%", tier: 2, d: "-2.8s" },
  { left: "56%", top: "62%", tier: 1, d: "-0.6s" },
  { left: "61%", top: "34%", tier: 3, d: "-4.0s" },
  { left: "66%", top: "70%", tier: 1, d: "-2.2s" },
  { left: "71%", top: "20%", tier: 2, d: "-3.2s" },
  { left: "76%", top: "52%", tier: 1, d: "-1.2s" },
  { left: "81%", top: "26%", tier: 3, d: "-4.4s" },
  { left: "86%", top: "64%", tier: 2, d: "-2.0s" },
  { left: "91%", top: "36%", tier: 1, d: "-3.6s" },
  { left: "95%", top: "14%", tier: 2, d: "-0.8s" },
];

function StarField({ opacity }: { opacity: number }) {
  return (
    <div
      className="fsky"
      aria-hidden="true"
      // zIndex 0, not 1: the clouds are positioned with z-index auto, so a
      // positive z-index here would paint the stars ON TOP of them. At 0 the
      // two sit on the same level and DOM order decides -- and the stars are
      // rendered first, so the clouds pass in front.
      style={{ position: "absolute", inset: 0, opacity, transition: "opacity .6s ease", pointerEvents: "none", zIndex: 0 }}
    >
      {STARS.map((s, i) => (
        <div key={i} className="fstar" style={{ left: s.left, top: s.top, ["--d" as string]: s.d }}>
          <i className="r1" />
          {s.tier >= 2 ? <i className="r2" /> : null}
          {s.tier >= 3 ? <i className="r3" /> : null}
        </div>
      ))}
    </div>
  );
}

function CarLayer({ src, opacity }: { src: string; opacity: number }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, animation: "carRun 13s linear infinite", willChange: "transform" }}>
        <img src={src} alt="" style={{ position: "absolute", top: "45.5%", left: "8%", width: "2.6%", height: "auto", opacity, transition: "opacity .6s ease" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, animation: "carRun 13s linear infinite", animationDelay: "-2.2s", willChange: "transform" }}>
        <img src={src} alt="" style={{ position: "absolute", top: "45.5%", left: "8%", width: "2.6%", height: "auto", opacity, transition: "opacity .6s ease" }} />
      </div>
    </div>
  );
}

function TrainLayer({ src, opacity }: { src: string; opacity: number }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, animation: "trainRun 8s linear infinite", willChange: "transform" }}>
        <img src={src} alt="" style={{ position: "absolute", top: "80.8%", left: 0, width: "16%", height: "auto", opacity, transition: "opacity .6s ease" }} />
      </div>
    </div>
  );
}

export default function CityscapeFooter() {
  const [night, setNight] = useState(false);
  const [hoverSun, setHoverSun] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const cityscapeRef = useRef<HTMLDivElement>(null);

  /* The old "curtain reveal" -- a damped rise as the cityscape entered
     from the bottom of the viewport -- is gone, and deliberately: the
     footer is now fixed to the bottom of the viewport and never enters
     at all. The page slides up off it instead. The effect was a
     requestAnimationFrame loop on cityscapeRef that eased a translateY
     over the last ~240px; git history has it if the footer ever goes
     back to sitting at the end of the document.

     What the footer owes the rest of the layout instead is its own
     height. #page-wall carries that as its bottom margin -- without it
     the document ends where the wall ends and the footer can never be
     scrolled to. Measured rather than guessed, because it changes with
     the viewport (every size in here is a clamp) and with wrapping. */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const publish = () => {
      document.documentElement.style.setProperty(
        "--footer-h",
        `${Math.round(el.getBoundingClientRect().height)}px`
      );
    };
    publish();
    window.addEventListener("resize", publish);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(publish) : null;
    ro?.observe(el);
    return () => {
      window.removeEventListener("resize", publish);
      ro?.disconnect();
    };
  }, []);

  // Label style. The COLOUR is still routed through --footer-link rather
  // than a type token so the footer keeps one place to change its type
  // colours from. Size/line/weight/tracking/family come from the tokens.
  const linkStyle: React.CSSProperties = {
    fontFamily: "var(--font-family)",
    fontSize: "var(--label-size)",
    lineHeight: "var(--label-line)",
    fontWeight: "var(--weight-medium)",
    letterSpacing: "var(--label-tracking)",
    color: "var(--footer-link)",
    textDecoration: "none",
    transition: "color .25s ease",
  };
  const colHeadStyle: React.CSSProperties = {
    fontFamily: "var(--font-family)",
    fontSize: "var(--label-size)",
    lineHeight: "var(--label-line)",
    fontWeight: "var(--weight-medium)",
    letterSpacing: "var(--label-tracking)",
    color: "var(--footer-mut)",
    transition: "color .5s ease",
  };
  const footerBody: React.CSSProperties = {
    margin: "var(--space-headline-to-body) 0 0",
    fontFamily: "var(--font-family)",
    fontSize: "var(--body-size)",
    lineHeight: "var(--body-line)",
    fontWeight: "var(--weight-regular)",
    letterSpacing: "var(--body-tracking)",
    color: "var(--footer-fg)",
    transition: "color .5s ease",
  };

  return (
    <section
      ref={sectionRef}
      id="skyline"
      /* The ONLY thing this component says about colour. Everything the
         flip paints -- the footer's own background and border, the city
         column's sky, and the four --footer-* type colours -- hangs off
         this attribute in globals.css, where a media query can answer it
         differently for the two layouts. */
      data-night={night ? "1" : "0"}
    >
      {/* ---- LEFT: the cityscape, scaled into its own column ----
          The same sky, clouds, sun/moon, cars, train and water as before.
          What changed is the frame: it used to be a full-bleed band under
          the text and roughly 1400px tall, which a fixed footer can only
          ever show the bottom edge of. Now it is a column, and the city
          sits at the foot of it with the sky filling whatever is left. */}
      <div ref={cityscapeRef} className="foot-city">
        <div className="foot-sky" aria-hidden="true">
          {/* first in the band, so the clouds drift in front of the stars */}
          <StarField opacity={night ? 1 : 0} />
          {CLOUDS.map((cl, i) => (
            <img
              key={"day" + i}
              src={cl.day}
              alt=""
              style={{
                position: "absolute",
                top: cl.top,
                left: cl.left,
                width: cl.dayW,
                height: "auto",
                opacity: night ? 0 : 1,
                transition: "opacity .6s ease",
                animation: `drift ${cl.dur}s ease-in-out ${cl.delay}s infinite`,
                willChange: "transform",
              }}
            />
          ))}
          {CLOUDS.map((cl, i) => (
            <img
              key={"night" + i}
              src={cl.night}
              alt=""
              style={{
                position: "absolute",
                top: cl.top,
                left: cl.left,
                width: cl.nightW,
                height: "auto",
                opacity: night ? 1 : 0,
                transition: "opacity .6s ease",
                animation: `drift ${cl.dur}s ease-in-out ${cl.delay}s infinite`,
                willChange: "transform",
              }}
            />
          ))}
        </div>

        {/* City + water, pinned to the foot of the column. Not
            aria-hidden as a whole, because the sun/moon toggle lives
            inside it -- every image in here already carries alt="" and
            is ignored on its own. */}
        <div className="foot-stack">
          {/* The toggle is positioned against the city stack rather than
              against the column, so it cannot drift down into the
              skyline: `bottom: 100%` puts it directly above whatever
              height the city happens to be at this width. Before this it
              sat at a fixed 34% of the column and the buildings grew up
              through it on a narrow screen. */}
        <div
          role="button"
          tabIndex={0}
          title={night ? "Switch to day" : "Switch to night"}
          aria-label="Toggle day and night"
          onClick={() => setNight((n) => !n)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setNight((n) => !n);
            }
          }}
          onMouseEnter={() => setHoverSun(true)}
          onMouseLeave={() => setHoverSun(false)}
          className="foot-sun"
          /* translateX only. The old -50% on Y lifted the sun half its
             own height ABOVE where `bottom` had placed it, so it needed
             1.5x its height of clearance rather than 1x -- which is what
             pushed it through the top edge of the footer on a wide
             screen, where the sky band is at its thinnest. */
          style={{ transform: hoverSun ? "translateX(-50%) scale(1.12)" : "translateX(-50%)" }}
        >
          <img src="/assets/sun.webp" alt="" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: "100%", height: "auto", opacity: night ? 0 : 1, transition: "opacity .6s ease" }} />
          <img src="/assets/moon.webp" alt="" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: "auto", height: "134%", opacity: night ? 1 : 0, transition: "opacity .6s ease" }} />
        </div>

          <div aria-hidden="true" style={{ position: "relative", width: "100%", aspectRatio: "2880 / 1090" }}>
            <img src="/assets/city-back.webp" alt="" style={{ position: "absolute", left: 0, bottom: "6%", width: "100%", height: "auto", display: "block", opacity: night ? 0 : 1, transition: "opacity .6s ease" }} />
            <CarLayer src="/assets/car-day.webp" opacity={night ? 0 : 1} />
            <img src="/assets/city-l2.webp" alt="" style={{ position: "absolute", left: 0, bottom: "13%", width: "100%", height: "auto", display: "block", opacity: night ? 0 : 1, transition: "opacity .6s ease" }} />
            <img src="/assets/city-l3.webp" alt="" style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "auto", display: "block", opacity: night ? 0 : 1, transition: "opacity .6s ease" }} />
            <TrainLayer src="/assets/train-day.webp" opacity={night ? 0 : 1} />
            <img src="/assets/city-front.webp" alt="" style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "auto", display: "block", opacity: night ? 0 : 1, transition: "opacity .6s ease" }} />

            <img src="/assets/night-city-back.webp" alt="" style={{ position: "absolute", left: 0, bottom: "6%", width: "100%", height: "auto", display: "block", opacity: night ? 1 : 0, transition: "opacity .6s ease" }} />
            <CarLayer src="/assets/car-night.webp" opacity={night ? 1 : 0} />
            <img src="/assets/night-city-l2.webp" alt="" style={{ position: "absolute", left: 0, bottom: "13%", width: "100%", height: "auto", display: "block", opacity: night ? 1 : 0, transition: "opacity .6s ease" }} />
            <img src="/assets/night-city-l3.webp" alt="" style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "auto", display: "block", opacity: night ? 1 : 0, transition: "opacity .6s ease" }} />
            <TrainLayer src="/assets/train-night.webp" opacity={night ? 1 : 0} />
            <img src="/assets/night-city-front.webp" alt="" style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "auto", display: "block", opacity: night ? 1 : 0, transition: "opacity .6s ease" }} />
          </div>

          <div aria-hidden="true" style={{ position: "relative", width: "100%", marginTop: -1 }}>
            {/* SVG, not WebP: the raster exports were lossy-compressed pixel
                art, which smeared every hard edge into a 2-4px ramp. */}
            <img src="/assets/city-reflection.svg" alt="" style={{ display: "block", width: "100%", height: "auto", opacity: night ? 0 : 1, transition: "opacity .6s ease" }} />
            <img src="/assets/night-city-reflection.svg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "auto", opacity: night ? 1 : 0, transition: "opacity .6s ease" }} />
          </div>
        </div>
      </div>

      {/* ---- RIGHT: the words ---- */}
      <div className="foot-text">
        <div>
          <h2
            style={{
              margin: 0,
              fontFamily: "var(--font-family)",
              fontSize: "var(--display-size)",
              lineHeight: "var(--display-line)",
              fontWeight: "var(--weight-medium)",
              letterSpacing: "var(--display-tracking)",
              color: "var(--footer-fg)",
              transition: "color .5s ease",
            }}
          >
            Based in San Francisco!
          </h2>
          <p style={footerBody}>
            Thanks for visiting! Reach out to me at{" "}
            <a href="mailto:nnisalas710@gmail.com" style={{ color: "var(--footer-accent)", textDecoration: "none", fontWeight: "var(--weight-medium)", transition: "color .5s ease" }}>
              nnisalas710@gmail.com
            </a>
          </p>
          <p style={{ ...footerBody, margin: "var(--space-paragraph) 0 0" }}>
            Open to 2027 internships and early-career roles in consumer, social, and creative tools
          </p>
          <p style={{ ...footerBody, margin: "var(--space-paragraph) 0 0", fontSize: "var(--label-size)", lineHeight: "var(--label-line)", fontWeight: "var(--weight-medium)", letterSpacing: "var(--label-tracking)", color: "var(--footer-mut)" }}>
            Last Updated: {LAST_UPDATED}
          </p>
        </div>

        <div className="foot-cols">
          <div className="foot-col">
            <span style={colHeadStyle}>Page Links</span>
            <HopLink href="/" className="footer-link" style={linkStyle}>Home</HopLink>
            <HopLink href="/#work" className="footer-link" style={linkStyle}>Works</HopLink>
            <HopLink href="/about-me" className="footer-link" style={linkStyle}>About Me</HopLink>
            <HopLink href="/design-wall" className="footer-link" style={linkStyle}>Design Wall</HopLink>
            <HopLink href="/stickies" className="footer-link" style={linkStyle}>Stickies</HopLink>
            <a href={RESUME_URL} target="_blank" rel="noopener" className="hoplink footer-link" style={linkStyle}>
              {"Resume".split("").map((c, i) => (
                <span key={i} className="hl" style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>{c}</span>
              ))}
            </a>
          </div>
          <div className="foot-col">
            <span style={colHeadStyle}>Say Hi!</span>
            <a href="https://www.linkedin.com/in/nathan-salas-a55565351" target="_blank" rel="noopener" className="hoplink footer-link" style={linkStyle}>
              {"LinkedIn".split("").map((c, i) => (
                <span key={i} className="hl" style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>{c}</span>
              ))}
            </a>
            <a href="https://x.com/Hojichakohako" target="_blank" rel="noopener" className="hoplink footer-link" style={linkStyle}>
              {"Twitter/X".split("").map((c, i) => (
                <span key={i} className="hl" style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>{c}</span>
              ))}
            </a>
            <a href="mailto:nnisalas710@gmail.com" className="hoplink footer-link" style={linkStyle}>
              {"Email".split("").map((c, i) => (
                <span key={i} className="hl" style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>{c}</span>
              ))}
            </a>
          </div>
        </div>

        <div className="foot-sign">
          <p style={{ ...colHeadStyle, margin: 0, maxWidth: "16em", textAlign: "right" }}>
            Designed &amp; Built with Love &amp; Coffee - Nathan :D
          </p>
          <span className="foot-px" aria-hidden="true">
            {["orange", "blue", "green", "yellow"].map((n, i) => (
              <img key={n} src={`/assets/px-${n}.webp`} alt="" style={{ animationDelay: `${i * 0.12}s` }} />
            ))}
          </span>
        </div>
      </div>
    </section>
  );
}
