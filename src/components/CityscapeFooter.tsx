"use client";

import { useEffect, useRef, useState } from "react";
import HopLink from "./HopLink";
import RevealText from "./RevealText";

const RESUME_URL = "/resume.pdf";
// Bumped by hand whenever a change goes out -- not auto-computed, since a
// build-time Date() in a client component would drift/mismatch on hydration
// once a visitor loads the page after the actual deploy.
const LAST_UPDATED = "November 24, 2026";

const DAY = { fg: "#1c1f24", mut: "#b3afa3", link: "#3a3d42", accent: "#2f7ff0" };
const NIGHT = { fg: "#eef2ff", mut: "#93a4dd", link: "#d7e0ff", accent: "#a9c8ff" };

const CLOUDS = [
  { day: "/assets/cloud1.webp", night: "/assets/night-cloud1.webp", top: "8%", left: "62%", dayW: "clamp(112px,17vw,236px)", nightW: "clamp(120px,18vw,250px)", dur: 15, delay: 0 },
  { day: "/assets/cloud3.webp", night: "/assets/night-cloud3.webp", top: "50%", left: "-3%", dayW: "clamp(96px,15vw,214px)", nightW: "clamp(96px,15vw,214px)", dur: 18, delay: 1 },
  { day: "/assets/cloud4.webp", night: "/assets/night-cloud4.webp", top: "56%", right: "-2%", dayW: "clamp(84px,13vw,190px)", nightW: "clamp(84px,13vw,190px)", dur: 17, delay: 2.4 },
  { day: "/assets/cloud2.webp", night: "/assets/night-cloud2.webp", top: "64%", left: "22%", dayW: "clamp(60px,9vw,140px)", nightW: "clamp(60px,9vw,140px)", dur: 13, delay: 0.6 },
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

  // "Curtain reveal": as the cityscape enters from the bottom of the
  // viewport it settles the last ~240px with an eased, damped rise.
  // Scoped to the cityscape wrapper only (a sibling of .footer-text, not
  // an ancestor) -- animating a transform on the section itself would
  // give it a non-none transform value permanently (translateY(0) still
  // counts as "not none"), which reintroduces the bug where the sticky
  // footer text stops sticking.
  useEffect(() => {
    const el = cityscapeRef.current;
    if (!el) return;
    let rendered = 0;
    let raf = 0;
    const loop = () => {
      const vh = window.innerHeight;
      const P = Math.min(vh * 0.28, 240);
      const untransTop = el.getBoundingClientRect().top - rendered;
      let prog = (vh - untransTop) / P;
      prog = Math.max(0, Math.min(1, prog));
      const ease = 1 - Math.pow(1 - prog, 3);
      const target = -P * (1 - ease);
      const next = rendered + (target - rendered) * 0.12;
      rendered = Math.abs(target - next) < 0.15 ? target : next;
      el.style.transform = rendered === 0 ? "" : `translateY(${rendered.toFixed(1)}px)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const C = night ? NIGHT : DAY;

  // Label style. The COLOUR is deliberately still --footer-link rather than
  // a type token: this footer flips to a night sky and the spec's three text
  // colours are all dark-on-white, which would make the night state
  // unreadable. Size/line/weight/tracking/family all come from the tokens.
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
      style={{
        position: "relative",
        zIndex: 1,
        background: night ? "#2A3B77" : "#ffffff",
        borderTop: `1px solid ${night ? "#1e2c5c" : "#e6e3d9"}`,
        color: "#2c3036",
        fontFamily: "var(--font-family)",
        transition: "background-color .6s ease, border-color .6s ease",
        ["--footer-fg" as string]: C.fg,
        ["--footer-mut" as string]: C.mut,
        ["--footer-link" as string]: C.link,
        ["--footer-accent" as string]: C.accent,
      } as React.CSSProperties}
    >
      {/* TEXT CONTENT */}
      <div
        className="footer-text"
        style={{
          zIndex: 5,
          pointerEvents: "none",
          padding: "clamp(40px,6vw,72px) clamp(28px,6vw,80px) clamp(26px,5vh,52px)",
          background: night ? "linear-gradient(180deg,#2A3B77 62%,rgba(42,59,119,0))" : "linear-gradient(180deg,#ffffff 62%,rgba(255,255,255,0))",
          display: "flex",
          flexWrap: "wrap",
          gap: "clamp(30px,6vw,80px)",
          justifyContent: "space-between",
          transition: "background .6s ease",
        }}
      >
        <div style={{ flex: "1 1 360px", minWidth: 260 }}>
          <RevealText
            tag="h2"
            trigger="scroll"
            variant="words"
            stagger={0.06}
            style={{
              margin: 0,
              fontFamily: "var(--font-family)",
              fontSize: "var(--headline-size)",
              lineHeight: "var(--headline-line)",
              fontWeight: "var(--weight-medium)",
              letterSpacing: "var(--headline-tracking)",
              color: "var(--footer-fg)",
              transition: "color .5s ease",
            }}
          >
            Based in San Francisco!
          </RevealText>
          <p style={footerBody}>
            Reach out to me at{" "}
            <a href="mailto:nnisalas710@gmail.com" style={{ pointerEvents: "auto", color: "var(--footer-accent)", textDecoration: "none", fontWeight: "var(--weight-medium)", transition: "color .5s ease" }}>
              nnisalas710@gmail.com
            </a>
          </p>
          <p style={{ ...footerBody, margin: "var(--space-paragraph) 0 0" }}>
            Open to Product and UX Design early career and intern roles
          </p>
          <p style={{ ...footerBody, margin: "var(--space-paragraph) 0 0", fontSize: "var(--label-size)", lineHeight: "var(--label-line)", fontWeight: "var(--weight-medium)", letterSpacing: "var(--label-tracking)", color: "var(--footer-mut)" }}>
            Last updated {LAST_UPDATED}
          </p>
        </div>
        <div style={{ display: "flex", gap: "clamp(36px,6vw,80px)", pointerEvents: "auto", paddingRight: "clamp(0px,4vw,32px)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "clamp(11px,1.6vh,15px)" }}>
            <span style={colHeadStyle}>Menu</span>
            <HopLink href="/#work" className="footer-link" style={linkStyle}>My Works</HopLink>
            <HopLink href="/about-me" className="footer-link" style={linkStyle}>About Me</HopLink>
            <HopLink href="/design-wall" className="footer-link" style={linkStyle}>Design Wall</HopLink>
            <HopLink href="/stickies" className="footer-link" style={linkStyle}>Stickies</HopLink>
            <a href={RESUME_URL} target="_blank" rel="noopener" className="hoplink footer-link" style={linkStyle}>
              {"Resume".split("").map((c, i) => (
                <span key={i} className="hl" style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>{c}</span>
              ))}
            </a>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "clamp(11px,1.6vh,15px)" }}>
            <span style={colHeadStyle}>Contacts</span>
            <a href="https://www.linkedin.com/in/nathan-salas-a55565351" target="_blank" rel="noopener" className="hoplink footer-link" style={linkStyle}>
              {"LinkedIn".split("").map((c, i) => (
                <span key={i} className="hl" style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>{c}</span>
              ))}
            </a>
            <a href="mailto:nnisalas710@gmail.com" className="hoplink footer-link" style={linkStyle}>
              {"Email".split("").map((c, i) => (
                <span key={i} className="hl" style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>{c}</span>
              ))}
            </a>
            <a href="https://x.com/Hojichakohako" target="_blank" rel="noopener" className="hoplink footer-link" style={linkStyle}>
              {"Twitter/X".split("").map((c, i) => (
                <span key={i} className="hl" style={{ animationDelay: `${(i * 0.035).toFixed(3)}s` }}>{c}</span>
              ))}
            </a>
          </div>
        </div>
      </div>

      {/* SKY + CITYSCAPE */}
      <div ref={cityscapeRef} style={{ position: "relative", width: "100%" }}>
        {/* SKY BAND */}
        <div aria-hidden="true" style={{ position: "relative", width: "100%", height: "clamp(170px,20vw,340px)", overflow: "hidden" }}>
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
                right: cl.right,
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
                right: cl.right,
                width: cl.nightW,
                height: "auto",
                opacity: night ? 1 : 0,
                transition: "opacity .6s ease",
                animation: `drift ${cl.dur}s ease-in-out ${cl.delay}s infinite`,
                willChange: "transform",
              }}
            />
          ))}
          <div
            role="button"
            tabIndex={0}
            title={night ? "Switch to day" : "Switch to night"}
            aria-label="Toggle day and night"
            onClick={() => setNight((n) => !n)}
            onMouseEnter={() => setHoverSun(true)}
            onMouseLeave={() => setHoverSun(false)}
            style={{
              position: "absolute",
              top: "40%",
              left: "47%",
              transform: hoverSun ? "translate(-50%,-50%) scale(1.12)" : "translate(-50%,-50%)",
              width: "clamp(48px,6.5vw,96px)",
              height: "clamp(48px,6.5vw,96px)",
              cursor: "pointer",
              pointerEvents: "auto",
              // Below the text block's gradient (z 5), not above it. Nothing
              // between here and #skyline creates a stacking context, so this
              // number is compared against that gradient, not against the
              // clouds -- at 8 the sun and moon punched through the mist.
              // Still above the stars (0) and clouds (auto). The gradient is
              // pointer-events:none, so the toggle stays clickable under it.
              zIndex: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "transform .3s ease",
            }}
          >
            <img src="/assets/sun.webp" alt="" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: "100%", height: "auto", opacity: night ? 0 : 1, transition: "opacity .6s ease" }} />
            <img src="/assets/moon.webp" alt="" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: "auto", height: "134%", opacity: night ? 1 : 0, transition: "opacity .6s ease" }} />
          </div>
        </div>

        {/* CITY LAYERS: back-to-front, all full-bleed and bottom-aligned. Day + night stacked. */}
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

        {/* WATER REFLECTION */}
        <div aria-hidden="true" style={{ position: "relative", width: "100%", marginTop: -1 }}>
          {/* SVG, not WebP: the raster exports were lossy-compressed pixel art,
              which smeared every hard edge into a 2-4px ramp. Vector stays
              crisp at any DPR. Same 1440x274 aspect as the old files, so the
              footer's height is unchanged. */}
          <img src="/assets/city-reflection.svg" alt="" style={{ display: "block", width: "100%", height: "auto", opacity: night ? 0 : 1, transition: "opacity .6s ease" }} />
          <img src="/assets/night-city-reflection.svg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "auto", opacity: night ? 1 : 0, transition: "opacity .6s ease" }} />
        </div>
      </div>
    </section>
  );
}
