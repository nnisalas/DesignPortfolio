"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Lightbox from "./Lightbox";

/**
 * The design wall: a uniform grid of square tiles, filterable by
 * category, where clicking a tile opens the piece in an overlay.
 *
 * WHAT THIS LAYOUT IS, AND WHY IT REPLACED THE MASONRY
 *
 *   Every piece sits in a square of exactly the same size. The old
 *   wall gave each card its own `ratio` and ran two alternating
 *   columns, which meant the eye had to re-measure every card; the
 *   grid asks the artwork to fit a fixed frame instead, so the page
 *   reads as one set of work rather than a pile of different-shaped
 *   posters.
 *
 *   A tile is a flat colour with the art CONTAINED inside a small
 *   padding. The colour is not decoration -- it is what makes a square
 *   of a portrait phone mockup and a square of a landscape screenshot
 *   look like the same object. Each `bg` below is sampled from the
 *   reference, not guessed.
 *
 *   No border, no radius, no drop shadow. The squares are meant to
 *   read as flat colour fields.
 *
 * THE SQUARE IS A THUMBNAIL; THE OVERLAY IS THE PIECE
 *
 *   A piece can hold several graphics. The wall shows the first and
 *   says nothing about the rest, because fourteen squares each
 *   advertising their own page count is noise. Open one and the whole
 *   set is there, one graphic per click.
 *
 *   The three live prototypes are the exception: their square is a
 *   link out, as their caption says, so it does not also open an
 *   overlay. One square, one thing it does.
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

type Slide = {
  src: string;
  alt: string;
  video?: boolean;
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
};

/** The copy the overlay shows. Filled in per piece as it is written. */
type Detail = {
  /** the overlay's heading; the wall caption is used when absent */
  title?: string;
  body?: string;
  /** discipline, e.g. "Brand Design" */
  type?: string;
  /** tools, e.g. "Procreate, Photoshop, Kittl" */
  madeWith?: string;
};

type Card = {
  id: string;
  /** the line under the square */
  caption: string;
  /** second, emphasised half of the caption -- the live prototypes only */
  note?: string;
  /** order matters: the marks render in the order listed */
  cats: Cat[];
  /** live prototype: the square is a link out and opens no overlay */
  href?: string;
  /** the square's flat colour, sampled from the reference board */
  bg: string;
  /** art covers the whole square instead of being contained in the padding */
  bleed?: boolean;
  detail?: Detail;
  /** the first is the wall's thumbnail; the rest are behind it in the overlay */
  slides: Slide[];
};

/* ---------------------------------------------------------------- content */

const W = "/assets/wall";

const CARDS: Card[] = [
  {
    id: "doze",
    caption: "Doze Brand Mockups",
    cats: ["brand"],
    bg: "#b1eaff",
    detail: {
      title: "Doze",
      body: "For a brand design class, I created mockups of a fictional music festival called Doze!",
      type: "Brand Design",
      madeWith: "Procreate, Photoshop, Kittl",
    },
    slides: [
      { src: `${W}/doze-video.mp4`, alt: "Motion reel of the Doze x Blue Bottle Coffee cartons packed in ice", video: true },
      { src: `${W}/doze-milk-carton-mockups.webp`, alt: "Four Doze x Blue Bottle Coffee cartons laid out on crushed ice" },
      { src: `${W}/doze-rtd.webp`, alt: "Two Doze x Blue Bottle Coffee cartons, front and nutrition panel" },
    ],
  },
  {
    id: "cityscape",
    caption: "Pixel Cityscape",
    cats: ["brand"],
    bg: "#b1eaff",
    detail: {
      title: "Pixel Cityscape",
      body: "I designed a pixel cityscape that represents my home city: San Francisco!",
      type: "Graphic Design",
      madeWith: "Figma",
    },
    slides: [
      { src: `${W}/cityscape-day.webp`, alt: "A pale blue pixel skyline under an orange sun, reflected in the water below" },
      { src: `${W}/cityscape-night.webp`, alt: "The same pixel skyline at night under a crescent moon and stars" },
    ],
  },
  {
    id: "include",
    caption: "#Include",
    cats: ["brand"],
    bg: "#f6f6f6",
    detail: {
      title: "#Include",
      body: "I designed stickers for one of my university's tech x design clubs: #Include!",
      type: "Graphic Design",
      madeWith: "Figma",
    },
    slides: [
      { src: `${W}/include-computer-mascot.webp`, alt: "The #Include monitor mascot with a speech bubble reading #INCLUDE" },
      { src: `${W}/include-sticker-sheet.webp`, alt: "The full #Include sticker sheet" },
      { src: `${W}/include-lanyard-badge.webp`, alt: "An #Include lanyard badge" },
      { src: `${W}/include-vip-pass-ticket.webp`, alt: "An #Include VIP pass ticket" },
    ],
  },
  {
    id: "snapshoot",
    caption: "Snapshoot",
    note: "Click the image to play with the prototype!",
    cats: ["ai"],
    href: "https://snapshoot-one.vercel.app/",
    bg: "#bae499",
    slides: [
      // the re-cornered card art, supplied with real transparency
      { src: `${W}/snapshoot-card.webp`, alt: "The Snapshoot home screen: a photo strip of friends and food over a paper texture, with a Snapshoot a pic button" },
    ],
  },
  {
    id: "design-interactive",
    caption: "Motion Design Animation for Design Interactive",
    cats: ["motion"],
    bg: "#2a2a2a",
    bleed: true,
    detail: {
      title: "Motion Design Animation for Design Interactive",
      body: "I animated marketing promotional material for my Human Centered Design Club",
      type: "Motion Design",
      madeWith: "Figma Motion",
    },
    slides: [
      { src: `${W}/design-interactive.mp4`, alt: "Motion prototype of the Design Interactive mobile app", video: true },
    ],
  },
  {
    id: "sunrise",
    caption: "Sunrise",
    cats: ["ai", "motion"],
    bg: "#ffbd93",
    slides: [
      { src: `${W}/sunrise-poster.webp`, alt: "The word SUNRISE drawn in a blue and sand coloured dot grid over a rising sun" },
      { src: `${W}/ascii-sunrise-blue.mp4`, alt: "The SUNRISE dot drawing resolving over a rising sun, in blue and sand", video: true },
      { src: `${W}/ascii-sunrise-pink.mp4`, alt: "The same SUNRISE dot drawing in pink and green", video: true },
    ],
  },
  {
    id: "asmr-keyboard",
    caption: "ASMR Keyboard",
    note: "Click to play with the prototype!",
    cats: ["ai"],
    href: "https://asmr-keyboard.vercel.app",
    bg: "#f6f6f6",
    slides: [{ src: `${W}/asmr-keyboard.webp`, alt: "A cream and sage green mechanical keyboard" }],
  },
  {
    id: "lavender",
    caption: "The Lavender Field",
    cats: ["brand"],
    bg: "#e4c3ff",
    slides: [
      { src: `${W}/lavender-desktop.webp`, alt: "The Lavender Field brand board: logo variations, colour palette, type specimens and a coffee bag mockup" },
      { src: `${W}/lavender-field-brand-board.webp`, alt: "The Lavender Field brand board in full" },
    ],
  },
  {
    id: "flower-bubble",
    caption: "Flower and Bubble Field (made with Figma Motion)",
    cats: ["motion"],
    bg: "#ffe490",
    slides: [
      {
        src: `${W}/flower-bubble.mp4`,
        alt: "Flowers and soap bubbles drifting across a blue sky",
        video: true,
        // 598x902 with its rounded corners burnt in over black.
        //
        // Measured off a decoded frame, not off a Quick Look thumbnail
        // -- qlmanage rounds video thumbnails itself, and reading that
        // gives you ITS corner rather than the file's. The real corner
        // runs 36px along the top edge, but the profile is a squircle,
        // not an arc: 8px down it still reaches 18px in, where a 36px
        // circle would have closed to 13px. So a circular clip set to
        // 36px leaves the black it was supposed to remove.
        //
        // 48px is the smallest circle that stays outside that squircle
        // at every point along it. On a 598x902 box that is 8% of the
        // width and 5.3% of the height -- the same radius expressed on
        // each axis, so the corner comes out round rather than oval.
        radius: "8% / 5.3%",
      },
    ],
  },
  {
    id: "thousand-words",
    caption: "A Picture is worth a thousand words",
    cats: ["ai"],
    bg: "#f6f6f6",
    slides: [
      { src: `${W}/picture-thousand-words.mp4`, alt: "Polaroids scattered around the words 'A picture is a thousand words' sweep into a ring, pair off, then stack into a book", video: true },
    ],
  },
  {
    id: "hackdavis",
    caption: "HackDavis Concept Art",
    cats: ["brand"],
    bg: "#9cf3e1",
    slides: [
      { src: `${W}/hackdavis-stairs.webp`, alt: "HackDavis poster: the mascots on a flight of stairs under the HackDavis wordmark" },
      { src: `${W}/hackdavis-crosswalk.webp`, alt: "HackDavis poster: the mascots waiting at a seaside crosswalk beside a HackDavis signpost" },
    ],
  },
  {
    id: "font-finder",
    caption: "Figma Font Finder Concept",
    cats: ["ai"],
    bg: "#393939",
    slides: [
      { src: `${W}/font-finder.mp4`, alt: "A Figma file with a Find a Font assistant panel suggesting editorial sans serif typefaces", video: true },
    ],
  },
  {
    id: "toggle-canvas",
    caption: "Toggle Canvas",
    note: "Click to play with the prototype!",
    cats: ["ai"],
    href: "https://toggle-canvas.vercel.app/",
    bg: "#f6f6f6",
    slides: [
      { src: `${W}/toggle-canvas.mp4`, alt: "A canvas of toggle switches reading 'To design is to decorate', flipping on and off", video: true },
    ],
  },
  {
    id: "liquid-glass",
    caption: "Liquid Glass Carousel",
    cats: ["ai"],
    bg: "#ffffff",
    bleed: true,
    slides: [
      { src: `${W}/liquid-glass.mp4`, alt: "A carousel of cafe photographs sliding behind a liquid glass lens", video: true },
    ],
  },
  {
    id: "pixel-loader",
    caption: "Pixel Loader",
    cats: ["motion"],
    bg: "#f6f6f6",
    slides: [
      { src: `${W}/pixel-loader.mp4`, alt: "A loading animation: four pixel-cluster diamonds turning in sequence above a caption cycling from Thinking to Generating to Complete", video: true },
    ],
  },
  // Off the wall for now, their files still in public/assets/wall:
  //   komorebi-desktop.webp, komorebi-mobile.webp, video-editing.mp4,
  //   sachacks-*, doze-festival-logo.webp.
];

/* ---------------------------------------------------------------- video */

/**
 * A video that does not exist until it is nearly on screen.
 *
 * Mounting every <video> at once is a dozen requests before the reader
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

/** The art itself, however it is stored. Shared by the tile and the overlay. */
function Art({ slide }: { slide: Slide }) {
  const cls = "dw-art" + (slide.radius ? " is-exact" : "");
  const style = slide.radius ? ({ borderRadius: slide.radius } as React.CSSProperties) : undefined;
  return slide.video ? (
    <LazyVideo key={slide.src} className={cls} src={slide.src} alt={slide.alt} style={style} />
  ) : (
    <img key={slide.src} className={cls} src={slide.src} alt={slide.alt} style={style} draggable={false} />
  );
}

/* ---------------------------------------------------------------- overlay */

/**
 * The piece, opened.
 *
 * It covers the page but NOT the rail: the backdrop starts at
 * --rail-w on the screens that have one, which is why the navigation
 * stays readable beside it instead of being painted over. Below that
 * breakpoint there is no rail and it covers everything.
 *
 * IT IS PORTALLED TO <body>, AND HAS TO BE. The wall sits inside a
 * wrapper with `position: relative; z-index: 1`, which is a stacking
 * context: left in place, this sheet's z-index of 60 would be a rank
 * WITHIN that context, and the whole context would still be painted
 * at 1 -- underneath HakoBot's launcher at 44. Measured: the launcher
 * drew straight through the open sheet. Raising 60 to 6000 would have
 * changed nothing. The portal takes the sheet out to the body, where
 * its number is finally compared against the ones it is meant to beat.
 *
 * The frame advances the set. That is the whole interaction, and the
 * hint under the copy is the only place it is announced -- a piece
 * with one graphic says nothing and does nothing when clicked.
 */
function Detail({ card, onClose }: { card: Card; onClose: () => void }) {
  const [i, setI] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const set = card.slides.length > 1;
  const slide = card.slides[Math.min(i, card.slides.length - 1)];
  const title = card.detail?.title ?? card.caption;
  const meta = card.detail?.type || card.detail?.madeWith;

  // Escape closes, and the page behind must not scroll under the sheet.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("dwm-open");
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      document.body.classList.remove("dwm-open");
    };
  }, [onClose]);

  const next = () => setI((n) => (n + 1) % card.slides.length);

  return createPortal(
    <div
      className="dwm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      // Only the backdrop itself closes; a click that started on the
      // frame or the copy is not a click on the backdrop.
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button ref={closeRef} type="button" className="dwm-x" onClick={onClose} aria-label="Close">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M5 5 L19 19 M19 5 L5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      </button>

      <div className="dwm-col">
        <h2 className="dwm-title">
          <span className="dwm-title-marks" aria-hidden="true">
            {card.cats.map((k) => (
              <Mark key={k} color={CATS[k].color} />
            ))}
          </span>
          <span>{title}</span>
        </h2>

        {card.detail?.body || set ? (
          <p className="dwm-body">
            {card.detail?.body}
            {set ? (
              <>
                {card.detail?.body ? " " : null}
                <span className="dwm-hint">(click the frame to view more)</span>
              </>
            ) : null}
          </p>
        ) : null}

        {set ? (
          <div className="dwm-bar" role="tablist" aria-label="Graphics in this piece">
            {card.slides.map((s, n) => (
              <button
                key={s.src}
                type="button"
                role="tab"
                aria-selected={n === i}
                aria-label={`Graphic ${n + 1} of ${card.slides.length}`}
                className={"dwm-seg" + (n === i ? " is-on" : "")}
                onClick={() => setI(n)}
              />
            ))}
          </div>
        ) : null}

        {/* A set's frame is a real button: it is the control that
            advances the graphic, so it has to be reachable by keyboard
            and announce itself. A single-graphic piece stays a plain
            div -- there is nothing to press. */}
        {set ? (
          <button
            type="button"
            className={"dwm-frame" + (card.bleed ? " is-bleed" : "")}
            style={{ "--bg": card.bg } as React.CSSProperties}
            onClick={next}
            aria-label={`Showing graphic ${i + 1} of ${card.slides.length} — press for the next one`}
          >
            <Art slide={slide} />
          </button>
        ) : (
          <div className={"dwm-frame" + (card.bleed ? " is-bleed" : "")} style={{ "--bg": card.bg } as React.CSSProperties}>
            <Art slide={slide} />
          </div>
        )}

        {meta ? (
          <dl className="dwm-meta">
            {card.detail?.type ? (
              <div>
                <dt>Type</dt>
                <dd>{card.detail.type}</dd>
              </div>
            ) : null}
            {card.detail?.madeWith ? (
              <div>
                <dt>Made With</dt>
                <dd>{card.detail.madeWith}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>
    </div>,
    document.body
  );
}

/* ---------------------------------------------------------------- card */

function Piece({ c, onOpen }: { c: Card; onOpen: (c: Card) => void }) {
  const slide = c.slides[0];
  const tileClass = "dw-tile" + (c.bleed ? " is-bleed" : "");
  const tileStyle = { "--bg": c.bg } as React.CSSProperties;

  return (
    <article className="dw-card">
      {c.href ? (
        // A prototype's square is a link out, as its caption says. It
        // does not also open the overlay -- one square, one thing.
        <div className={tileClass} style={tileStyle}>
          <Art slide={slide} />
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
        </div>
      ) : (
        <button
          type="button"
          className={tileClass}
          style={tileStyle}
          onClick={() => onOpen(c)}
          aria-haspopup="dialog"
          aria-label={`${c.caption} — open`}
        >
          <Art slide={slide} />
        </button>
      )}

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
  const [open, setOpen] = useState<Card | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const cards = useMemo(
    () => (filter === "all" ? CARDS : CARDS.filter((c) => c.cats.includes(filter))),
    [filter]
  );

  const onOpen = useCallback((c: Card) => {
    opener.current = document.activeElement as HTMLElement | null;
    setOpen(c);
  }, []);

  // Put focus back where it came from, so closing does not dump the
  // reader at the top of the page.
  const onClose = useCallback(() => {
    setOpen(null);
    opener.current?.focus?.();
  }, []);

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
            <Piece key={c.id} c={c} onOpen={onOpen} />
          ))}
        </div>
      </div>

      {open ? <Detail key={open.id} card={open} onClose={onClose} /> : null}

      <Lightbox />
    </div>
  );
}
