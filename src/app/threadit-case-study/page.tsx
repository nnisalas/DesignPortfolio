"use client";

import { useState } from "react";
import SubpageHeader from "@/components/SubpageHeader";
import CaseStudySidebar, { type SidebarSection } from "@/components/CaseStudySidebar";
import CaseStudyCarousel from "@/components/CaseStudyCarousel";
import Lightbox from "@/components/Lightbox";
import BeforeAfterToggle from "@/components/BeforeAfterToggle";
import PhoneVideo from "@/components/PhoneVideo";
import MockupVideo from "@/components/MockupVideo";
import CaseStudyVideo from "@/components/CaseStudyVideo";
import SolutionReveal from "@/components/SolutionReveal";

/* SECTION ORDER FOLLOWS THE "Desktop - 4" BOARD, not the page this
   replaced. The board tells one argument in one direction:

     problem -> "The Solution?" -> "How did I shape the solution?"
     -> research -> challenge -> four explorations -> final solution
     -> impact -> outcome -> reflection

   Two consequences worth knowing before editing:

   1. IMPACT MOVED TO THE END. It used to sit third, as "My Impact",
      before the reader knew what the problem was. On the board it is
      the result of the work and it reads after it.
   2. ONE "Design Exploration" BECAME FOUR NUMBERED ONES. The old page
      had Design Exploration, The Pivot and Before Finalizing, which
      were three names for the same activity at three points in the
      page. The board numbers them 01-04.
   3. THE NAV SAYS "Exploration" ONCE. Those four are one stage of the
      story told in four parts, and listing them separately made the
      nav read as twelve stops rather than nine. The entry links to
      01, where the stage starts, and `covers` keeps it lit through
      all four -- see SidebarSection. The page keeps its four headings
      and its four anchors; only the nav collapses. */
const SECTIONS: SidebarSection[] = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "The Problem" },
  { id: "research", label: "Research" },
  { id: "challenge", label: "Challenge" },
  {
    id: "exploration-01",
    label: "Exploration",
    covers: ["exploration-01", "exploration-02", "exploration-03", "exploration-04"],
  },
  { id: "solution", label: "Final Solution" },
  { id: "impact", label: "Impact" },
  { id: "outcome", label: "The Outcome" },
  { id: "reflection", label: "Reflection" },
];

// Every value here is a token from the type system in globals.css. The
// three styles are Label (eyebrow), Headline (h2) and Supporting copy
// (body); sub-headings reuse the body size at the medium weight.
const eyebrow: React.CSSProperties = {
  margin: "0 0 var(--space-label-to-headline)",
  fontFamily: "var(--font-family)",
  fontSize: "var(--label-size)",
  lineHeight: "var(--label-line)",
  fontWeight: "var(--weight-medium)",
  letterSpacing: "var(--label-tracking)",
  color: "var(--color-label)",
};
const h2: React.CSSProperties = {
  margin: "0 0 var(--space-headline-to-body)",
  fontFamily: "var(--font-family)",
  fontSize: "var(--headline-size)",
  lineHeight: "var(--headline-line)",
  fontWeight: "var(--weight-medium)",
  letterSpacing: "var(--headline-tracking)",
  color: "var(--color-headline)",
};
const h3: React.CSSProperties = {
  margin: "0 0 var(--space-headline-to-body)",
  fontFamily: "var(--font-family)",
  fontSize: "var(--body-size)",
  lineHeight: "var(--body-line)",
  fontWeight: "var(--weight-medium)",
  letterSpacing: "var(--body-tracking)",
  color: "var(--color-headline)",
};
const body: React.CSSProperties = {
  margin: "0 0 var(--space-paragraph)",
  fontFamily: "var(--font-family)",
  fontSize: "var(--body-size)",
  lineHeight: "var(--body-line)",
  fontWeight: "var(--weight-regular)",
  letterSpacing: "var(--body-tracking)",
  color: "var(--color-body)",
};
const section: React.CSSProperties = { marginBottom: "var(--space-section)" };
const strong: React.CSSProperties = { color: "var(--color-headline)", fontWeight: "var(--weight-medium)" };

// The pro/con semantics, darkened. The old #3aa864 / #e05b4b were 2.8:1 and
// 3.6:1 on white -- already under AA at the 15-16px they used to run at, and
// the system drops these markers to the 13px Label size, which makes it
// worse rather than better. These are 5.3:1 and 6.1:1.
const POS = "#1f7a46";
const NEG = "#b4342a";

// The spacing scale in globals.css runs 8 / 12 / 16 and then jumps
// straight to 56-88px for a section, so there is no step that says
// "this block is one unit, and the next unit starts here". Everything
// between a paragraph and a section therefore landed on either 16px
// (too tight to separate) or the section gap (too loose to group), and
// the page ended up with more air ABOVE each figure than below it --
// which reads as though the figure belongs to the text underneath.
//
// FIG   the air around a figure, equal on both sides
// GROUP one numbered finding to the next; wider than FIG, short of a section
// CAPTION a figure to the line that captions it -- deliberately the
//         tightest gap on the page, so the pairing is unambiguous
const FIG = "clamp(24px,3.4vw,32px)";
const GROUP = "clamp(34px,4.6vw,44px)";
const CAPTION = "var(--space-headline-to-body)";

/* The verdict mark. aria-hidden because the ✓/✕ is never the whole
   message -- the sentence beside it always says which way it went, so
   announcing "tick" first only doubles it. */
function Mark({ ok, size }: { ok: boolean; size?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ flex: "none", display: "block", width: size ?? "var(--mark-size)", height: size ?? "var(--mark-size)", color: ok ? POS : NEG }}
    >
      {/* Drawn, not typed. These were a filled disc with a white ✓/✕
          character in it; inverted, the mark IS the colour and nothing
          is filled, so the glyph carries the whole shape and a text
          character's own padding and baseline start to show. An SVG
          puts the stroke exactly where the box is. */}
      <svg viewBox="0 0 32 32" width="100%" height="100%" fill="none" focusable="false">
        <circle cx="16" cy="16" r="14.6" stroke="currentColor" strokeWidth="1.8" />
        {ok ? (
          <path d="M10 16.4 14.1 20.4 22 12.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M11.9 11.9 20.1 20.1M20.1 11.9 11.9 20.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
    </span>
  );
}

/* One pay-off weighed in Exploration 04: the screen, then what it won
   and what it cost. The three cards you exported are clean phone
   screens with no text baked in, so unlike the Research slides the
   caption and the verdicts are real text here -- selectable,
   searchable, and readable by a screen reader. */
function Payoff({ title, src, alt, ratio, points }: { title: React.ReactNode; src: string; alt: string; ratio: string; points: { ok: boolean; text: React.ReactNode }[] }) {
  return (
    <div>
      <p style={{ ...eyebrow, color: "var(--color-headline)", textTransform: "none", letterSpacing: 0 }}>{title}</p>
      <img data-lb="1" className="csc-shot csc-shot--narrow" style={{ aspectRatio: ratio, marginBottom: CAPTION }} src={src} alt={alt} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {points.map((p, i) => (
          <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <Mark ok={p.ok} />
            <p style={{ ...body, margin: 0 }}>{p.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Interlude is gone: both interstitials it rendered -- "The
   Solution?" and "How did I shape the solution?" -- are now steps
   inside SolutionReveal, which sets their type itself. */

export default function ThreadItCaseStudy() {
  // One toggle left on the page, in Final Solution. Research's went
  // with the old annotated flow diagrams.
  const [finalAfter, setFinalAfter] = useState(false);

  return (
    /* cs-no-rail hides the site rail for this page and zeroes the
       offset it reserves, which is what shifts the content left. The
       way back out is the "Back to home" link above the section nav. */
    <div className="cs-no-rail" style={{ position: "relative", width: "100%", background: "#ffffff", overflowX: "clip" }}>
      <SubpageHeader />

      {/* No cover banner. The old three-phone render showed screens
          from the finished app before a word of the case study, and
          the board does not open on it -- it opens on the title. The
          recording further down carries the product now. */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", gap: "clamp(36px,5vw,80px)", padding: "clamp(28px,5vw,52px) clamp(22px,6vw,40px) clamp(48px,8vh,72px)" }}>
        <CaseStudySidebar sections={SECTIONS} />

        {/* cs-prose holds running text to the 66ch reading measure while
            the article itself stays 860px for the figures -- see
            --measure-case-text. */}
        <article id="ts-article" className="cs-prose" style={{ minWidth: 0, maxWidth: "var(--measure-case)", flex: "0 1 var(--measure-case)" }}>
          {/* The board opens on the title. The award pill that used to
              sit above it was not on it -- and the win is already
              stated, in full, as The Outcome's heading. */}
          <h1 className="t-headline" style={{ margin: "0 0 var(--space-headline-to-body)" }}>
            Reducing First-Time User Drop-off in Onboarding
          </h1>
          <p style={{ ...body, marginBottom: GROUP }}>
            Accelerated time-to-value from 10 minutes to under 2 minutes
          </p>

          {/* 132px, not 140: at the 640px measure four 140px tracks plus
              three 28px gaps come to 644px, four short, so the row wrapped
              3 + 1 and dropped Skills onto a line of its own. */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(132px,1fr))", gap: "clamp(22px,5vw,30px) clamp(16px,4vw,28px)", marginBottom: FIG }}>
            {[
              { label: "My Role", value: <>Designer<br />(Onboarding Flow)</> },
              { label: "Timeline", value: <>March–June 2026<br />(8 Weeks)</> },
              { label: "Team", value: "4 Designers (including me) + 1 Design Lead" },
              { label: "Skills", value: "Figma, Prototyping, Hi-Fi Design, Usability Testing" },
            ].map((m) => (
              <div key={m.label}>
                {/* A metadata key is not a heading -- these were <h2>s, which
                    put four of them above the page's own section headings. */}
                <p style={{ ...eyebrow, margin: "0 0 var(--space-label-to-headline)" }}>{m.label}</p>
                <p style={{ ...body, margin: 0 }}>{m.value}</p>
              </div>
            ))}
          </div>

          {/* The finished flow, up top, before a word of process. The
              zoom cut is used here rather than the plain one because at
              245px inside the bezel the un-zoomed capture is too small
              to read -- and this is the one frame that has to sell the
              result on its own. */}
          <div style={{ marginBottom: FIG }}>
            {/* The only clip that ships as a WebM. Its phone zooms in
                and back out, so there is no fixed crop or corner that
                could hide the black it was rendered against -- it
                needs a real alpha channel. The mp4 is the fallback
                where that alpha is not decoded. `fill={100}` keeps the
                whole frame visible so the zoom is never clipped. */}
            <MockupVideo
              src="/assets/threadit/hero-full-flow-zoom.webm"
              altSrc="/assets/threadit/hero-full-flow-zoom.mp4"
              label="Screen recording of the finished 8-step onboarding, zooming in as it runs, ending on the Quiet Confidence style archetype and its moodboard"
              radius={0}
              fill={100}
              dataLb
            />
          </div>

          {/* The board's standfirst: what the product is and what part of
              it was mine, before any section starts. */}
          <p style={{ ...body, marginBottom: "var(--space-section)" }}>
            Threadit helps fashion lovers save outfit inspiration that gets lost in their camera roll. I owned the onboarding flow, where I redesigned the{" "}
            <strong style={strong}>First-Time User Experience</strong> to deliver immediate and personalized styling.
          </p>

          <section id="overview" style={section}>
            <p style={eyebrow}>Overview</p>
            {/* THE HEADLINE IS INSIDE THE RECORDING. "Clothes Peek"
                animates the whole Overview card -- the sentence types
                in and the heap of clothes slides up beside it -- so a
                real <h2> next to it showed the line twice, once in each
                typeface. The heading is kept for the document outline
                and for search, visually hidden, and the recording is
                the card. */}
            <h2 className="sr-only">
              Fashion lovers save endless style inspiration, but the images often sit forgotten in camera rolls due to a digital &quot;pile-up.&quot;
            </h2>
            <div className="cs-panel" style={{ marginBottom: FIG }}>
              <CaseStudyVideo
                src="/assets/threadit/overview-closet-peek.mp4"
                label="“Fashion lovers save endless style inspiration, but the images often sit forgotten in camera rolls due to a digital pile-up” — appearing beside a heap of unsorted clothes, shoes and bags"
                /* Writes the headline in once, when the whole card is
                   on screen, and holds on the finished frame. */
                playOnce
                /* The ratio is stated so the panel is the right height
                   before any of the file has arrived. Without it the
                   element has no intrinsic size until metadata lands
                   and the card opens as a ~95px sliver, then jumps. */
                style={{ display: "block", width: "100%", height: "auto", aspectRatio: "1844/854" }}
              />
            </div>
            <p style={{ ...body, marginBottom: 0 }}>When attempting to action these saves, users face psychological friction translating a look that fits onto their own body type and professional styling remains financially inaccessible.</p>
          </section>

          <section id="problem" style={section}>
            <p style={eyebrow}>The Problem</p>
            <h2 style={h2}>Completing the original onboarding flow took over 10 minutes, requiring extensive setup</h2>
            {/* The two numbers are set beside the flow IN the board
                frame, so they are part of the artwork rather than a
                pair of paragraphs under it. */}
            <img data-lb="1" className="csc-shot" style={{ aspectRatio: "1913/1103", marginBottom: CAPTION }} src="/assets/threadit/problem-14-steps.webp" alt="All 14 original onboarding screens laid out in two rows — sign-in, Select Your Gender, three style questions, wardrobe upload, the camera permission and capture screens, feed curation, sizing and a summary — beside two figures: the original onboarding was over 14 steps, and completing a session took over 10 minutes" />
            <p style={{ ...body, marginBottom: 0 }}>This created a high-friction bottleneck: requiring users to invest significant time upfront before experiencing core product value. The product needed rich user data, but asking for it first made onboarding feel tedious and slow.</p>
          </section>

          {/* THE SOLUTION REVEAL. The two interludes and the two claims
              between them used to be four stacked blocks you scrolled
              past. They are now one pinned sequence: the page clears to
              white, "The Solution?" fades up, each mockup rises in with
              its copy and back out, and "How did I shape the solution?"
              lands last and holds until the pin releases into Research.

              No blue card here, unlike everywhere else -- these stand
              on white at roughly twice the size they ran at before,
              because for the length of the pin they ARE the page.

              Degrades to a plain stack without JavaScript and for
              anyone who has asked for reduced motion; see the component. */}
          <div style={{ marginBottom: "var(--space-section)" }}>
            <SolutionReveal
              steps={[
                { id: "sol-title", headline: "The Solution?", cue: true },
                {
                  id: "sol-quiz",
                  src: "/assets/threadit/solution-style-quiz.mp4",
                  label: "Screen recording of the style quiz: the sizing and fit step, with Skip available, leading to Curate my moodboard",
                  title: "Style quiz that helps users understand their fashion identity",
                  copy: "Threadit immediately asks users how they describe their fashion style and goals, which provides the set-up for a personalized moodboard.",
                },
                {
                  id: "sol-moodboard",
                  src: "/assets/threadit/solution-moodboard.mp4",
                  label: "Screen recording of the moodboard being generated: the Quiet Confidence archetype, a palette, outfit pieces and an Outfit Insights note",
                  title: "A curated moodboard that delivers personalized styling value",
                  copy: "Threadit generates a curated moodboard for the user, with new insights that complement their identity.",
                },
                { id: "sol-shape", headline: "How did I shape the solution?" },
              ]}
            />
          </div>

          <section id="research" style={section}>
            <p style={eyebrow}>Research</p>
            <h2 style={h2}>I tested the original flow with 5 users to discover the key friction points that caused most drop-offs</h2>
            <p style={{ ...body, marginBottom: FIG }}>In testing, drop-offs occurred at the extra steps, the camera, and the body questions.</p>

            {/* THE FOUR INSIGHTS ARE ONE SWIPEABLE SET, as on the board,
                where three of them sit outside the page frame beside the
                one that is shown. Stacked, they ran to four full-width
                figures and pushed the challenge a screen and a half down
                the page.

                Each slide is the board frame exported whole, so the
                "Insight #N" label, the ✕ and the tester's words are part
                of the artwork. That is why there is no heading and no
                bullet around them here -- the page would be repeating
                the picture. The words are in each alt instead. */}
            <CaseStudyCarousel label="Testing insights">
              <img data-lb="1" className="csc-shot" style={{ aspectRatio: "1918/1388" }} src="/assets/threadit/insight-1.webp" alt="Insight #1 — the whole 14-screen original onboarding laid out in two rows, under the tester’s words: “Onboarding feels like a lot, what value do I get from completing everything?”" />
              <img data-lb="1" className="csc-shot" style={{ aspectRatio: "1918/1388" }} src="/assets/threadit/insight-2.webp" alt="Insight #2 — the Fashion goals screen with its nine-segment step bar ringed in red, under the tester’s words: “I noticed there’s a lot of steps in the progress bar”" />
              <img data-lb="1" className="csc-shot" style={{ aspectRatio: "1918/1388" }} src="/assets/threadit/insight-3.webp" alt="Insight #3 — the Select Your Gender screen with its Mens and Womens buttons ringed in red, under the tester’s words: “What if there are users that don’t identify as male or female? Have you considered their gender identity?”" />
              <img data-lb="1" className="csc-shot" style={{ aspectRatio: "1918/1388" }} src="/assets/threadit/insight-4.webp" alt="Insight #4 — the camera permission, capture and confirm screens of the simulated closet upload, under the tester’s words: “The camera simulation felt long. Do I have to open my camera and upload every single piece in my closet?”" />
            </CaseStudyCarousel>

            {/* The annotated 14-vs-8 flow diagrams that used to close
                this section are gone: they were the old case study's
                artwork, with the old annotations, and the board does
                not carry them here. The before/after comparison it
                does make lives in Final Solution, where both flows
                actually run. */}
          </section>

          <section id="challenge" style={section}>
            <p style={eyebrow}>Challenge</p>
            <h2 style={h2}>From testing insights, I defined my challenge</h2>
            {/* The question is set between the two models on the board,
                so it is artwork here rather than a <p>. It is in the
                aria-label verbatim, which is what a screen reader and a
                search engine get.

                NO CSS PANEL AROUND IT, and no radius. This export
                carries its own framed card and drop shadow and is pure
                white out to all four edges, so the panel it briefly sat
                in would draw a second border and shadow around the
                baked-in one, and a corner radius would only clip white
                off white. The earlier export had neither: it ended at
                the card, over black, which is what the panel and the
                radius were compensating for. */}
            <div data-lb="1">
              <CaseStudyVideo
                src="/assets/threadit/challenge-hmw.mp4"
                label="How might we deliver immediate, personalized styling value before users finish onboarding? — the question writing on between two cut-out figures in black and white, one pointing across at it"
                /* A statement, not a loop: it makes its point once,
                   when the whole frame is on screen. */
                playOnce
                style={{ display: "block", width: "100%", height: "auto", aspectRatio: "2078/1048" }}
              />
            </div>
          </section>

          <section id="exploration-01" style={section}>
            <p style={eyebrow}>Exploration 01</p>
            <h2 style={h2}>I reworked the step counter into a progress bar that feels faster</h2>
            <p style={{ ...body, marginBottom: FIG }}>I initially considered a numbered step indicator, a standard onboarding pattern that gives a clear sense of structure. I later shifted to a linear progress bar to make progress feel faster.</p>

            {/* The two bars, running. A still of a progress indicator
                cannot show the one property being compared -- how fast
                it appears to move -- which is why the board animates
                them and why the old side-by-side screenshot is gone. */}
            <div className="cs-compare" style={{ marginBottom: FIG }}>
              {[
                { ok: false, name: "Step counter", src: "/assets/threadit/ex01-step-counter.mp4", label: "The segmented step counter filling one notch at a time across nine segments" },
                { ok: true, name: "Linear Progress Bar", src: "/assets/threadit/ex01-progress-bar.mp4", label: "The continuous progress bar sweeping smoothly from empty to full" },
              ].map((o) => (
                <div key={o.name} className="cs-option">
                  <p style={{ ...h3, margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
                    <Mark ok={o.ok} />
                    {o.name}
                  </p>
                  <CaseStudyVideo src={o.src} label={o.label} />
                </div>
              ))}
            </div>
            {/* Source order is neg, pos, neg, pos so the two-column grid
                stacks the rejected pattern down the left and the chosen one
                down the right, and a one-column phone still alternates
                sensibly rather than reading as two separate lists.

                The two columns have to be STATED -- see .cs-compare. This
                was an auto-fit track, which fitted three columns at this
                measure and dealt the fourth point back under the first. */}
            <div className="cs-compare" style={{ marginBottom: FIG }}>
              {[
                { ok: false, text: <>Emphasizes amount of <strong style={{ color: NEG }}>effort needed</strong> rather than <strong style={{ color: NEG }}>progress made</strong>.</> },
                { ok: true, text: <>Communicates <strong style={{ color: POS }}>progress</strong> without prompting users to count remaining steps</> },
                { ok: false, text: <>Sends the wrong psychological signal for a <strong style={{ color: NEG }}>FTUX design</strong> to reduce perceived friction</> },
                { ok: true, text: <>Advances faster, creating momentum so onboarding feels lighter</> },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <Mark ok={item.ok} />
                  <p style={{ ...body, margin: 0 }}>{item.text}</p>
                </div>
              ))}
            </div>

            {/* The trade-off sits in its own tinted panel on the board,
                which is what stops it reading as a fifth bullet. */}
            <div style={{ background: "#f5f5f4", borderRadius: 14, padding: "clamp(18px,3vw,24px)", marginBottom: FIG }}>
              <p style={{ ...body, margin: 0 }}>
                <strong style={strong}>The trade-off:</strong>{" "}
                Without a step count, users can&apos;t see how many steps are left, which can feel open-ended.
              </p>
            </div>

            <img data-lb="1" className="csc-shot" style={{ aspectRatio: "1959/799" }} src="/assets/threadit/ex01-microcopy.webp" alt="The “Your sizing (optional)” step with a Skip link and the note: to offset that, I paired the bar with motivational microcopy and skip options so users can choose to progress onboarding quicker" />
          </section>

          <section id="exploration-02" style={section}>
            <p style={eyebrow}>Exploration 02</p>
            <h2 style={h2}>I shifted from the gender question to a system-focused sizing and fit preference</h2>
            <p style={{ ...body, marginBottom: FIG }}>Asking which clothing sections people shop gives the app the same filtering data without asking about identity. I shifted the gender question into a personalized styling quiz.</p>
            {/* NOT a carousel. The board has two frames here, but they
                are identical copies of one another and there is no dot
                row above them -- one visual duplicated on the canvas,
                not a set to swipe. The recording supersedes the still
                I exported from it. */}
            <div className="cs-panel cs-panel--pad">
              <CaseStudyVideo
                src="/assets/threadit/ex02-quiz-screens.mp4"
                label="The three screens that replaced the gender question, arriving one after another and ending side by side: “Which sections do you shop?” offering Women’s, Men’s and Unisex/Gender-Neutral clothing, then “How do you describe your fashion style?” with Streetwear, Y2K, Gothic and Preppy tiles, then “What are your fashion goals?”"
                /* Runs the three screens through once, when the whole
                   panel is on screen, same as the Overview card. */
                playOnce
                /* The ratio has to be stated: an unloaded <video> has no
                   intrinsic size and falls back to the 300x150 default
                   for replaced elements, which opens the panel as a
                   sliver that jumps once the metadata lands. The radius
                   is the clip's own ~15px corner, against its 1910x1124,
                   so the black corners stay clipped at any width. */
                style={{ display: "block", width: "100%", height: "auto", aspectRatio: "1910/1124", borderRadius: "0.79% / 1.33%" }}
              />
            </div>
          </section>

          <section id="exploration-03" style={section}>
            <p style={eyebrow}>Exploration 03</p>
            <h2 style={h2}>I refined the camera simulation and introduced proactive error-prevention guardrails</h2>
            <p style={{ ...body, marginBottom: FIG }}>Uploading every piece of clothing one photo at a time was the slowest part of onboarding. I added lighting tips to show what a good photo looks like up front, cutting frustrating retakes.</p>
            <img data-lb="1" className="csc-shot" style={{ aspectRatio: "1987/1207" }} src="/assets/threadit/ex03.webp" alt="Before and after: the Upload Photo and Looks Good? camera screens on the left, an arrow, and on the right the Build your closet screen carrying a Lighting Tips card that marks a Clear Light example with a green tick and Dark/Dim and Glare examples with red crosses, plus a Skip for now link" />
          </section>

          <section id="exploration-04" style={section}>
            <p style={eyebrow}>Exploration 04</p>
            <h2 style={h2}>I replaced a summary screen with a style payoff that answers &ldquo;what value do I get?&rdquo;</h2>
            <p style={{ ...body, marginBottom: FIG }}>The original flow ended by repeating users&apos; answers back to them. I explored two pay-off screens: an AR try-on and a style moodboard.</p>

            {/* Three slides, matching the board's three dots: what the
                flow used to end on, then each pay-off considered. The AR
                idea is not a detour from the moodboard -- it is the
                option the moodboard beat, so they belong in one set.
                Each frame already carries its own caption and its own
                ✓/✕ verdicts, so nothing is written around them. */}
            <CaseStudyCarousel label="Pay-off screens explored" slide="min(100%, 617px)">
              <Payoff
                title="Original completed screen"
                src="/assets/threadit/ex04-card-original.webp"
                ratio="1348/1228"
                alt="The “You’re Set!” summary screen, listing the user’s current style, direction, fashion goals, app curation and sizing preferences back to them above a Start Your Discovery button"
                points={[
                  { ok: true, text: "Confirms what users entered before onboarding ends" },
                  { ok: false, text: <>The screen gives no <strong style={strong}>value or reason</strong> to stay on the app</> },
                ]}
              />
              <Payoff
                title="Explored: Augmented Reality (AR) try-on"
                src="/assets/threadit/ex04-card-ar.webp"
                ratio="1348/1228"
                alt="A Preview an Outfit camera screen with a body silhouette centred in the frame and a row of garment swatches above the shutter"
                points={[
                  { ok: true, text: <>A virtual body where you can <strong style={strong}>visualize clothes</strong> on yourself</> },
                  { ok: false, text: <><strong style={strong}>3 of 5</strong> testers hesitated at seeing their body rendered, which amplifies body-image concerns</> },
                ]}
              />
              <Payoff
                /* The one that won, so it is labelled "Chosen:" rather
                   than "Explored:" like the two beside it, and that
                   label is the page's only use of --weight-bold: it has
                   to read as heavier than the 500 the other two titles
                   already sit at. */
                title={<><strong style={{ fontWeight: "var(--weight-bold)" }}>Chosen:</strong> Style archetype moodboard</>}
                src="/assets/threadit/ex04-card-moodboard.webp"
                ratio="1348/1228"
                alt="“Your style reads as… Quiet Confidence”, with a saved moodboard of pieces, a four-swatch colour palette and an Outfit Insights note suggesting a warm-tone accent"
                points={[
                  { ok: true, text: <>Provides personalized <strong style={strong}>outfit and style</strong> suggestions</> },
                  { ok: true, text: <>Turns quiz answers into something new: <strong style={strong}>a style name</strong>, <strong style={strong}>color palette</strong>, and <strong style={strong}>outfit ideas</strong></> },
                  { ok: true, text: <>Reflects the user&apos;s <strong style={strong}>fashion style</strong> rather than their body type</> },
                ]}
              />
            </CaseStudyCarousel>
            {/* No trade-off note here. The board states one only in
                Exploration 01; the one that used to close this section
                was written for the old page. */}
          </section>

          <section id="solution" style={section}>
            {/* Matches the sidebar's "Final Solution" exactly -- the nav
                and the heading it jumps to should not use two names. */}
            <p style={eyebrow}>Final Solution</p>
            <h2 style={{ ...h2, marginBottom: FIG }}>I refined the original flow and reduced the amount of steps from 14 to 8</h2>

            {/* BOTH SIDES PLAY. Before is the original flow, the same
                recording the Problem section opens on; After is the
                rebuilt one the board's final frame shows. A still on
                either side would make the 10-minutes-to-2 claim
                something you have to take on trust. */}
            <BeforeAfterToggle beforeLabel="Before (14 Steps)" afterLabel="After (8 Steps)" after={finalAfter} onChange={setFinalAfter} />
            {finalAfter ? (
              <MockupVideo src="/assets/threadit/final-full-flow.mp4" label="Screen recording of the rebuilt 8-step onboarding running end to end, finishing on the style archetype and moodboard" dataLb />
            ) : (
              <PhoneVideo src="/assets/onboarding-welcome.mp4" label="Screen recording of the original 14-step onboarding, with the closet import step" dataLb />
            )}
            <p style={{ ...eyebrow, margin: `${CAPTION} 0 0`, textAlign: "center" }}>
              {finalAfter ? "The rebuilt onboarding flow" : "The original onboarding flow"}
            </p>
          </section>

          <section id="impact" style={section}>
            <p style={eyebrow}>Impact</p>
            <h2 style={h2}>First-time users now reach a personal style moodboard in under 2 minutes</h2>
            <p style={{ ...body, marginBottom: FIG }}>Timing the new flow with the original 5 testers, it provided almost immediate app value to first-time users. Testers particularly noted:</p>

            <div className="cs-quotes" style={{ marginBottom: 0 }}>
              {[
                "It’s cool that the app gives you ideas to personalize your fashion options!",
                "I like that you refined the gender question into a general styling quiz",
                "8 steps feels a lot more manageable than having to go through all 14",
              ].map((q, i) => (
                <figure key={i} className="cs-quote">
                  <p style={{ ...eyebrow, margin: "0 0 10px" }}>Quote #{i + 1}</p>
                  <blockquote style={{ ...body, margin: 0 }}>{`“${q}”`}</blockquote>
                </figure>
              ))}
            </div>

            {/* The Result / How I measured it cards are gone with the
                rest of the off-board copy. Both figures they carried
                are already on the page: the subtitle states the
                10-to-2 change, and the heading above states what
                users now reach. */}
          </section>

          <section id="outcome" style={section}>
            <p style={eyebrow}>The Outcome</p>
            <h2 style={h2}>Our team won 1st place in Design Interactive cohort (judged by LinkedIn and ServiceNow leads)</h2>
            {/* The first sentence used to repeat the heading above it
                almost word for word. Only the detail the heading does
                not already carry is left. */}
            <p style={{ ...body, marginBottom: FIG }}>At presentation night we presented our prototype in a slide deck, and the judges commended our storytelling.</p>
            <img data-lb="1" src="/assets/slots/ts-team-photo.webp" alt="The ThreadIt team on stage at Design Interactive cohort presentation night" style={{ display: "block", height: "auto", width: "100%", aspectRatio: "3/2", borderRadius: 14, objectFit: "cover", marginBottom: GROUP }} />

            {/* One paragraph, as on the board. It was split into a
                heading and two paragraphs for the old page; the board
                runs the thank-yous together and has no heading here. */}
            <p style={{ ...body, marginBottom: 0 }}>
              Thank you to my wonderful team: Jared Martinez, Grace Asuncion, Emily Wu, Sidney Heng (Design Lead) and Juliana Viado (Product Designer, Leela), our industry mentor! Thank you to Chris Ota (Staff Product Designer, LinkedIn), Ken Skistimas (Director of UX, ServiceNow), and Aditi Jain (UI Designer, Computrition) for their feedback on presentation night!
            </p>
          </section>

          <section id="reflection" style={{ marginBottom: 8 }}>
            <p style={eyebrow}>Reflection &amp; Takeaways</p>
            <h2 style={h2}>I learned that reducing early drop-offs in onboarding requires shorter set up and should provide user value</h2>
            <p style={body}>To deliver unique value propositions and retain user attention, it&rsquo;s important to ensure the onboarding experience should not take long.</p>
            {/* The {" "} before <strong> is deliberate: a JSX text chunk that
                carries HTML entities and ends at a newline loses its leading
                space, which is what once shipped "testingfor onboarding". */}
            <p style={{ ...body, marginBottom: 0 }}>
              A well-designed onboarding experience is the crucial{" "}
              <strong style={strong}>&ldquo;make or break&rdquo;</strong> moment for users before they decide to stay on the app.
            </p>
            {/* The "what should the user understand, decide, or do
                differently" line and the whole "If I had more time"
                block were written for the old page -- the board's
                Reflection ends on the make-or-break sentence. */}
          </section>
        </article>
      </div>

      <Lightbox />
    </div>
  );
}
