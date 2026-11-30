"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Lightbox from "./Lightbox";

/**
 * The design wall: a two-column masonry of framed pieces, filterable by
 * category, where a piece that has more than one graphic is a SET the
 * reader clicks through.
 *
 * What changed from the first grid, and why the shape of this file is
 * what it is:
 *
 *   The caption moved ABOVE the frame and the separate title went away.
 *   One line of plain language does the work the title + blurb pair was
 *   doing, and reading it before the art rather than after is what the
 *   new design asks for.
 *
 *   Every card used to be forced into one frame ratio (878x1444) with
 *   its art absolutely positioned inside by hand-measured percentages.
 *   Cards now carry their own `ratio` instead and the art is simply
 *   contained in it, so the wall reads as masonry and a new piece needs
 *   one number rather than four per graphic.
 *
 *   A set holds several graphics and shows one at a time. Only the
 *   visible one is in the DOM, which matters more than it sounds: this
 *   page now carries ~56MB of video across all its pieces, and the ones
 *   behind a set's other slides never load at all.
 */

/* ---------------------------------------------------------------- types */

/** The three filters, and the pixel mark each one is drawn with. */
const CATS = {
  brand: { label: "Brand/Graphic", px: "/assets/px-green.webp" },
  motion: { label: "Motion", px: "/assets/px-orange.webp" },
  ai: { label: "AI Experiments", px: "/assets/px-yellow.webp" },
} as const;
type Cat = keyof typeof CATS;

type Slide = { src: string; alt: string; video?: boolean };

type Card = {
  id: string;
  /** the line above the frame */
  caption: string;
  /** second, emphasised line -- only the two live prototypes have one */
  note?: string;
  cats: Cat[];
  /** live prototype: gives the whole frame the hover-to-reveal CTA */
  href?: string;
  /** a full-width row of its own, which also breaks the two columns */
  wide?: boolean;
  /** no frame, border or padding -- the art is the card */
  bare?: boolean;
  /** art fills the frame corner to corner instead of sitting inside it */
  flush?: boolean;
  /** width / height of the frame box; the art is contained within it */
  ratio: number;
  slides: Slide[];
};

/* ---------------------------------------------------------------- content */

const W = "/assets/wall";

const CARDS: Card[] = [
  {
    id: "doze",
    caption:
      "Brand mockups for a fictional music festival project using Adobe Illustrator, Procreate, & Kittl",
    cats: ["brand"],
    ratio: 1.1,
    slides: [
      // The reel leads: it is the piece of this set that moves, so it is
      // what the card should be showing before anyone clicks.
      { src: `${W}/doze-video.mp4`, alt: "Motion reel of the Doze cartons packed in ice", video: true },
      { src: `${W}/doze-milk-carton-mockups.webp`, alt: "Four Doze x Blue Bottle Coffee cartons laid out on crushed ice" },
      { src: `${W}/doze-rtd.webp`, alt: "Two Doze x Blue Bottle Coffee cartons, front and nutrition panel" },
    ],
  },
  {
    id: "design-interactive",
    caption: "Motion design practice for my human-centered design club (made with Figma motion!)",
    cats: ["motion"],
    ratio: 0.75,
    flush: true,
    slides: [{ src: `${W}/design-interactive.mp4`, alt: "Motion prototype of the Design Interactive mobile app", video: true }],
  },
  {
    id: "cityscape",
    caption: "I created a pixel cityscape for my footer (thanks Figma)!",
    cats: ["brand"],
    ratio: 0.89,
    slides: [
      { src: `${W}/cityscape-day.webp`, alt: "A pale blue pixel skyline under an orange sun, reflected in the water below" },
      { src: `${W}/cityscape-night.webp`, alt: "The same pixel skyline at night under a crescent moon and stars" },
    ],
  },
  {
    id: "include",
    caption: "Sticker designs for one of my university's tech x design clubs: #Include",
    cats: ["brand"],
    ratio: 1,
    slides: [
      { src: `${W}/include-computer-mascot.webp`, alt: "The #Include monitor mascot with a speech bubble reading #INCLUDE" },
      { src: `${W}/include-sticker-sheet.webp`, alt: "The full #Include sticker sheet" },
      { src: `${W}/include-lanyard-badge.webp`, alt: "An #Include lanyard badge" },
      { src: `${W}/include-vip-pass-ticket.webp`, alt: "An #Include VIP pass ticket" },
    ],
  },
  {
    id: "thousand-words",
    caption: "Motion Design Experiment with Claude",
    cats: ["motion", "ai"],
    wide: true,
    bare: true,
    ratio: 1.78,
    slides: [{ src: `${W}/picture-thousand-words.mp4`, alt: "Polaroids scattered around the words 'A picture is a thousand words' sweep into a ring, pair off, then stack into a book", video: true }],
  },
  {
    id: "ascii",
    caption: "Experiment with ASCII Art",
    cats: ["motion", "ai"],
    ratio: 0.65,
    slides: [
      { src: `${W}/ascii-sunrise-blue.mp4`, alt: "The word SUNRISE drawn in a blue and sand coloured dot grid, resolving over a rising sun", video: true },
      { src: `${W}/ascii-sunrise-pink.mp4`, alt: "The same SUNRISE dot drawing in pink and green", video: true },
    ],
  },
  {
    id: "snapshoot",
    caption: "Photo Booth inspired project designed on Figma & Claude.",
    note: "Click the image to play with the prototype!",
    cats: ["ai"],
    href: "https://snapshoot-one.vercel.app/",
    ratio: 0.5,
    slides: [{ src: `${W}/snapshoot-desktop.webp`, alt: "The Snapshoot home screen: a photo strip of friends and food over a paper texture, with a Snapshoot a pic button" }],
  },
  {
    id: "pixel-loader",
    caption: "Loading animation built from the pixel motifs used across this site",
    cats: ["motion"],
    ratio: 1.33,
    slides: [{ src: `${W}/pixel-loader.mp4`, alt: "A loading animation: four pixel-cluster diamonds turning in sequence above a caption cycling from Thinking to Generating to Complete", video: true }],
  },
  {
    id: "hackdavis",
    caption: "Concept designs for one of my university's hackathon!",
    cats: ["brand"],
    ratio: 0.82,
    slides: [
      { src: `${W}/hackdavis-stairs.webp`, alt: "HackDavis poster: the mascots on a flight of stairs under the HackDavis wordmark" },
      { src: `${W}/hackdavis-crosswalk.webp`, alt: "HackDavis poster: the mascots waiting at a seaside crosswalk beside a HackDavis signpost" },
    ],
  },
  {
    id: "lavender",
    caption: "Brand identity for a fictional coffee brand",
    cats: ["brand"],
    ratio: 0.45,
    slides: [{ src: `${W}/lavender-desktop.webp`, alt: "The Lavender Field brand board: logo variations, colour palette, Poppins and Pacifico type specimens, a lavender pattern and a coffee bag mockup" }],
  },
  {
    id: "asmr-keyboard",
    caption: "Keyboard with different themes (using Figma & Claude).",
    note: "Click to play with the prototype!",
    cats: ["ai"],
    href: "https://asmr-keyboard.vercel.app",
    ratio: 1.22,
    slides: [{ src: `${W}/asmr-keyboard.webp`, alt: "A cream and sage green mechanical keyboard" }],
  },
  // Komorebi is off the wall for now, at your request. Its art is still
  // in public/assets/wall (komorebi-desktop.webp, komorebi-mobile.webp);
  // to bring it back, add a card here with ratio 0.66.
  {
    id: "font-finder",
    caption: "Figma Font Finder Concept",
    cats: ["ai"],
    wide: true,
    bare: true,
    ratio: 1.82,
    slides: [{ src: `${W}/font-finder.mp4`, alt: "A Figma file with a Find a Font assistant panel suggesting editorial sans serif typefaces", video: true }],
  },
];

/* ---------------------------------------------------------------- video */

/**
 * A video that does not exist until it is nearly on screen.
 *
 * Every piece on this wall used to mount its <video> at once with
 * preload="metadata". That is seven requests before the reader has
 * scrolled, against files that run to 17MB. The element here carries no
 * src until an IntersectionObserver says it is within a viewport of
 * being seen, and it is paused again when it leaves, so a wall of
 * autoplaying loops is not all decoding at the same time.
 */
function LazyVideo({ src, alt, className }: { src: string; alt: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          void el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      {...(near ? { src } : {})}
      autoPlay
      loop
      muted
      playsInline
      preload="none"
      aria-label={alt}
    />
  );
}

/* ---------------------------------------------------------------- card */

function Piece({ c }: { c: Card }) {
  const [i, setI] = useState(0);
  const set = c.slides.length > 1;
  const slide = c.slides[Math.min(i, c.slides.length - 1)];
  const next = () => setI((n) => (n + 1) % c.slides.length);

  const art = slide.video ? (
    <LazyVideo key={slide.src} className="dw-art" src={slide.src} alt={slide.alt} />
  ) : (
    <img key={slide.src} className="dw-art" src={slide.src} alt={slide.alt} draggable={false} />
  );

  const frameClass = ["dw-frame", c.bare ? "is-bare" : "", c.flush ? "is-flush" : ""]
    .filter(Boolean)
    .join(" ");
  const frameStyle = { "--ratio": String(c.ratio) } as React.CSSProperties;

  return (
    <article className="dw-card">
      <p className="dw-cap">
        <span className="dw-cap-marks" aria-hidden="true">
          {c.cats.map((k) => (
            <img key={k} src={CATS[k].px} alt="" />
          ))}
        </span>
        <span>
          {c.caption}
          {c.note ? <strong className="dw-cap-note"> {c.note}</strong> : null}
        </span>
      </p>

      {/* A set's frame is a real button: it is the control that advances
          the slide, so it has to be reachable by keyboard and announce
          itself. A single-graphic card stays a plain div -- nothing to
          press -- and a prototype card is covered by its own link. */}
      {set ? (
        <button
          type="button"
          className={frameClass}
          style={frameStyle}
          onClick={next}
          aria-label={`Showing graphic ${i + 1} of ${c.slides.length} — press for the next one`}
        >
          {art}
        </button>
      ) : (
        <div className={frameClass} style={frameStyle}>
          {art}
          {c.href ? (
            <a
              className="dw-proto"
              href={c.href}
              target="_blank"
              rel="noopener"
              aria-label={`Try the ${c.caption} prototype`}
            >
              <span className="dw-dark" aria-hidden="true" />
              <span className="dw-cta">
                <img className="dw-cta-white" src={`${W}/snapshoot-cta-white.webp`} alt="" aria-hidden="true" draggable={false} />
                <img className="dw-cta-blue" src={`${W}/snapshoot-cta-blue.webp`} alt="" aria-hidden="true" draggable={false} />
              </span>
            </a>
          ) : null}
        </div>
      )}

      {set ? (
        <div className="dw-bar" role="tablist" aria-label="Graphics in this set">
          {c.slides.map((s, n) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={n === i}
              aria-label={`Graphic ${n + 1} of ${c.slides.length}`}
              className={"dw-seg" + (n === i ? " is-on" : "")}
              onClick={() => setI(n)}
            />
          ))}
        </div>
      ) : null}
    </article>
  );
}

/* ---------------------------------------------------------------- layout */

/** a card plus its position in the block, which is what `--i` restores */
type Placed = { c: Card; i: number };
type Block = { wide: Card } | { cols: [Placed[], Placed[]] };

/**
 * Lay the filtered cards out as the design does: a full-width piece
 * interrupts the two columns and starts a fresh pair after it, and
 * within a run the cards alternate left, right, left, right.
 *
 * Alternating rather than filling one column then the other is what
 * keeps a card's neighbour the card that follows it. Below the phone
 * breakpoint the two column wrappers go display:contents and the cards
 * are re-ordered back into source order by `--i`; see .dw-cols.
 */
function layout(cards: Card[]): Block[] {
  const out: Block[] = [];
  let run: Card[] = [];
  const flush = () => {
    if (!run.length) return;
    const cols: [Placed[], Placed[]] = [[], []];
    run.forEach((c, n) => cols[n % 2].push({ c, i: n }));
    out.push({ cols });
    run = [];
  };
  for (const c of cards) {
    if (c.wide) {
      flush();
      out.push({ wide: c });
    } else run.push(c);
  }
  flush();
  return out;
}

/* ---------------------------------------------------------------- page */

export default function DesignWallGrid() {
  const [filter, setFilter] = useState<Cat | "all">("all");
  const blocks = useMemo(
    () => layout(filter === "all" ? CARDS : CARDS.filter((c) => c.cats.includes(filter))),
    [filter]
  );

  const pills: { key: Cat | "all"; label: string; px: string }[] = [
    { key: "all", label: "All Works", px: "/assets/px-blue.webp" },
    ...(Object.keys(CATS) as Cat[]).map((k) => ({ key: k, label: CATS[k].label, px: CATS[k].px })),
  ];

  return (
    <div style={{ position: "relative", width: "100%", background: "#ffffff", overflowX: "clip" }}>
      <div className="dw-wrap">
        <header className="dw-hero">
          <div className="dw-hero-art">
            <img
              className="dw-polaroid"
              src={`${W}/welcome-polaroid-taped.webp`}
              alt="An illustrated portrait of Nathan in a taped-up polaroid"
            />
            <img className="dw-accent dw-accent-1" src={`${W}/welcome-accent-2.webp`} alt="" aria-hidden="true" />
            <img className="dw-accent dw-accent-2" src={`${W}/welcome-accent-1.webp`} alt="" aria-hidden="true" />
            <img className="dw-coffee" src={`${W}/coffee-cup.svg`} alt="" aria-hidden="true" />
            <img className="dw-croissant" src={`${W}/croissant.svg`} alt="" aria-hidden="true" />
          </div>
          <div className="dw-hero-copy">
            <h1>Welcome to my design wall!</h1>
            <p>I love expressing my love for creativity in different ways, check out my other creative works on my free time!</p>
          </div>
        </header>

        <div className="dw-pills" role="group" aria-label="Filter by category">
          {pills.map((p) => (
            <button
              key={p.key}
              type="button"
              className={"dw-pill" + (filter === p.key ? " is-on" : "")}
              aria-pressed={filter === p.key}
              onClick={() => setFilter(p.key)}
            >
              <img src={p.px} alt="" aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </div>

        <div className="dw-wall">
          {blocks.map((b, n) =>
            "wide" in b ? (
              <div key={b.wide.id} className="dw-wide">
                <Piece c={b.wide} />
              </div>
            ) : (
              <div key={n} className="dw-cols">
                {b.cols.map((col, ci) => (
                  <div key={ci} className="dw-col">
                    {col.map(({ c, i }) => (
                      <div key={c.id} className="dw-slot" style={{ "--i": i } as React.CSSProperties}>
                        <Piece c={c} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      <Lightbox />
    </div>
  );
}
