import Link from "next/link";
import CaseStudyVideo from "./CaseStudyVideo";
import RevealText from "./RevealText";

/* THE WORK GRID.

   Two across on a desktop, one down a phone, drawn from the "Desktop -
   40" board. Each card is a label row (who and when on the left, what
   kind of work on the right), a thumbnail, then the title and the
   result underneath -- so the grid can be skimmed by thumbnail or read
   straight down a column.

   Measured off the board at 1440: a 1026px content column holding two
   500px cards with a 26px gutter, and thumbnails of 500x354. Those are
   carried here as ratios rather than pixels, so the proportion holds at
   any width: see .workgrid and --wg-thumb in globals.css. */

/** The site's pixel mark: four squares in a ring, centre empty.
 *
 *  Drawn rather than pulled from /assets/px-*.webp, because only the
 *  green one of those is saved upright -- the rest are the same mark
 *  turned 45 degrees, and straightening them in CSS would tip each
 *  little square onto its corner along with the arrangement. The
 *  colours are the ones sampled off the board, which are the site's
 *  own; blue reads lighter than the others there because its source
 *  asset carries 71% alpha, so that value is baked in here. */
function PixelMark({ color }: { color: string }) {
  return (
    <svg className="wg-px" viewBox="0 0 3 3" fill={color} aria-hidden="true">
      <rect x="1.04" y="0.04" width="0.92" height="0.92" rx="0.07" />
      <rect x="0.04" y="1.04" width="0.92" height="0.92" rx="0.07" />
      <rect x="2.04" y="1.04" width="0.92" height="0.92" rx="0.07" />
      <rect x="1.04" y="2.04" width="0.92" height="0.92" rx="0.07" />
    </svg>
  );
}

type Card = {
  /** Omitted while a case study is still being written -- see Bike Kitchen. */
  href?: string;
  org: string;
  kind: string;
  title: string;
  subtitle: string;
  thumb: React.ReactNode;
};

const CARDS: Card[] = [
  {
    href: "/threadit-case-study",
    org: "Design Interactive (2026)",
    kind: "B2C • Mobile",
    title: "Threadit: Reducing First-Time User Drop-off in Onboarding",
    subtitle: "Accelerating time-to-value from 10 minutes to 2 minutes",
    /* The case study's own hero clip. It was rendered on the card's
       blue at 1600x1018, so it fills a 500x354 thumbnail edge to edge
       and loses about a tenth of its width to the crop -- well inside
       the margin the phone keeps around itself for the whole zoom. */
    thumb: (
      <div className="wg-shot wg-shot--threadit">
        <CaseStudyVideo
          src="/assets/threadit/hero-card.mp4"
          label="Screen recording of the finished Threadit onboarding, ending on the Quiet Confidence style archetype and its moodboard"
        />
      </div>
    ),
  },
  {
    href: "/dicircle-case-study",
    org: "Design Interactive (2025)",
    kind: "Social/Community • Desktop",
    title: "DI.circle: Lowering the psychological barrier to starting and maintaining professional relationships",
    subtitle: "Redesigning student-to-professional outreach through insights from 8 usability tests",
    /* The clover frame, BUILT HERE rather than taken from
       frame-decorated.webp. That image bakes in its own card, corner
       and shadow at a 1.555 ratio, so dropping it into a 1.412
       thumbnail left the di.circle card's edges sitting a few pixels
       off Threadit's. Composed from the two clover files instead, the
       card is the same .wg-shot every other thumbnail uses, so the
       two line up by construction. */
    thumb: (
      <div className="wg-shot">
        <div className="wg-frame">
          <img className="wg-clover wg-clover--cool" src="/assets/dicircle/clover-cool.webp" alt="" aria-hidden="true" />
          <img className="wg-clover wg-clover--warm" src="/assets/dicircle/clover-warm.webp" alt="" aria-hidden="true" />
          <CaseStudyVideo
            src="/assets/dicircle/thumb-manage-connections.mp4"
            label="Screen recording of the di.circle Community Hub: filtering the network and sending a connection request"
          />
        </div>
      </div>
    ),
  },
  {
    href: "/triceratops-case-study",
    org: "UC Davis (2026)",
    kind: "Community • Design Systems • Shipped",
    title: "Triceratops: Establishing a 0-to-1 design system for a club's first website",
    subtitle: "Built 12 components for a site that drove 36% of the club's new Discord joins",
    thumb: (
      <div className="wg-shot">
        <img
          src="/assets/cover-triceratops.webp"
          alt="The Triceratops Club site homepage on its green card, showing the hero banner and the Our Mission section"
        />
      </div>
    ),
  },
  {
    org: "SF Bike Kitchen (2026)",
    kind: "Non-Profit • Design Systems",
    title: "SF Bike Kitchen: Rebuilding a nonprofit's website from design system to code",
    subtitle: "Currently in-progress! Check back for the case study soon :)",
    thumb: (
      <div className="wg-shot wg-shot--soon">
        <p className="wg-soon">Coming Soon!</p>
        <div className="wg-px-row">
          <PixelMark color="#8aba69" />
          <PixelMark color="#efc94f" />
          <PixelMark color="#77bbed" />
          <PixelMark color="#f3a739" />
        </div>
      </div>
    ),
  },
];

function CardBody({ c }: { c: Card }) {
  return (
    <>
      {/* Not RevealText: two short runs on one line, and splitting them
          into words would let the right-hand one wrap mid-animation. */}
      <div className="wg-meta t-label">
        <span>{c.org}</span>
        <span>{c.kind}</span>
      </div>
      <div className="wg-thumb">
        {c.thumb}
        {c.href ? <div className="work-card-overlay" aria-hidden="true" /> : null}
      </div>
      <RevealText tag="h3" className="wg-title" trigger="scroll" variant="lines" stagger={0.08}>
        {c.title}
      </RevealText>
      <RevealText tag="p" className="wg-sub" trigger="scroll" variant="lines" stagger={0.06}>
        {c.subtitle}
      </RevealText>
    </>
  );
}

export default function WorkCards() {
  return (
    <section id="work" className="home-col workgrid-sect">
      <div className="workgrid">
        {CARDS.map((c) =>
          c.href ? (
            <Link
              key={c.title}
              href={c.href}
              data-cursor="view"
              className="wg-card work-card-trigger work-card-link"
            >
              <CardBody c={c} />
              {/* Touch devices never fire :hover, so the overlay above is
                  invisible there and this takes its place. */}
              <p className="work-card-cta">
                View case study
                <span className="wc-arrow" aria-hidden="true">
                  →
                </span>
              </p>
            </Link>
          ) : (
            /* Not a link and not a button: there is nowhere to go yet,
               and a dead control is worse than plain text. */
            <article key={c.title} className="wg-card wg-card--soon">
              <CardBody c={c} />
            </article>
          )
        )}
      </div>
    </section>
  );
}
