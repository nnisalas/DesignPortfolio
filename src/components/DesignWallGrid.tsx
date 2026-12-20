"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Lightbox from "./Lightbox";

/**
 * The design wall: a uniform grid of square tiles, filterable by category.
 *
 * WHAT THIS LAYOUT IS, AND WHY IT REPLACED THE MASONRY
 *
 *   Every piece now sits in a square of exactly the same size. The old
 *   wall gave each card its own `ratio` and ran two alternating columns,
 *   which meant the eye had to re-measure every card; the grid asks the
 *   artwork to fit a fixed frame instead, so the page reads as one set
 *   of work rather than a pile of different-shaped posters.
 *
 *   A tile is a flat colour with the art CONTAINED inside a small
 *   padding. The colour is not decoration -- it is what makes a square
 *   of a portrait phone mockup and a square of a landscape screenshot
 *   look like the same object. Each `bg` below is sampled from the
 *   reference, not guessed.
 *
 *   No border, no radius, no drop shadow. The old frame had all three;
 *   the squares are meant to read as flat colour fields.
 *
 * ONE GRAPHIC PER PIECE
 *
 *   The previous wall let a card hold a SET you clicked through. That
 *   is gone for now: each piece shows the single thumbnail that suits
 *   the square. The other graphics are still in public/assets/wall and
 *   are listed in `extras` so nothing is lost track of -- they are not
 *   referenced by the render, and are waiting on the per-project page
 *   that will eventually show them.
 */

/* ---------------------------------------------------------------- types */

/** The three filters, and the colour the pixel mark is drawn in. */
const CATS = {
  brand: { label: "Brand/Graphic", color: "#8bba6b" },
  motion: { label: "Motion", color: "#f2a738" },
  ai: { label: "AI Experiments", color: "#efca50" },
} as const;
type Cat = keyof typeof CATS;

const ALL_COLOR = "#3f9fe5";

/**
 * The pixel mark, drawn upright.
 *
 * The px-*.webp files the rest of the site uses have the cross rotated
 * about 20 degrees inside the image. Floating around a hero that reads
 * as scatter; sitting at the head of a caption it reads as a bullet
 * that has slipped. Drawing it here instead makes it square to the
 * text, and makes it vector, so it can be sized up without going soft
 * the way the 177px source would.
 *
 * The shape is the site's own: a 3x3 grid with the four edge-middle
 * cells filled.
 */
function Mark({ color, className }: { color: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 3 3" aria-hidden="true" focusable="false">
      <path fill={color} d="M1 0h1v1H1zM0 1h1v1H0zM2 1h1v1H2zM1 2h1v1H1z" />
    </svg>
  );
}

type Card = {
  id: string;
  /** the line under the square */
  caption: string;
  /** second, emphasised half of the caption -- the live prototypes only */
  note?: string;
  /** order matters: the marks render in the order listed */
  cats: Cat[];
  /** live prototype: gives the whole square the hover-to-reveal CTA */
  href?: string;
  /** the square's flat colour, sampled from the reference board */
  bg: string;
  /** art covers the whole square instead of being contained in the padding */
  bleed?: boolean;
  /**
   * Clip radius for art whose export has opaque corners. MP4 cannot
   * carry transparency, so a rounded card exported to video arrives as
   * a rounded card on a black field; clipping the element to the art's
   * own radius is what keeps those corners off a coloured tile.
   *
   * Setting this also switches the element off `object-fit: contain`.
   * That had to change: contain letterboxes the media INSIDE a square
   * element, so a radius on that element rounds the empty bands and
   * leaves the media's own corners exactly as black as they were. The
   * element is sized to the media instead (.dw-art.is-exact), which is
   * what puts the clip on the art rather than around it.
   */
  radius?: string;
  src: string;
  alt: string;
  video?: boolean;
  /** kept on file, not shown in this layout -- see the header comment */
  extras?: string[];
};

/* ---------------------------------------------------------------- content */

const W = "/assets/wall";

const CARDS: Card[] = [
  {
    id: "doze",
    caption: "Doze Brand Mockups",
    cats: ["brand"],
    bg: "#b1eaff",
    src: `${W}/doze-video.mp4`,
    alt: "Motion reel of the Doze x Blue Bottle Coffee cartons packed in ice",
    video: true,
    extras: [`${W}/doze-milk-carton-mockups.webp`, `${W}/doze-rtd.webp`],
  },
  {
    id: "cityscape",
    caption: "Pixel Cityscape",
    cats: ["brand"],
    bg: "#b1eaff",
    src: `${W}/cityscape-day.webp`,
    alt: "A pale blue pixel skyline under an orange sun, reflected in the water below",
    extras: [`${W}/cityscape-night.webp`],
  },
  {
    id: "include",
    caption: "#Include",
    cats: ["brand"],
    bg: "#f6f6f6",
    src: `${W}/include-computer-mascot.webp`,
    alt: "The #Include monitor mascot with a speech bubble reading #INCLUDE",
    extras: [
      `${W}/include-sticker-sheet.webp`,
      `${W}/include-lanyard-badge.webp`,
      `${W}/include-vip-pass-ticket.webp`,
    ],
  },
  {
    id: "snapshoot",
    caption: "Snapshoot",
    note: "Click the image to play with the prototype!",
    cats: ["ai"],
    href: "https://snapshoot-one.vercel.app/",
    bg: "#bae499",
    // the re-cornered card art, supplied as PNG with real transparency
    src: `${W}/snapshoot-card.webp`,
    alt: "The Snapshoot home screen: a photo strip of friends and food over a paper texture, with a Snapshoot a pic button",
  },
  {
    id: "design-interactive",
    caption: "Motion Design Animation for Design Interactive",
    cats: ["motion"],
    bg: "#2a2a2a",
    bleed: true,
    src: `${W}/design-interactive.mp4`,
    alt: "Motion prototype of the Design Interactive mobile app",
    video: true,
  },
  {
    id: "sunrise",
    caption: "Sunrise",
    cats: ["ai", "motion"],
    bg: "#ffbd93",
    src: `${W}/sunrise-poster.webp`,
    alt: "The word SUNRISE drawn in a blue and sand coloured dot grid over a rising sun",
    extras: [`${W}/ascii-sunrise-blue.mp4`, `${W}/ascii-sunrise-pink.mp4`],
  },
  {
    id: "asmr-keyboard",
    caption: "ASMR Keyboard",
    note: "Click to play with the prototype!",
    cats: ["ai"],
    href: "https://asmr-keyboard.vercel.app",
    bg: "#f6f6f6",
    src: `${W}/asmr-keyboard.webp`,
    alt: "A cream and sage green mechanical keyboard",
  },
  {
    id: "lavender",
    caption: "The Lavender Field",
    cats: ["brand"],
    bg: "#e4c3ff",
    src: `${W}/lavender-desktop.webp`,
    alt: "The Lavender Field brand board: logo variations, colour palette, type specimens and a coffee bag mockup",
    extras: [`${W}/lavender-field-brand-board.webp`],
  },
  {
    id: "flower-bubble",
    caption: "Flower and Bubble Field (made with Figma Motion)",
    cats: ["motion"],
    bg: "#ffe490",
    // 598x902 with its rounded corners burnt in over black.
    //
    // Measured off a decoded frame, not off a Quick Look thumbnail --
    // qlmanage rounds video thumbnails itself, and reading that gives
    // you ITS corner rather than the file's. The real corner runs 36px
    // along the top edge, but the profile is a squircle, not an arc:
    // 8px down it still reaches 18px in, where a 36px circle would
    // have closed to 13px. So a circular clip set to 36px leaves the
    // black it was supposed to remove.
    //
    // 48px is the smallest circle that stays outside that squircle at
    // every point along it. On a 598x902 box that is 8% of the width
    // and 5.3% of the height -- the same radius expressed on each
    // axis, so the corner comes out round rather than oval. See
    // `radius` on the type for why the element has to be sized to the
    // media before any of this bites.
    radius: "8% / 5.3%",
    src: `${W}/flower-bubble.mp4`,
    alt: "Flowers and soap bubbles drifting across a blue sky",
    video: true,
  },
  {
    id: "thousand-words",
    caption: "A Picture is worth a thousand words",
    cats: ["ai"],
    bg: "#f6f6f6",
    src: `${W}/picture-thousand-words.mp4`,
    alt: "Polaroids scattered around the words 'A picture is a thousand words' sweep into a ring, pair off, then stack into a book",
    video: true,
  },
  {
    id: "hackdavis",
    caption: "HackDavis Concept Art",
    cats: ["brand"],
    bg: "#9cf3e1",
    src: `${W}/hackdavis-stairs.webp`,
    alt: "HackDavis poster: the mascots on a flight of stairs under the HackDavis wordmark",
    extras: [`${W}/hackdavis-crosswalk.webp`],
  },
  {
    id: "font-finder",
    caption: "Figma Font Finder Concept",
    cats: ["ai"],
    bg: "#393939",
    src: `${W}/font-finder.mp4`,
    alt: "A Figma file with a Find a Font assistant panel suggesting editorial sans serif typefaces",
    video: true,
  },
  {
    id: "toggle-canvas",
    caption: "Toggle Canvas",
    note: "Click to play with the prototype!",
    cats: ["ai"],
    href: "https://toggle-canvas.vercel.app/",
    bg: "#f6f6f6",
    src: `${W}/toggle-canvas.mp4`,
    alt: "A canvas of toggle switches reading 'To design is to decorate', flipping on and off",
    video: true,
  },
  {
    id: "liquid-glass",
    caption: "Liquid Glass Carousel",
    cats: ["ai"],
    bg: "#ffffff",
    bleed: true,
    src: `${W}/liquid-glass.mp4`,
    alt: "A carousel of cafe photographs sliding behind a liquid glass lens",
    video: true,
  },
  {
    id: "pixel-loader",
    caption: "Pixel Loader",
    cats: ["motion"],
    bg: "#f6f6f6",
    src: `${W}/pixel-loader.mp4`,
    alt: "A loading animation: four pixel-cluster diamonds turning in sequence above a caption cycling from Thinking to Generating to Complete",
    video: true,
  },
  // Off the wall for now, their files still in public/assets/wall:
  //   komorebi-desktop.webp, komorebi-mobile.webp,
  //   video-editing.mp4, sachacks-*, doze-festival-logo.webp.
];

/* ---------------------------------------------------------------- video */

/**
 * A video that does not exist until it is nearly on screen.
 *
 * Mounting every <video> at once is seven requests before the reader
 * has scrolled, against files that run to 27MB. The element carries no
 * src until an IntersectionObserver says it is within a viewport of
 * being seen, and is paused again when it leaves, so a wall of
 * autoplaying loops is never all decoding at the same time.
 */
function LazyVideo({ src, alt, className, style }: { src: string; alt: string; className: string; style?: React.CSSProperties }) {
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
      style={style}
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
  const artStyle = c.radius ? ({ borderRadius: c.radius } as React.CSSProperties) : undefined;

  const artClass = "dw-art" + (c.radius ? " is-exact" : "");
  const art = c.video ? (
    <LazyVideo className={artClass} src={c.src} alt={c.alt} style={artStyle} />
  ) : (
    <img className={artClass} src={c.src} alt={c.alt} style={artStyle} draggable={false} />
  );

  return (
    <article className="dw-card">
      <div
        className={"dw-tile" + (c.bleed ? " is-bleed" : "")}
        style={{ "--bg": c.bg } as React.CSSProperties}
      >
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

      <p className="dw-cap">
        <span className="dw-cap-marks" aria-hidden="true">
          {c.cats.map((k) => (
            <Mark key={k} color={CATS[k].color} />
          ))}
        </span>
        <span>
          {c.caption}
          {c.note ? <strong className="dw-cap-note"> {c.note}</strong> : null}
        </span>
      </p>
    </article>
  );
}

/* ---------------------------------------------------------------- page */

export default function DesignWallGrid() {
  const [filter, setFilter] = useState<Cat | "all">("all");
  const cards = useMemo(
    () => (filter === "all" ? CARDS : CARDS.filter((c) => c.cats.includes(filter))),
    [filter]
  );

  const pills: { key: Cat | "all"; label: string; color: string }[] = [
    { key: "all", label: "All Works", color: ALL_COLOR },
    ...(Object.keys(CATS) as Cat[]).map((k) => ({ key: k, label: CATS[k].label, color: CATS[k].color })),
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
              <Mark color={p.color} />
              {p.label}
            </button>
          ))}
        </div>

        <div className="dw-wall">
          {cards.map((c) => (
            <Piece key={c.id} c={c} />
          ))}
        </div>
      </div>

      <Lightbox />
    </div>
  );
}
