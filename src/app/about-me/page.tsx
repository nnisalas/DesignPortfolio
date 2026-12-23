import SubpageHeader from "@/components/SubpageHeader";
import MusicSnippets from "@/components/MusicSnippets";
import RevealText from "@/components/RevealText";
import AboutCarousel from "@/components/AboutCarousel";
import PolaroidStack, { type Pola } from "@/components/PolaroidStack";

/* The icons beside each community name. Leave a field out and that icon
   renders as a plain glyph instead of a dead link. */
const LINKS: Record<string, { instagram?: string; site?: string }> = {
  di: {
    instagram: "https://www.instagram.com/davisdesigninteractive/",
    site: "https://davisdi.org/",
  },
  figma: { instagram: "https://www.instagram.com/figmaatucd/" },
  hackdavis: { instagram: "https://www.instagram.com/hackdavis/" },
};

const P = "/assets/about/polaroids";

/* Each pile is ordered front-to-back: the first entry is the card that
   greets you, and it is the one the mockups put on top. The caption is
   printed on the image itself, so it lives in the alt text here rather
   than in markup. */

const COMMUNITIES: {
  key: keyof typeof LINKS;
  name: string;
  logo: string;
  /** Only Design Interactive shows the house icon in the mockups. */
  hasSite?: boolean;
  blurb: string;
  photos: Pola[];
}[] = [
  {
    key: "di",
    name: "Design Interactive",
    logo: "/assets/about/logo-di.webp",
    hasSite: true,
    blurb:
      "I co-lead a 60-member program teaching and mentoring beginner designers in UI/UX & Figma fundamentals through weekly workshops!",
    photos: [
      { src: `${P}/di-exec.webp`, alt: 'The Design Interactive exec board posing together under a tree on campus, captioned "(Most of) Our Exec. Board!"' },
      { src: `${P}/di-workshop.webp`, alt: 'Nathan and his co-lead Alyse running a workshop from the front of a classroom, captioned "Leading a workshop with my co-lead (Alyse)!"' },
      { src: `${P}/di-community.webp`, alt: 'The whole Design Interactive cohort filling a lecture room, making a heart shape with their hands, captioned "The best design community ever"' },
      { src: `${P}/di-fellowship.webp`, alt: 'The Design Interactive fellowship cohort in a classroom, two of them holding gold D and I balloons, captioned "My fellowship program members!"' },
      { src: `${P}/di-cohort.webp`, alt: 'Five people holding certificates in front of a silver streamer backdrop, captioned "My wonderful cohort team that I led ;D"' },
    ],
  },
  {
    key: "figma",
    name: "Figma @ UCD",
    logo: "/assets/about/logo-figma.webp",
    blurb:
      "As a Figma Campus Leader, with my co-leads, we plan and host events that bring design education and resources to students!",
    photos: [
      { src: `${P}/figma-coleads.webp`, alt: 'Nathan and his Figma co-leads around a dinner table of ramen, throwing peace signs, captioned "My Figma Co-Leads!"' },
      { src: `${P}/figma-tabling.webp`, alt: "The Figma @ UCD table at the Tech Mixer, stocked with stickers and swag, captioned \u201CTabling at UCD\u2019s Tech Mixer\u201D" },
      { src: `${P}/figma-fof.webp`, alt: 'A room full of students posing together, captioned "Friends of Figma (FoF) x Figma @ UCD Event!"' },
    ],
  },
  {
    key: "hackdavis",
    name: "HackDavis",
    logo: "/assets/about/logo-hackdavis.webp",
    blurb:
      "As Creative Director and Design Lead, I mentor design directors through structured syncs to prepare for UC Davis' annual hackathon!",
    photos: [
      { src: `${P}/hd-team.webp`, alt: 'The HackDavis design team crowded around a long dining-hall table, captioned "My Design Team!"' },
      { src: `${P}/hd-arena.webp`, alt: 'The UC Davis arena filled with rows of hackers at work, captioned "HackDavis 2026!"' },
      { src: `${P}/hd-group.webp`, alt: 'The full HackDavis organizing team on stage under a balloon arch, captioned "Stay Tuned for 2027!"' },
    ],
  },
];

const FOOD: Pola[] = [
  { src: `${P}/food-tadaima.webp`, alt: 'Katsu sandwiches and three iced drinks on a cafe table, captioned "Tadaima in SF!"' },
  { src: `${P}/food-sohn-cafe.webp`, alt: 'Pastries, popcorn chicken and iced matcha spread across a wooden table, captioned "Sohn Cafe in SF!"' },
  { src: `${P}/food-komeya.webp`, alt: 'Two bento boxes and iced drinks on a red picnic blanket, captioned "Komeya No Bento in SF!"' },
  { src: `${P}/food-marnee-thai.webp`, alt: 'A spread of Thai dishes \u2014 noodles, curry and broccoli beef \u2014 across a table, captioned "Marnee Thai in SF!"' },
  { src: `${P}/food-toast-in-town.webp`, alt: 'Avocado toast with chips, salsa and salad on a black plate, captioned "Toast In Town in Foster City!"' },
  { src: `${P}/food-udessert.webp`, alt: 'Two bingsu desserts on brass trays, one mango and one ube, captioned "U:Dessert Story in SF!"' },
];

const FUN: Pola[] = [
  { src: `${P}/fun-photobooth.webp`, alt: 'A six-frame photobooth strip of friends piling in with props, captioned "Photobooths anyone?"' },
  { src: `${P}/fun-mahjong.webp`, alt: 'A mahjong wall built up on a wooden table mid-game, captioned "I love mahjong!"' },
  { src: `${P}/fun-cafe-hopping.webp`, alt: 'Friends posing at a garden and outside a cafe called JANDii, captioned "Cafe hopping!"' },
  { src: `${P}/fun-kbbq.webp`, alt: 'A big group crowded together at a Korean barbecue night, chopsticks up, captioned "KBBQ Night!"' },
  { src: `${P}/fun-dogs.webp`, alt: 'Two small dogs on a cypress-lined trail, captioned "My dogs <3"' },
  { src: `${P}/fun-pokemon.webp`, alt: 'Hands holding Snorlax and other Pokemon plushes in a shop, captioned "Pokemon...my childhood"' },
  { src: `${P}/fun-chiikawa.webp`, alt: 'A Chiikawa plush held up on a cobbled street, captioned "I love Chiikawa!"' },
];

function IconLink({ href, src, label }: { href?: string; src: string; label: string }) {
  const img = <img className="ab-ident-icon" src={src} alt="" />;
  if (!href) return <span title={label}>{img}</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="ab-ident-link">
      {img}
    </a>
  );
}

export default function AboutMe() {
  return (
    <div style={{ position: "relative", width: "100%", background: "#ffffff", overflowX: "clip" }}>
      <SubpageHeader />

      <main className="ab-wrap">
        {/* The measure keeps this to the two lines the mockup breaks it into;
            full-bleed across a 1300px column it would be one thin line. */}
        <RevealText
          tag="h1"
          className="t-headline"
          trigger="scroll"
          variant="block"
          style={{ margin: 0, maxWidth: "var(--measure)" }}
        >
          Hey, I&apos;m Nathan! A <strong>Product Designer</strong> with a love for anything creative!
        </RevealText>

        <div className="ab-hero">
          <div>
            <RevealText
              tag="h2"
              className="t-headline"
              trigger="scroll"
              variant="block"
              style={{ margin: "0 0 var(--space-headline-to-body)" }}
            >
              My Design Story
            </RevealText>
            <RevealText tag="p" trigger="scroll" variant="lines" stagger={0.05} className="t-body ab-p">
              I study UI/UX Design and Psychology @ UC Davis, and I&apos;m based in San Francisco (born and raised)!
            </RevealText>
            <RevealText tag="p" trigger="scroll" variant="block" className="t-body ab-p">
              I originally studied animation and illustration as I&apos;ve always loved visual art and storytelling. My
              interests eventually led me to branch out and explore design. Joining a human-centered design club helped
              me discover what I really enjoy about it: <strong>using creativity to solve problems for people.</strong>
            </RevealText>
            <RevealText tag="p" trigger="scroll" variant="lines" stagger={0.05} className="t-body ab-p">
              I&apos;ve become especially interested in understanding how people think, behave, and interact with digital
              products around them. I use those observations and craft streamlined experiences.
            </RevealText>
            <RevealText
              tag="p"
              trigger="scroll"
              variant="lines"
              stagger={0.05}
              className="t-body ab-p"
              style={{ marginBottom: 0 }}
            >
              Thanks for reading my story! (Check out some of my life snippets below!)
            </RevealText>
          </div>
          <img
            className="ab-portrait"
            src="/assets/about/me-headshot.webp"
            alt="Nathan smiling in a light blue shirt on a tree-lined street"
          />
        </div>

        {/* ---- MY DESIGN COMMUNITIES ---- */}
        <AboutCarousel heading="My Design Communities" labels={COMMUNITIES.map((c) => c.name)}>
          {COMMUNITIES.map((c) => (
            <div key={c.key}>
              <div className="ab-ident">
                <img className="ab-ident-logo" src={c.logo} alt="" />
                <div>
                  <p className="ab-ident-name">
                    <span className="t-sub">{c.name}</span>
                    <IconLink
                      href={LINKS[c.key].instagram}
                      src="/assets/about/icon-instagram.webp"
                      label={`${c.name} on Instagram`}
                    />
                    {c.hasSite && (
                      <IconLink
                        href={LINKS[c.key].site}
                        src="/assets/about/icon-home.webp"
                        label={`${c.name} website`}
                      />
                    )}
                  </p>
                  <p className="t-body" style={{ margin: 0, maxWidth: "var(--measure-display)" }}>
                    {c.blurb} <strong>(click through each photo!)</strong>
                  </p>
                </div>
              </div>

              <PolaroidStack photos={c.photos} label={c.name} variant="community" />
            </div>
          ))}
        </AboutCarousel>

        {/* ---- MY LIFE SNIPPETS ---- */}
        <AboutCarousel heading="My Life Snippets" labels={["Food", "Friends", "Music"]}>
          <div>
            <p className="t-body ab-blurb">
              I believe food + cafes are the best thing to experience in life. Psst… you can follow me on Beli!
              @HakoBako
            </p>
            <PolaroidStack photos={FOOD} label="Food and cafes" />
          </div>

          <div>
            <p className="t-body ab-blurb">
              I also believe having fun with friends is the best thing to experience in life.
            </p>
            <PolaroidStack photos={FUN} label="Fun with friends" />
          </div>

          <div>
            <p className="t-body ab-blurb">
              …I also also believe listening to music is the best thing to experience in life. Take a look at my current
              favorite plays!
            </p>
            <MusicSnippets />
          </div>
        </AboutCarousel>
      </main>

    </div>
  );
}
