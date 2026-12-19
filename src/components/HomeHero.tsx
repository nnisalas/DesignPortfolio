import RevealText from "./RevealText";

/* The plain text hero that replaced the train-window scene.

   HeroVisuals.tsx -- the scroll-driven carriage, the city passing the
   window, the clouds and the pixel-trail play area, about a thousand
   lines of it -- is untouched on disk and simply not mounted any more,
   the same arrangement PixelIntro and CustomCursor are already in. To
   bring it back: import it in src/app/page.tsx and render it in place of
   this component. Nothing here depends on it being gone. */
export default function HomeHero() {
  return (
    // Padding lives in globals.css (.home-hero), not inline: under the
    // rail breakpoint the sticky top bar sits directly above this
    // headline and needs more clear air than it does beside the rail,
    // and that is a media query's job.
    <section className="home-col home-hero">
      <RevealText
        tag="h1"
        trigger="load"
        variant="lines"
        stagger={0.08}
        style={{
          margin: 0,
          fontFamily: "var(--font-family)",
          /* Size and leading are NOT set here. The home headline runs
             smaller and tighter than --display-size, to the board's
             32/37 -- see .home-hero h1 in globals.css. An inline value
             would win over that rule. */
          fontWeight: "var(--weight-medium)",
          letterSpacing: "var(--display-tracking)",
          color: "var(--color-headline)",
        }}
      >
        Product Designer for consumer and social products. I use psychology and user research to find where people hesitate, then design flows that get them to value faster.
      </RevealText>

      {/* The two meta lines read as one block, so they sit a line apart
          rather than a paragraph apart -- 12px, the headline-to-body
          step, not the 16px between paragraphs. */}
      <RevealText
        tag="p"
        className="t-body"
        trigger="load"
        variant="words"
        stagger={0.03}
        style={{ margin: "clamp(18px,2.4vh,26px) 0 0" }}
      >
        5th year Design &amp; Psychology @ UC Davis • Campus Leader @ Figma
      </RevealText>
      <RevealText
        tag="p"
        className="t-body"
        trigger="load"
        variant="words"
        stagger={0.03}
        style={{ margin: "2px 0 0" }}
      >
        Seeking 2027 internships and early-career roles in consumer, social, and creative tools
      </RevealText>
    </section>
  );
}
