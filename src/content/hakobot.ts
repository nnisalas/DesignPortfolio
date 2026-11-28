/* =============================================================
   HakoBot — the answer bank
   =============================================================

   THIS IS THE FILE TO EDIT. Everything HakoBot can say lives here
   as plain strings. Rewrite any answer, add an entry, delete one —
   no component code needs to change.

   Every answer below was drafted from copy already published on
   this site (the About Me page, the scroll-highlight intro, the
   work cards and the footer). Nothing here is invented, so it is
   all safe to say to a recruiter — but it is written in a first
   draft of your voice, so make it properly yours.

   ---- how an entry works -------------------------------------

     {
       id:  "design-story",          // unique; used to avoid repeating chips
       q:   "Hey, what's your design story?",   // the chip label, and the
                                                // text echoed in the orange
                                                // bubble when it is tapped
       a:   ["first paragraph", "second paragraph"],  // one string = one
                                                      // paragraph in the reply
       keywords: ["design story", "background"],      // see below
     }

   ---- keywords -----------------------------------------------

   These are what a TYPED question is matched against.

     • A multi-word keyword ("design story") is a phrase match and
       is weighted heavily — it only scores if the whole phrase
       appears in what the visitor typed.
     • A single-word keyword ("background") scores on its own but
       counts for less.

   Add the words a stranger would actually use, not the words you
   would use. If a question keeps falling through to the fallback,
   adding one keyword here is the fix.

   ---- the two tabs -------------------------------------------

     DESIGN  → "About Design": you as a designer.
     NATHAN  → "About Nathan": you as a person.

   A typed question searches the open tab first, then the other
   one, so a visitor on "About Design" who asks about food still
   gets a real answer instead of the fallback.
   ============================================================= */

/** A photo shown under an answer. Every one of these is already on the
 *  site somewhere -- the About Me snippets, the work cards -- so the bot
 *  is showing you the same things, not a second set to keep in sync. */
export type Shot = {
  src: string;
  alt: string;
  caption: string;
};

export type Entry = {
  id: string;
  q: string;
  a: string[];
  keywords: string[];
  /** Optional photos, shown under the reply once it has finished typing.
   *  Two or more become a swipeable strip; one fills the bubble. */
  shots?: Shot[];
  /** Width ÷ height of this entry's photos, so the strip crops nothing.
   *  The About Me snapshots are all 5:6, which is the default; the work
   *  covers and the wide group shots set their own. */
  shotAr?: number;
};

/* ---------------- About Design ---------------- */

export const DESIGN: Entry[] = [
  {
    id: "design-story",
    q: "Hey, what's your design story?",
    a: [
      "Great question! To summarize…I was originally studying animation and illustration…but some things changed…",
      "After I transferred from community college and did some exploring I discovered UI/UX design at UC Davis! My first ever project was a Craigslist redesign…but in hindsight it was pretty bad.",
      "But even with that first time experience, I love how I was able to use my creative side and combine it with problem solving!",
    ],
    keywords: [
      "design story",
      "your story",
      "get into design",
      "got into design",
      "start designing",
      "background",
      "journey",
      "origin",
      "animation",
      "illustration",
    ],
  },
  {
    id: "grounding",
    q: "How do you ground your design decisions?",
    a: [
      "Research first, always! I lean on systems thinking to turn messy problems into something intuitive — grounded in research, interaction design, and behavioral psychology.",
      "I'm especially interested in how people actually think, behave, and interact with the products around them. I take those observations and use them to craft streamlined experiences, rather than designing from taste alone.",
      "On di.circle that meant 8 usability tests before I touched the redesign. Studying Psychology alongside design is a big part of why I work this way!",
    ],
    keywords: [
      "ground your design",
      "design decisions",
      "decision making",
      "justify",
      "research",
      "usability",
      "testing",
      "psychology",
      "systems thinking",
      "data",
      "evidence",
      "rationale",
    ],
  },
  {
    id: "process",
    q: "What's your design process like?",
    a: [
      "I start by understanding the behavior, not the screen! That usually means research and usability tests until I can describe the actual problem in one sentence.",
      "From there it's flows and systems before polish — I'd rather get the structure right and then make it feel good. Design systems are a big part of that for me, so the work stays consistent once other people pick it up.",
      "Then I test again. The Threadit onboarding went from 10 minutes to under 2 because of that loop, not because of one clever screen!",
    ],
    keywords: [
      "design process",
      "your process",
      "how do you work",
      // "your workflow", not "workflow": the bare word matched the token
      // "work" by prefix, so "are you open to remote work" and "do you
      // want to work at a startup" were both answered with the process.
      "your workflow",
      "approach",
      "methodology",
      "steps",
      "wireframe",
      "prototype",
    ],
  },
  {
    id: "projects",
    q: "What projects should I look at?",
    a: [
      "Three on here right now!",
      "Threadit — reducing first-time user drop-offs in onboarding. I got time-to-value from 10 minutes down to under 2. (B2C, fashion, mobile.)",
      "di.circle — lowering the psychological barrier to starting professional relationships, redesigning student-to-professional outreach off the back of 8 usability tests. (SaaS, interaction design, desktop.)",
      "Triceratops Club — improving recruitment for a student community club. It shipped, and drew 790 site visits and 36% of the club's Discord invite joins.",
    ],
    keywords: [
      "projects",
      "case study",
      "case studies",
      // Phrases, not a bare "work": that one word was eating "is your
      // work accessible", "how do you work with engineers" and "how
      // would you know if a design worked", and answering all three
      // with the same three-line project summary.
      // Not a bare "your work" either -- it swallowed "is your work
      // accessible". Every phrase here has to be an ASK to see it.
      "see your work",
      "can i see your work",
      "look at your work",
      "show me your work",
      "work have you done",
      "portfolio",
      "threadit",
      "dicircle",
      "di circle",
      "triceratops",
      "what should i look at",
      "best work",
    ],
    shotAr: 1.39,
    shots: [
      {
        src: "/assets/cover-threadit.webp",
        alt: "A neatly organized closet of hanging clothes, shoes, and storage bins",
        caption: "Threadit",
      },
      {
        src: "/assets/cover-dicircle.webp",
        alt: "The di.circle My Connections screen, showing community member cards with their relationship states",
        caption: "di.circle",
      },
      {
        src: "/assets/cover-triceratops.webp",
        alt: "The Triceratops Club site homepage, showing the hero banner and Our Mission section",
        caption: "Triceratops Club",
      },
    ],
  },
  {
    id: "collab",
    q: "How do you work with PMs and engineers?",
    a: [
      "Cross-functionally, and as early as I can! Right now I'm Creative Director and Design Lead at HackDavis, where I direct the early product mapping, goals, and competitive research for my design team.",
      "I talk to the dev lead before anything gets designed — goals, technical constraints, deadlines — so we're not discovering a limitation three screens in. My PM equivalents have mostly been design mentors, and the rhythm is the same either way: agree on what we're solving before anyone opens Figma.",
    ],
    keywords: [
      "work with engineers",
      "work with developers",
      "work with pms",
      "work with a pm",
      "work with product managers",
      "cross functional",
      "crossfunctional",
      "collaborate",
      "collaboration",
      "engineers",
      "developers",
      "stakeholders",
      "product manager",
      "pms",
      "pm",
    ],
  },
  {
    id: "handoff",
    q: "How do you hand off to developers?",
    a: [
      "I treat handoff as a conversation, not a delivery! It keeps going after the files are sent, and it usually means another round of iteration once the first questions come back.",
      "At HackDavis I had my designers annotate the specific interactions and what each one actually does, so nothing has to be guessed at. I also had the team build design system components and assets with usage cases — so what gets handed over isn't just screens, it's the pieces to rebuild them.",
    ],
    keywords: [
      "hand off",
      "handoff",
      "hand it off",
      "dev handoff",
      "developer handoff",
      "annotate",
      "annotation",
      "annotations",
      "redlines",
      "specs",
      "spec",
      "documentation for developers",
    ],
  },
  {
    id: "design-systems",
    q: "What's your experience with design systems?",
    a: [
      "Growing, and it's become one of my favorite parts of the job — most recently as Design Systems Lead on the Triceratops Club site, building a 0 → 1 UI kit six designers worked from.",
      "When I'm making components and variants I keep tying them back to the research and the project goal, with my team in the loop, so the system stays a tool and not a museum.",
      "Then I document the usage cases — color, type styles, when to reach for what. That's the part that actually keeps it consistent once other people start building from it.",
    ],
    keywords: [
      "design system",
      "design systems",
      "ui kit",
      "component library",
      "components",
      "variants",
      "tokens",
      "consistency",
      "reusable",
      "pattern library",
    ],
    shotAr: 1.21,
    shots: [
      {
        src: "/assets/tri-uikit.webp",
        alt: "The Triceratops UI kit: desktop button styles, a typography scale for desktop and mobile, and the color palette",
        caption: "The Triceratops UI kit",
      },
    ],
  },
  {
    id: "accessibility",
    q: "Do you design for accessibility?",
    a: [
      "WCAG AA as my baseline, always.",
      "And I start it well before color. In early wireframing I'm mapping flows and navigation so the structure itself is accessible — tap targets big enough to actually hit, a logical order to move through, nothing that only works if you can see it.",
    ],
    keywords: [
      "accessibility",
      "accessible",
      "a11y",
      "wcag",
      "screen reader",
      "color contrast",
      "tap target",
      "tap targets",
      "inclusive design",
      "disabilities",
    ],
  },
  {
    id: "mobile-desktop",
    q: "How do you design for mobile vs desktop?",
    a: [
      "Mobile-first, because the constraint is useful! Starting small forces me to decide what actually matters on a screen instead of fitting everything on it.",
      "On mobile I design for quick, focused tasks — no density, no clutter, nobody should open a screen and get hit with everything at once. Desktop gives me room to lean into denser information and data, but the accessibility thinking doesn't get to relax just because there's more space.",
    ],
    keywords: [
      "mobile vs desktop",
      "mobile first",
      "mobile",
      "desktop",
      "responsive",
      "breakpoints",
      "small screen",
      "screen sizes",
      "app vs web",
    ],
  },
  {
    id: "type-color",
    q: "How do you approach type and color?",
    a: [
      "My favorite part of any project, genuinely!",
      "Typography is how I build hierarchy — a consistent type scale, real contrast between the weights — so someone can scan a page and find the thing that matters without reading all of it.",
      "Color I keep simple and functional, because too many colors and nothing reads. I use semantic tokens for things like alerts and primary CTAs, so the color is telling you where to look and what to click rather than just decorating.",
    ],
    keywords: [
      "type and color",
      "typography",
      "typeface",
      "typefaces",
      "fonts",
      "font",
      "type scale",
      // Just "color", never "colors" too: a keyword and its own plural
      // both score on one typed word, and the double count was beating
      // the accessibility entry's "color contrast" phrase. Prefix
      // matching already catches the plural on its own.
      "color",
      "colour",
      "palette",
      "hierarchy",
      "visual hierarchy",
      "semantic tokens",
    ],
  },
  {
    id: "metrics",
    q: "How do you measure success?",
    a: [
      "Honestly? I haven't had hands-on experience measuring live metrics yet — so here's how I'd go about it.",
      "I'd align with the PM, the stakeholders and my design team on what success even means before exploring any solutions, not after. Then pick the measure that matches the actual goal: task completion rate for a flow, conversion for something like a simplified onboarding.",
      "There's a worked version of this in the di.circle case study — a metric per design moment, since it was a cohort prototype with no live usage data to point at.",
    ],
    keywords: [
      "measure success",
      "how do you measure",
      "measure impact",
      "metrics",
      "metric",
      "kpi",
      "kpis",
      "success",
      "measurement",
      "track results",
      "north star",
      // Normalisation turns "A/B" into "a b", and the single letters are
      // then dropped as too short -- so this has to be a phrase.
      "a b test",
      "split test",
      "if it worked",
      "design worked",
      "know it worked",
    ],
  },
  {
    id: "code",
    q: "Do you code?",
    a: [
      "Not by hand! But I have a solid grasp of HTML, CSS, and how frontend components are structured.",
      "Mostly that shows up as not handing developers something unbuildable. I know why responsive layouts matter, I keep my files organized, and I try to make sure what I design is realistic to actually build.",
      "This site is the exception — I built it, with AI doing the typing.",
    ],
    keywords: [
      "do you code",
      "can you code",
      "write code",
      "html",
      "css",
      "javascript",
      "frontend",
      "front end",
      "coding",
      "technical",
      "developer yourself",
    ],
  },
  {
    id: "tools",
    q: "What are your favorite tools?",
    a: [
      "Figma, first and always — I'm a Figma Campus Leader at UC Davis, so I spend a LOT of time in it. Miro when I need to think messy before I think neatly.",
      "I've also been expanding my toolkit with AI, using it to bring fun ideas and personal projects to life and to explore new ways to design and prototype. This whole portfolio is one of those experiments!",
    ],
    keywords: [
      "favorite tools",
      "what tools",
      "tools",
      "software",
      "figma",
      "miro",
      "stack",
      "apps you use",
      "prototyping tool",
    ],
  },
  {
    id: "ai",
    q: "How do you use AI in your work?",
    a: [
      "As a way to build, mostly! I've recently expanded my toolkit with AI and use it to bring fun ideas and personal projects to life while exploring new ways to design and prototype.",
      "It's let me take ideas further than a static mockup — this site, and the little experiments scattered through it, came out of that. I still do the thinking; AI just shortens the distance between an idea and something I can actually click.",
    ],
    keywords: [
      "ai",
      "artificial intelligence",
      "llm",
      "chatgpt",
      "claude",
      "vibe coding",
      "prototype with ai",
      "how do you build",
    ],
  },
  {
    id: "leading",
    q: "Have you led other designers?",
    a: [
      "Yes, and it's honestly my favorite part!",
      "At Design Interactive I co-lead a 60-member program, teaching and mentoring beginner designers in UI/UX and Figma fundamentals through weekly workshops.",
      "At HackDavis I'm Creative Director and Design Lead, mentoring design directors through structured syncs to get ready for UC Davis' annual hackathon. And as a Figma Campus Leader I plan and host events with my co-leads to bring design education and resources to students.",
    ],
    keywords: [
      "led other designers",
      "leadership",
      "lead",
      "mentor",
      "mentoring",
      "teaching",
      "teach",
      "manage",
      "team",
      "workshops",
      "hackdavis",
      "design interactive",
    ],
    shotAr: 1,
    shots: [
      {
        src: "/assets/about/di-workshop.webp",
        alt: "Nathan and his co-lead Alyse running a workshop from the front of a classroom",
        caption: "Leading a workshop with my co-lead (Alyse)!",
      },
    ],
  },
  {
    id: "role",
    q: "What kind of role are you looking for?",
    a: [
      "UI/UX and product design — and I'm open to both internships and early-career roles.",
      "If you're excited about thoughtful, behavior-driven design and building things that make an impact, let's connect — I'd love to talk.",
    ],
    keywords: [
      "role",
      "looking for",
      "hiring",
      "job",
      "full time",
      "fulltime",
      "internship",
      "available",
      "opportunity",
      "position",
      "work with you",
      "hire",
    ],
  },
  {
    id: "graduation",
    q: "When do you graduate?",
    a: [
      "2027! I'm at UC Davis finishing UI/UX Design and Psychology.",
      "I'm looking at both internships and early-career roles, so my timing is pretty flexible — if something lines up sooner, let's talk.",
    ],
    keywords: [
      "when do you graduate",
      "graduate",
      "graduating",
      "graduation",
      "class of",
      "2027",
      "finish school",
      "when can you start",
      "start date",
      // No "timeline": it caught the bare word "time" by prefix, so
      // "tell me about a time you were wrong" was answered with a
      // graduation year.
    ],
  },
  {
    id: "relocation",
    q: "Would you relocate?",
    a: [
      "Yes — anywhere in the US!",
      "SF is home and I'm up at Davis for school, but I'm not tied to the Bay for the right team. Happy to go where the interesting work is.",
    ],
    keywords: [
      "relocate",
      "relocating",
      "relocation",
      "willing to move",
      "would you move",
      "move for a job",
      "open to moving",
      "where would you work",
      "can you work in",
      "able to work in",
    ],
  },
];

/* ---------------- About Nathan ---------------- */

export const NATHAN: Entry[] = [
  {
    id: "outside",
    q: "What do you like outside of design?",
    a: [
      "Food and cafes, easily! I genuinely believe food + cafes are the best thing to experience in life. Psst… you can follow me on Beli, I'm @HakoBako.",
      "I also believe having fun with friends is the best thing to experience in life. And listening to music is the best thing to experience in life. I'm aware that's three bests — I stand by all of them!",
    ],
    keywords: [
      "outside of design",
      "outside design",
      "hobbies",
      "hobby",
      "free time",
      "interests",
      "besides design",
      // Apostrophes are stripped before matching, so this is "you're".
      "when youre not designing",
    ],
    shots: [
      {
        src: "/assets/about/fun-3.webp",
        alt: "Friends posing at a garden and outside a cafe called JANDii",
        caption: "Cafe hopping!",
      },
      {
        src: "/assets/about/food-1.webp",
        alt: "Two bento boxes and iced drinks on a red picnic blanket",
        caption: "Komeya No Bento in SF!",
      },
    ],
  },
  {
    id: "fun",
    q: "What do you do for fun?",
    a: [
      "Mahjong! I love mahjong. Cafe hopping with friends. And photobooths — anyone? Always photobooths.",
      "Most of my favorite weekends are some combination of all three, honestly.",
    ],
    keywords: [
      "for fun",
      "fun",
      "mahjong",
      "photobooth",
      "photobooths",
      "cafe hopping",
      "weekend",
      "games",
      "play",
    ],
    // In the order the answer names them, so the photos read as the
    // sentence rather than as a gallery bolted underneath it.
    shots: [
      {
        src: "/assets/about/fun-2.webp",
        alt: "A mahjong wall built up on a wooden table mid-game",
        caption: "I love mahjong!",
      },
      {
        src: "/assets/about/fun-3.webp",
        alt: "Friends posing at a garden and outside a cafe called JANDii",
        caption: "Cafe hopping!",
      },
      {
        src: "/assets/about/fun-1.webp",
        alt: "A six-frame photobooth strip of friends piling in with props",
        caption: "Photobooths anyone?",
      },
    ],
  },
  {
    id: "from",
    q: "Where are you from?",
    a: [
      "San Francisco — born and raised! I'm up at UC Davis for school, but SF is home.",
      "It's also why most of my food recommendations are stubbornly Bay Area.",
    ],
    keywords: [
      "where are you from",
      "from",
      "based",
      "live",
      "location",
      "city",
      "san francisco",
      "sf",
      "bay area",
      "hometown",
      // "relocate" moved to the `relocation` entry: "where are you from"
      // and "would you move" are different questions with different
      // answers, and this entry only answers the first one.
    ],
  },
  {
    id: "studying",
    q: "What are you studying?",
    a: [
      "UI/UX Design and Psychology at UC Davis — I'm in my 5th year.",
      "The Psychology half is not a side quest, by the way. It's most of why I care so much about how people actually behave rather than how we assume they will!",
    ],
    keywords: [
      "studying",
      "study",
      "school",
      "major",
      "college",
      "university",
      "uc davis",
      "davis",
      "degree",
      "student",
      // "graduate" deliberately lives on the `graduation` entry instead:
      // "when do you graduate" was being answered with the major and the
      // year in school, never with the date the asker wanted.
      // A phrase, not a bare "year": that caught "what year is it" and
      // answered it with a degree, which is exactly the kind of
      // confidently-wrong reply the fallback exists to prevent.
      "year are you",
    ],
  },
  {
    id: "food",
    q: "Where are your favorite places to eat?",
    a: [
      "A few I keep sending people to: Komeya No Bento in SF, Marnee Thai in SF, and U:Dessert Story in SF and Berkeley!",
      "There are more on the About Me page under Life Snippets — and the full running list is on my Beli, @HakoBako.",
    ],
    keywords: [
      "favorite places to eat",
      "places to eat",
      "food",
      "eat",
      "restaurant",
      "restaurants",
      "cafe",
      "cafes",
      "coffee",
      "dessert",
      "recommendations",
      "beli",
    ],
    // The same three places the answer names, in the same order.
    shots: [
      {
        src: "/assets/about/food-1.webp",
        alt: "Two bento boxes and iced drinks on a red picnic blanket",
        caption: "Komeya No Bento in SF!",
      },
      {
        src: "/assets/about/food-2.webp",
        alt: "A spread of Thai dishes — noodles, curry and broccoli beef — across a table",
        caption: "Marnee Thai in SF!",
      },
      {
        src: "/assets/about/food-3.webp",
        alt: "Two bingsu desserts on brass trays, one mango and one ube",
        caption: "U:Dessert Story in SF & Berkeley!",
      },
    ],
  },
  {
    id: "music",
    q: "What music are you into?",
    a: [
      "Always something playing! I keep my current favorite plays on the About Me page — have a look under Life Snippets, in the Music tab.",
      "It updates as my taste wanders, which is often.",
    ],
    keywords: [
      "music",
      "listening",
      "listen",
      "songs",
      "song",
      "spotify",
      "playlist",
      "artist",
      "band",
    ],
  },
  {
    id: "communities",
    q: "What communities are you part of?",
    a: [
      "Three, and they've shaped most of my time at Davis!",
      "Design Interactive — I co-lead a 60-member program teaching beginner designers UI/UX and Figma fundamentals. Genuinely the best design community ever.",
      "Figma @ UCD — I'm a Figma Campus Leader, planning events with my co-leads to bring design education and resources to students.",
      "HackDavis — Creative Director and Design Lead for UC Davis' annual hackathon.",
    ],
    keywords: [
      "communities",
      "community",
      "clubs",
      "club",
      "involved",
      "extracurricular",
      "design interactive",
      "figma campus",
      "hackdavis",
      "organizations",
    ],
    shotAr: 2.77,
    shots: [
      {
        src: "/assets/about/di-community.webp",
        alt: "The whole Design Interactive cohort filling a lecture room, making a heart shape with their hands",
        caption: "The best design community ever",
      },
      {
        src: "/assets/about/figma-fof.webp",
        alt: "A room full of students at the Friends of Figma x Figma @ UCD event",
        caption: "Friends of Figma x Figma @ UCD!",
      },
      {
        src: "/assets/about/hd-group.webp",
        alt: "The full HackDavis organizing team on stage under a balloon arch",
        caption: "HackDavis — stay tuned for 2027!",
      },
    ],
  },
  {
    id: "name",
    q: "Why are you called HakoBot?",
    a: [
      "Because I'm @HakoBako basically everywhere — Beli, the internet generally — so HakoBot felt like the obvious name for a small version of me that answers questions.",
      "I'm the pixel guy, if that wasn't clear from the rest of this site.",
    ],
    keywords: [
      "hakobot",
      "hakobako",
      "your name",
      "called",
      "why hako",
      "username",
      // "your handle", not "handle": the bare word answered "how do you
      // handle ambiguity" and "how do you handle feedback" with the
      // story behind the bot's name.
      "your handle",
      "who are you",
      /* Deliberately NOT "what are you": it is a prefix of "what are you
         studying", "what are you working on", "what are you looking for"
         — it would swallow half the bank. */
    ],
  },
  {
    id: "contact",
    q: "How can I get in touch?",
    a: [
      "Please do! Easiest is email: nnisalas710@gmail.com.",
      "I'm also on LinkedIn, and my resume is linked in the top nav. If you're excited about thoughtful, behavior-driven design, let's connect!",
    ],
    keywords: [
      "get in touch",
      "contact",
      "reach you",
      "email",
      "linkedin",
      "resume",
      "cv",
      "connect",
      "hire you",
      "message you",
    ],
  },
];

/* ---------------- the fallback ---------------- */

/** Shown when a typed question doesn't match anything well enough. */
export const FALLBACK = [
  "Ooh, that one's not in my head yet! I only know what Nathan's taught me so far.",
  "Try one of these, or email him directly at nnisalas710@gmail.com — he's much better at this than I am.",
];

export const WELCOME = {
  title: "Welcome, I'm HakoBot!",
  subtitle: "Here to answer any questions about Nathan!",
  prompt: "You can ask questions such as…",
  again: "Ask another question!",
};

/* ---------------- matching ---------------- */

/* Words that carry no signal. Dropped before scoring so "what are your
   favorite tools" and "tools?" land on the same entry. */
const STOP = new Set([
  "a", "an", "the", "is", "are", "was", "were", "do", "does", "did", "you",
  "your", "yours", "youre", "what", "whats", "how", "why", "when", "where",
  "who", "which", "i", "me", "my", "to", "of", "in", "on", "at", "for", "and",
  "or", "it", "its", "that", "this", "with", "about", "tell", "can", "could",
  "would", "should", "like", "have", "has", "had", "any", "some", "so", "im",
  "hey", "hi", "hello", "please", "thanks", "thank", "us", "we", "be", "been",
  "get", "got", "there", "here", "from", "into", "out", "up", "down", "just",
  /* "work" carries no signal on a design portfolio -- it turns up in
     "remote work", "work on", "work at a startup", "work you can't
     show" -- and because it is exactly four letters it prefix-matched
     every keyword beginning with it ("workflow", "workshops"), handing
     those questions to the process and leadership answers. The phrases
     that need it ("work with engineers", "see your work") are matched
     against the raw text, so they are unaffected. */
  "work",
]);

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function contentTokens(s: string): string[] {
  return normalize(s)
    .split(" ")
    .filter((t) => t.length > 1 && !STOP.has(t));
}

/* One solid keyword is enough to answer. The banks' keywords are specific
   enough that a single hit is real signal ("figma", "threadit", "mahjong"),
   and a visitor typing one word deserves an answer rather than a shrug.
   Below this the fallback is the honest reply — a confidently wrong answer
   is worse than "ask me something else". */
const MIN_SCORE = 3;
const KW_EXACT = 4;
const KW_PREFIX = 3; // "mentored" -> "mentor", "working" -> "work"
const PHRASE_BASE = 4;

/* Cheap stemming: one word is a prefix of the other, and the shorter of
   the two is long enough that the overlap means something. Scores below
   an exact hit so "playlist" still prefers the music entry's own keyword
   over the fun entry's "play". */
function prefixMatch(token: string, keyword: string): boolean {
  const short = token.length < keyword.length ? token : keyword;
  if (short.length < 4) return false;
  return token.startsWith(keyword) || keyword.startsWith(token);
}

function scoreEntry(entry: Entry, text: string, tokens: string[]): number {
  let score = 0;

  for (const raw of entry.keywords) {
    const k = normalize(raw);
    if (!k) continue;
    if (k.includes(" ")) {
      // A phrase is strong evidence, and a longer phrase is stronger.
      if (text.includes(k)) score += PHRASE_BASE + k.split(" ").length;
    } else if (tokens.includes(k)) {
      score += KW_EXACT;
    } else if (tokens.some((t) => prefixMatch(t, k))) {
      score += KW_PREFIX;
    }
  }

  // Someone typing the chip's own wording should always land on it, even
  // if that entry's keywords happen to be thin.
  const qTokens = contentTokens(entry.q);
  if (qTokens.length) {
    const overlap = qTokens.filter((t) => tokens.includes(t)).length;
    score += (overlap / qTokens.length) * 5;
  }

  return score;
}

/**
 * Best entry for a typed question, or null to use the fallback.
 * `preferred` is searched first so the open tab wins ties, but the other
 * bank is still searched — a visitor on "About Design" asking about food
 * should get the food answer, not a shrug.
 */
export function findAnswer(input: string, preferred: Entry[], other: Entry[]): Entry | null {
  const text = normalize(input);
  if (!text) return null;
  // No early exit on an empty token list: "where are you from" is nothing
  // BUT stop words, and it still has to match its phrase keyword.
  const tokens = contentTokens(text);

  let best: Entry | null = null;
  let bestScore = 0;

  // Preferred bank first, and it keeps a tie: strict > means a later,
  // equal-scoring entry from the other tab can't displace it.
  for (const e of [...preferred, ...other]) {
    const s = scoreEntry(e, text, tokens);
    if (s > bestScore) {
      bestScore = s;
      best = e;
    }
  }

  return bestScore >= MIN_SCORE ? best : null;
}

/**
 * Three chips to offer next, preferring questions not yet asked so the
 * suggestions keep moving instead of re-offering what was just answered.
 */
export function suggestions(pool: Entry[], asked: string[], n = 3): Entry[] {
  const fresh = pool.filter((e) => !asked.includes(e.id));
  const picked = fresh.slice(0, n);
  if (picked.length === n) return picked;
  // Everything's been asked — top up from the start of the pool.
  for (const e of pool) {
    if (picked.length >= n) break;
    if (!picked.includes(e)) picked.push(e);
  }
  return picked;
}
