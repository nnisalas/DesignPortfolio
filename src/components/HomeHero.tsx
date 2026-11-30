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
    <section className="page-col" style={{ padding: "clamp(40px,7vh,86px) 0 clamp(34px,5vh,56px)" }}>
      <RevealText
        tag="h1"
        trigger="load"
        variant="lines"
        stagger={0.08}
        style={{
          margin: 0,
          fontFamily: "var(--font-family)",
          fontSize: "var(--display-size)",
          lineHeight: "var(--display-line)",
          fontWeight: "var(--weight-medium)",
          letterSpacing: "var(--display-tracking)",
          color: "var(--color-headline)",
        }}
      >
        Product Designer crafting behavior-driven digital experiences through interaction design, visual design, and psychology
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
        Seeking 2027 Early Career &amp; Internship roles in consumer and creator tech
      </RevealText>
    </section>
  );
}
