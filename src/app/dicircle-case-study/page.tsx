"use client";

import SubpageHeader from "@/components/SubpageHeader";
import CaseStudySidebar, { type SidebarSection } from "@/components/CaseStudySidebar";
import CaseStudyCarousel from "@/components/CaseStudyCarousel";
import Lightbox from "@/components/Lightbox";
import CaseStudyVideo from "@/components/CaseStudyVideo";
import SolutionReveal from "@/components/SolutionReveal";

/* SECTION ORDER FOLLOWS THE "Desktop - 5" BOARD, not the page this
   replaced. As with ThreadIt, the board tells one argument in one
   direction:

     problem -> "The Solution?" -> research -> insights -> challenge
     -> four explorations -> impact -> outcome -> thanks -> reflection

   Three consequences worth knowing before editing:

   1. OVERVIEW, MY CONTRIBUTIONS AND KEY ARTIFACTS ARE GONE. All three
      sat above The Problem and spent the top of the page summarising
      work the reader had not met yet -- Key Artifacts in particular
      showed all three finished flows before the problem was stated,
      which is the ending told first. The board opens on the title and
      goes straight to the problem. What those sections said that is
      still load-bearing (the role, the team, the brief) is in the
      metadata row and the standfirst.
   2. THE SOLUTION PREVIEW IS NOW TWO STEPS, NOT FOUR. The board shows
      two pay-offs here -- approachability signals, and managing the
      connections that follow. The request sheet and the guided prompts
      moved down into Exploration 02 and 04, where the reasoning for
      them lives, rather than being spent twice.
   3. REFLECTION ENDS THE PAGE. It used to sit before The Outcome, so
      the case study closed on an award rather than on what was learned.

   STILL NEEDED FROM FIGMA: the three Exploration 01 iteration cards.
   The board draws them as three separate profile-card mockups; the
   only exports on disk (dc-profile-before/after) are the old wide
   two-up comparison, which is a different figure. The three slides
   below carry their real text and a marked empty slot for the art --
   see ITERATIONS. */
const SECTIONS: SidebarSection[] = [
  { id: "problem", label: "The Problem" },
  { id: "research", label: "Research" },
  { id: "insights", label: "Insights" },
  { id: "challenge", label: "The Challenge" },
  {
    id: "design-decisions",
    label: "Explorations",
    covers: ["design-decisions", "exploration-01", "exploration-02", "exploration-03", "exploration-04"],
  },
  { id: "impact", label: "Impact" },
  { id: "outcome", label: "The Outcome" },
  { id: "reflection", label: "Reflection" },
];

// Shares ThreadIt's type scale and section rhythm so the two case studies
// read as one system.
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

// See the note on the same pair in the ThreadIt page: the originals were
// under AA on white, and the Label size makes that worse, not better.
const POS = "#1f7a46";
const NEG = "#b4342a";

// The same three steps the ThreadIt page runs on, so the two case studies
// group identically. The scale in globals.css goes 8 / 12 / 16 and then
// jumps to 56-88px for a section, with nothing in between.
//   FIG     air around a figure, equal above and below
//   GROUP   one numbered moment to the next: wider than FIG, short of a section
//   CAPTION a figure to the line that reads it -- the tightest gap on the
//           page on purpose, so the pairing is unambiguous
const FIG = "clamp(24px,3.4vw,32px)";
const GROUP = "clamp(34px,4.6vw,44px)";
const CAPTION = "var(--space-headline-to-body)";

/* The verdict mark, drawn rather than typed -- see the identical
   component on the ThreadIt page for why. aria-hidden because the
   sentence beside it always says which way it went. */
function Mark({ ok, size }: { ok: boolean; size?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ flex: "none", display: "block", width: size ?? "var(--mark-size)", height: size ?? "var(--mark-size)", color: ok ? POS : NEG }}
    >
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

/** A verdict line: the mark, then the sentence that carries it. */
function Point({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
      <Mark ok={ok} />
      <p style={{ ...body, margin: 0 }}>{children}</p>
    </div>
  );
}

/**
 * A desktop screen recording in its own card.
 *
 * di.circle is a desktop product, so there is no phone bezel to put
 * these in -- the card IS the frame. `ratio` is stated at every call
 * site so the card reserves its height before a byte of the file has
 * arrived; without it the element has no intrinsic size until metadata
 * lands and everything below it jumps when it does.
 */
function DeskVideo({ src, label, ratio, playOnce, holdAt }: { src: string; label: string; ratio: string; playOnce?: boolean; holdAt?: number }) {
  return (
    <div className="cs-panel" data-lb="1">
      <CaseStudyVideo
        src={src}
        label={label}
        playOnce={playOnce}
        holdAt={holdAt}
        style={{ display: "block", width: "100%", height: "auto", aspectRatio: ratio }}
      />
    </div>
  );
}

/** A full-width case-study image. data-lb opens it in the Lightbox, which is
 *  how these wide annotated diagrams stay readable in a phone-width column. */
function Figure({ src, alt, mb = FIG, radius = 0 }: { src: string; alt: string; mb?: number | string; radius?: number }) {
  return <img data-lb="1" src={src} alt={alt} style={{ display: "block", width: "100%", height: "auto", marginTop: FIG, marginBottom: mb, borderRadius: radius }} />;
}

/**
 * The aside that qualifies a decision -- "Trade-off", "Consideration".
 *
 * Grey and unshadowed, unlike .cs-panel: a panel on this page holds a
 * figure and sits in the figure column, and these are prose about the
 * figure above them. Making them look like one more card would put
 * them on the same footing as the work they comment on.
 */
function Note({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="cs-note">
      <p style={{ ...body, margin: 0 }}>
        <strong style={strong}>{label}:</strong> {children}
      </p>
    </div>
  );
}

/** One of the four research themes.
 *
 *  The mark is a drawn path, not the typeface's own quote glyph:
 *  Figtree sets &ldquo; as two slanted bars, where the board's mark is
 *  a blocky 66 with a rounded top-left and a foot stepping out to the
 *  right. The outline below was measured off the export, one glyph
 *  36x72 with a 10 gap, so the pair is 82 wide. */
const QUOTE_GLYPH =
  "M23 0 C10.3 0, 0 10.7, 0 24 L0 71 L35 71 L35 40 L16 40 L16 20 L25 20 L25 0 Z";

function Quote({ children }: { children: React.ReactNode }) {
  return (
    <figure className="dc-quote">
      <svg className="dc-quote-mark" viewBox="0 0 82 72" fill="currentColor" aria-hidden="true">
        <path d={QUOTE_GLYPH} />
        <path d={QUOTE_GLYPH} transform="translate(46 0)" />
      </svg>
      <p>{children}</p>
    </figure>
  );
}

/** EXPLORATION 01's three iterations, each its own exported card. */
const ITERATIONS: { title: string; chosen?: boolean; src: string; alt: string; points: { ok: boolean; text: string }[] }[] = [
  {
    title: "Iteration 01",
    src: "/assets/dicircle/iter-01.webp",
    alt: "The first profile card: Miley Woods, Interaction Designer @ Meta, with Guest Speaker, Design System and UI Design chips and a Connect button",
    points: [
      { ok: true, text: "Chips with relevant area of expertise" },
      { ok: false, text: "No sign this person wants to be contacted" },
      { ok: false, text: "No clear signal when the professional was last active" },
    ],
  },
  {
    title: "Iteration 02",
    src: "/assets/dicircle/iter-02.webp",
    alt: "The second profile card, adding an Open to Chat chip, a 2 Common Interests chip, a location, an Alumni tag and a last-active line, still with a single Connect button",
    points: [
      { ok: true, text: "Clear recent activity signal" },
      { ok: true, text: "Added an “Open to Chat” chip to show clear contact signal" },
      { ok: true, text: "Shared interests give an easy reason to connect" },
      { ok: false, text: "Testers felt connecting right away added pressure" },
    ],
  },
  {
    title: "Iteration 03",
    chosen: true,
    src: "/assets/dicircle/iter-03.webp",
    alt: "The chosen profile card, splitting the one action into a Send Request button and a View Profile button beneath it",
    points: [
      { ok: true, text: "Added “View Profile” so students can learn more before deciding to connect" },
      { ok: true, text: "Changed “Connect” to “Send Request,” which feels like asking, not committing" },
    ],
  },
];

/** The measurement plan, as a real table rather than a flat export. */
const METRICS: { stage: string; signal: string }[] = [
  { stage: "Evaluating a profile", signal: "Profile views that become requests (%)" },
  { stage: "Connecting with a professional", signal: "Request acceptance rate" },
  { stage: "Starting a conversation", signal: "First message within 7 days (%)" },
  { stage: "Maintaining the relationship", signal: "Conversations with a reply and follow-up (%)" },
  { stage: "Overall", signal: "Self-reported confidence after reaching out (1–5)" },
];

export default function DiCircleCaseStudy() {
  return (
    /* cs-no-rail hides the site rail for this page and zeroes the offset
       it reserves, as on ThreadIt. The way back out is the "Back to home"
       link above the section nav. */
    <div className="cs-no-rail" style={{ position: "relative", width: "100%", background: "#ffffff", overflowX: "clip" }}>
      <SubpageHeader />

      {/* No cover banner. The board opens on the title, and the recording
          below the metadata row carries the product. */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", gap: "clamp(36px,5vw,80px)", padding: "clamp(28px,5vw,52px) clamp(22px,6vw,40px) clamp(48px,8vh,72px)" }}>
        <CaseStudySidebar sections={SECTIONS} />

        {/* cs-prose holds running text to the 66ch reading measure while
            the article itself stays 860px for the figures. */}
        <article id="ts-article" className="cs-prose" style={{ minWidth: 0, maxWidth: "var(--measure-case)", flex: "0 1 var(--measure-case)" }}>
          <h1 className="t-headline" style={{ margin: "0 0 var(--space-headline-to-body)" }}>
            DI.Circle: Lowering the psychological barrier to starting and maintaining professional relationships
          </h1>
          <p style={{ ...body, marginBottom: GROUP }}>
            Redesigning student-to-professional outreach through insights from 8 usability tests
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(132px,1fr))", gap: "clamp(22px,5vw,30px) clamp(16px,4vw,28px)", marginBottom: FIG }}>
            {[
              { label: "My Role", value: <>Designer<br />(Connections Flow)</> },
              { label: "Timeline", value: <>Oct – Dec 2025<br />(8 Weeks)</> },
              { label: "Team", value: "3 Designers + 1 Design Lead" },
              { label: "Skills", value: "Figma, Figjam, Prototyping, User Interviews" },
            ].map((m) => (
              <div key={m.label}>
                {/* A metadata key is not a heading -- these were <h2>s. */}
                <p style={{ ...eyebrow, margin: "0 0 var(--space-label-to-headline)" }}>{m.label}</p>
                <p style={{ ...body, margin: 0 }}>{m.value}</p>
              </div>
            ))}
          </div>

          {/* The finished flow, up top, before a word of process -- the
              same move ThreadIt makes. It plays inside the board's
              decorated frame rather than a plain card: the frame is the
              export itself, used as the stage's background, so the
              flower motifs land exactly where they were drawn instead
              of being approximated in CSS. */}
          <div className="dc-stage" data-lb="1" style={{ marginBottom: FIG }}>
            <CaseStudyVideo
              src="/assets/dicircle/hero-connect-flow.mp4"
              label="Screen recording of the di.circle Community Hub: browsing professional profiles, reading their approachability signals and sending a connect request"
              style={{ display: "block", width: "100%", height: "auto", aspectRatio: "1512 / 982" }}
            />
          </div>

          <p style={{ ...body, marginBottom: "var(--space-section)" }}>
            DI.Circle helps bridge the intimidation gap between students connecting with their professional network. I owned the{" "}
            <strong style={strong}>connection requests, connection management, and messaging flows</strong>.
          </p>

          <section id="problem" style={section}>
            <p style={eyebrow}>The Problem</p>
            {/* THE HEADLINE IS INSIDE THE RECORDING, which sets the line
                beside the pile of unsent drafts. A real <h2> next to it
                showed the sentence twice, once in each typeface -- the
                same thing ThreadIt's Overview card does. The heading is
                kept for the document outline and for search, and
                hidden; the recording is the headline. */}
            <h2 className="sr-only">Students have a wide access of professional networks, but often feel intimidated to reach out to them</h2>
            <div style={{ marginBottom: FIG }}>
              <DeskVideo
                src="/assets/dicircle/problem.mp4"
                label="Unsent drafts and unopened profiles piling up: Pending Requests (12), Last Active (5 months ago), Messages Sent (30), and half-written openers such as “Hey my name is… should I say that?” and “I hope they respond to me…”"
                ratio="1916 / 854"
                /* Runs once and holds on the finished pile. Looped, the
                   notes kept flying back in behind the paragraph that
                   explains them -- a statement turning into a twitch in
                   the corner of the eye. */
                playOnce
                holdAt={7}
              />
            </div>
            <p style={{ ...body, marginBottom: 0 }}>
              When trying to start a conversation, students are met with intimidation and uncertainty. Profiles often lack signals of approachability, or students are unsure of the first step to reach out. This leads to potential connections becoming a pile of unopened profiles and unsent messages.
            </p>
          </section>

          {/* THE SOLUTION PREVIEW, scroll-pinned, as on ThreadIt: the
              three pay-offs the board shows here, between the problem
              and the research that shaped them.

              `stacked` is the one departure from ThreadIt's version.
              Its steps put a tall phone beside its copy, which works
              because a phone leaves half the stage empty. These are
              landscape desktop recordings, so beside the copy they got
              a little over half the width they need -- the recording
              is the point, and it has to be the full stage. The copy
              goes underneath, centred, per the reference. */}
          <div style={{ marginBottom: "var(--space-section)" }}>
            <SolutionReveal
              variant="desktop"
              stacked
              decor
              steps={[
                { id: "sol-title", headline: "The Solution?", cue: true, clovers: true },
                {
                  id: "sol-signals",
                  src: "/assets/dicircle/solution-signals.mp4",
                  ratio: "1252 / 814",
                  label: "The Community Hub's profile cards gaining approachability signals: Open to Chat, common interests, View Profile and last-active status",
                  title: "Profiles with approachability signals",
                  copy: "Profiles contain signals that give students context (such as common interests or relevant disciplines)",
                },
                {
                  id: "sol-manage",
                  src: "/assets/dicircle/solution-manage.mp4",
                  ratio: "1512 / 982",
                  label: "Screen recording of My Connections: connection cards filtered by status and by group, each showing where the relationship stands",
                  title: "Students can manage their connections",
                  copy: "Once a connection has been made, students can manage and filter their connections with ease",
                },
                {
                  id: "sol-prompts",
                  src: "/assets/dicircle/ex04-guided-prompts.mp4",
                  ratio: "1512 / 1016",
                  label: "Screen recording of the messaging screen offering guiding questions for a first message, which the student edits and sends",
                  title: "Students can maintain their connection through conversations",
                  copy: "Students can message their connections, with guided prompts for first-time conversations",
                },
                { id: "sol-shape", headline: "How did I shape the solution?" },
              ]}
            />
          </div>

          <section id="research" style={section}>
            <p style={eyebrow}>Research</p>
            <h2 style={h2}>I interviewed 11 college students to find where they hesitated most in reaching out</h2>
            <p style={{ ...body, marginBottom: FIG }}>
              Most students faced intimidation around reaching out, uncertainty about how to start a conversation, and difficulty maintaining relationships. That created friction between finding the right person and building a genuine connection.
            </p>

            <div className="dc-quotes">
              <Quote>I don&apos;t know if they&apos;re <strong style={strong}>willing</strong> to talk to me</Quote>
              <Quote>I want to <strong style={strong}>know more</strong> about them</Quote>
              <Quote>I&apos;m not sure <strong style={strong}>how to start</strong> a conversation</Quote>
              <Quote>Conversations should feel <strong style={strong}>less shallow</strong></Quote>
            </div>
            <p className="t-label cs-caption" style={{ margin: `${CAPTION} 0 0` }}>
              4 Key themes gathered
            </p>
          </section>

          <section id="insights" style={section}>
            <p style={eyebrow}>Insights</p>
            <h2 style={h2}>I mapped out where most drop-offs occurred in a student&apos;s connection journey</h2>
            <p style={{ ...body, marginBottom: FIG }}>
              The highest-friction moments occurred around evaluating whether to reach out, initiating the connection, and knowing what to do afterward.
            </p>
            <DeskVideo
              src="/assets/dicircle/insights-journey.mp4"
              label="The Student Connection Journey: 01 Finding a professional, 02 Evaluating a profile, 03 Starting a conversation, 04 Maintaining the relationship — with drop-offs marked between evaluating a profile and starting a conversation"
              ratio="1918 / 1084"
              playOnce
            />
          </section>

          <section id="challenge" style={section}>
            <p style={eyebrow}>The Challenge</p>
            <h2 style={h2}>Through research insights and mapping the student journey, I defined the challenge</h2>
            {/* The How Might We is inside the recording, which writes it
                in. A real <h3> beside it showed the line twice, once in
                each typeface -- so the heading is kept for the document
                outline and for search, and hidden. */}
            <h3 className="sr-only">How might we make professional relationships easier to start and maintain?</h3>
            <DeskVideo
              src="/assets/dicircle/challenge-hmw.mp4"
              label="“How might we make professional relationships easier to start and maintain?”"
              ratio="1918 / 888"
              playOnce
            />
          </section>

          <section id="design-decisions" style={{ marginBottom: GROUP }}>
            <p style={eyebrow}>Design Decisions</p>
            <h2 style={h2}>8 usability tests showed where students hesitated before reaching out</h2>
            <p style={{ ...body, marginBottom: 0 }}>
              Each exploration shows my first design iterations, what testers did or said, and what I refined afterwards.
            </p>
          </section>

          <section id="exploration-01" style={{ marginBottom: GROUP }}>
            <p style={eyebrow}>Exploration 01</p>
            <h2 style={h2}>I added clear contact and active signals to profile cards</h2>
            <p style={{ ...body, marginBottom: FIG }}>
              Students said profiles showed no sign the person was active or wanted to be contacted. Over three iterations, I added availability and activity signals, then gave students a way to learn more before deciding to connect.
            </p>

            {/* The three iterations are one swipeable set, as on the
                board, where the third sits outside the page frame beside
                the two that are shown. */}
            <CaseStudyCarousel label="Profile card iterations" slide="min(100%, 384px)">
              {ITERATIONS.map((it) => (
                <div key={it.title}>
                  <p style={{ ...eyebrow, color: "var(--color-headline)", textTransform: "none", letterSpacing: 0 }}>
                    {it.chosen ? <><strong style={strong}>(Chosen)</strong> {it.title}</> : it.title}
                  </p>
                  {/* The cards' own export is 988x1236 and already
                      carries its frame and shadow, so it is shown whole
                      at its real ratio rather than cropped to a common
                      box -- `contain` would letterbox it and `cover`
                      would cut the button off the bottom of the tallest
                      one. */}
                  <img data-lb="1" className="dc-iter-shot" style={{ aspectRatio: "988 / 1236", marginBottom: CAPTION }} src={it.src} alt={it.alt} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {it.points.map((p, i) => (
                      <Point key={i} ok={p.ok}>{p.text}</Point>
                    ))}
                  </div>
                </div>
              ))}
            </CaseStudyCarousel>
          </section>

          <section id="exploration-02" style={{ marginBottom: GROUP }}>
            <p style={eyebrow}>Exploration 02</p>
            <h2 style={h2}>I replaced instant connecting with a request that explains why</h2>
            <p style={{ ...body, marginBottom: FIG }}>
              The full profile helped students get to know someone first, but they still wanted more control over how they reached out. I added a request step where they can explain why they&apos;d like to connect.
            </p>
            <DeskVideo
              src="/assets/dicircle/ex02-send-request.mp4"
              label="Screen recording of sending a connect request: opening Miley Woods' full profile, choosing a reason to connect, adding an optional note and sending"
              ratio="1890 / 1108"
            />
            <p className="t-label cs-caption" style={{ margin: `${CAPTION} 0 ${FIG}` }}>
              Once the full profile is evaluated, students can send a request
            </p>
            <Note label="Trade-off">
              While sending a request added an extra step, it made reaching out feel safer by easing the pressure of connecting right away.
            </Note>
          </section>

          <section id="exploration-03" style={{ marginBottom: GROUP }}>
            <p style={eyebrow}>Exploration 03</p>
            <h2 style={h2}>I made relationship states visible after connecting through connection management</h2>
            <p style={{ ...body, marginBottom: FIG }}>
              After connecting, students couldn&apos;t tell where things stood, so I added relationship states. I designed a management flow where users can view current connections and filters to find the right profile.
            </p>
            <DeskVideo
              src="/assets/dicircle/ex03-connection-management.mp4"
              label="Screen recording of My Connections: filtering by All Connections, Students, Alumni and Professionals, with each card showing its relationship state"
              ratio="1890 / 1108"
            />
          </section>

          <section id="exploration-04" style={section}>
            <p style={eyebrow}>Exploration 04</p>
            <h2 style={h2}>To start and maintain conversations, I introduced guided prompts</h2>
            <p style={{ ...body, marginBottom: FIG }}>
              The original messaging experience left a blank message field, yet students didn&apos;t know how to start a conversation. I introduced guided conversation prompts to give an actionable starting point.
            </p>

            <CaseStudyCarousel label="Messaging before and after guided prompts">
              <div>
                <img data-lb="1" className="csc-shot" style={{ aspectRatio: "1600 / 1092", marginBottom: CAPTION }} src="/assets/dicircle/messaging-before.webp" alt="The original messaging screen: a conversation list beside an empty thread reading “Start your first conversation!” above a blank message field" />
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <Point ok>A centralized flow where students can message other professionals</Point>
                  <Point ok={false}>The screen left users with a blank message field</Point>
                </div>
              </div>
              <div>
                <div className="dc-shot-frame" data-lb="1" style={{ marginBottom: CAPTION }}>
                  <CaseStudyVideo
                    src="/assets/dicircle/ex04-guided-prompts.mp4"
                    label="Screen recording of the messaging screen offering guiding questions for a first message, which the student edits and sends"
                    style={{ aspectRatio: "1512 / 1016" }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <Point ok>Optional prompts give users a starting point to help start their first conversation</Point>
                </div>
              </div>
            </CaseStudyCarousel>

            <div style={{ marginTop: FIG }}>
              <Note label="Consideration">
                The same guided prompts can lead to professionals getting the same opener constantly. Prompts are optional, editable, and based on shared interests, so messages still feel personal.
              </Note>
            </div>
          </section>

          <section id="impact" style={section}>
            <p style={eyebrow}>Impact</p>
            <h2 style={h2}>I made reaching out feel less intimidating at every step of the connection journey</h2>
            <p style={{ ...body, marginBottom: FIG }}>
              In testing, students moved through the new flow with less hesitation at the four points where they&apos;d stalled before. As a prototype, there was no live usage data, so here&apos;s how I&apos;d measure success next:
            </p>

            {/* A real table, not the baked export: the rows are the
                argument, and as pixels they were unsearchable, unreadable
                to a screen reader and illegible on a phone. */}
            <div className="cs-panel cs-panel--pad" style={{ marginBottom: FIG }}>
              <table className="dc-metrics">
                <caption style={{ ...h3, textAlign: "left", marginBottom: FIG }}>How I would measure success metrics:</caption>
                <thead>
                  <tr>
                    <th scope="col" className="dc-metrics-num"><span className="sr-only">Number</span></th>
                    <th scope="col">Stage</th>
                    <th scope="col">Signals I&apos;d track</th>
                  </tr>
                </thead>
                <tbody>
                  {METRICS.map((m, i) => (
                    <tr key={m.stage}>
                      <td className="dc-metrics-num">{String(i + 1).padStart(2, "0")}.</td>
                      <th scope="row">{m.stage}</th>
                      <td className="dc-metrics-signal">{m.signal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p style={{ ...body, marginBottom: 0 }}>
              Success means a conversation that gets a reply. I&apos;d watch acceptance rate as a guardrail, so a drop in raw requests from the new evaluation step isn&apos;t mistaken for a failure.
            </p>
          </section>

          <section id="outcome" style={section}>
            <p style={eyebrow}>The Outcome</p>
            <h2 style={h2}>Our team won Audience Choice in Design Interactive cohort</h2>
            <p style={body}>
              During Design Interactive&apos;s cohort presentation night, we presented our solution and prototype to our audience and won Audience Choice!
            </p>
            {/* The one unframed figure: a photograph, whose export bakes
                only a 12px corner (4px once scaled). It takes the page's
                radius. */}
            <Figure src="/assets/dc-outcome-team.webp" alt="The four-person di.circle team holding their Audience Choice certificates in front of a screen showing the di.circle presentation" mb={0} radius={18} />
          </section>

          <section id="thanks" style={section}>
            <p style={eyebrow}>Gratitude &amp; Special Thanks</p>
            <h2 style={h2}>Thank you to my wonderful design team!</h2>
            <p style={{ ...body, marginBottom: 0 }}>
              Thank you to my teammates Alyse Cho and Vyvyan Tran, and to our design lead Joanne Cai for mentoring us through the sprint.
            </p>
          </section>

          <section id="reflection" style={{ marginBottom: 8 }}>
            <p style={eyebrow}>Reflections &amp; Next Steps</p>
            <h2 style={h2}>Psychological friction can be the barrier to completing steps</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Bullet>
                Testing showed that students needed guidance and confidence before taking a step in reaching out. An experience in reaching out should feel easier, not harder.
              </Bullet>
              <Bullet>
                Rather than just asking myself <strong style={strong}>&ldquo;What should the user do?&rdquo;</strong>, I also ask,{" "}
                <strong style={strong}>&ldquo;What does the user need to understand or feel confident about before they&apos;re ready to complete an action?&rdquo;</strong>
              </Bullet>
            </div>
          </section>
        </article>
      </div>

      <Lightbox />
    </div>
  );
}

/** The triangle bullet the reflection list runs on. */
function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      <svg viewBox="0 0 12 14" width="11" height="13" style={{ flex: "none", marginTop: 6 }} aria-hidden="true">
        <path d="M1 0 L11 7 L1 14 Z" fill="var(--color-headline)" />
      </svg>
      <p style={{ ...body, margin: 0 }}>{children}</p>
    </div>
  );
}
