import AboutCarousel from "./AboutCarousel";

/* The testimonials section at the foot of the home page.
 *
 * It is AboutCarousel, not a second carousel: the brief was "like the one
 * on my About page", and reusing the component means the indicator, the
 * arrows, the keyboard and screen-reader behaviour and the mobile
 * collapse (below 760px every page is simply stacked and the nav goes
 * away) stay in step across the two pages by construction.
 *
 * QUOTES IS THE WHOLE EDITABLE SURFACE. Add an entry and it becomes one
 * more page for the arrows to move through, with a dot of its own.
 * Nothing else needs touching. (PER_PAGE is still here because the first
 * pass put two quotes on a page; set it back to 2 to get spreads.)
 */

type Quote = {
  /** The pill above the quote. */
  when: string;
  /** Verbatim, without the quotation marks -- the card adds those. */
  body: string;
  name: string;
  role: string;
};

/* One quote per page: the arrows move between people, not between
   spreads, so the section is the height of one card whatever is in it. */
const PER_PAGE = 1;

const QUOTES: Quote[] = [
  {
    when: "Dec. 2026",
    body:
      "I had the opportunity to design under Nathan’s leadership during a product design sprint…He encouraged everyone to share and implement their own ideas freely while offering insights on design and industry trends. He also laid the groundwork for our process and brought our final pitch together. His supportive guidance and clear organization helped us receive Audience Choice recognition",
    name: "Melanie I.",
    role: "Product Designer @ Design Interactive",
  },
  {
    when: "Dec. 2026",
    body:
      "My peers and I had the opportunity to work under Nathan’s mentorship as part of Davis Design Interactive’s Cohort…He provided consistent guidance and support throughout the development of our project. He was especially helpful in connecting us with valuable educational design resources and offering thoughtful, constructive feedback that helped us strengthen our work. His mentorship contributed greatly to our learning experience and supported our growth as designers.",
    name: "Rhea M.",
    role: "Product Designer @ Design Interactive",
  },
  {
    when: "Dec. 2026",
    body:
      "As Design Lead for our design sprint, Nathan led with encouragement and clarity. He gave us a solid foundation and guided me through components, design system rules, and turning research into purposeful decisions, helping me execute the product with care. He’s approachable, and asking questions always felt easy. His love for design is contagious, and it lifted the whole team all the way to Audience Choice. Nathan truly roots for his team, and I’m deeply grateful for his mentorship. I can’t wait to see where his passion takes him next!",
    name: "Cheli Z.",
    role: "Product Designer @ Design Interactive",
  },
];

function Card({ q }: { q: Quote }) {
  return (
    <figure className="kw-card">
      <span className="kw-when">
        <img src="/assets/px-yellow.webp" alt="" />
        {q.when}
      </span>
      {/* The quotation marks are added here rather than stored in the
          data, so every card wears them the same way and the strings
          stay clean to copy in and out. */}
      <blockquote className="kw-quote">{`“${q.body}”`}</blockquote>
      <figcaption className="kw-by">
        <span className="kw-name">{q.name}</span>
        <span className="kw-role">{q.role}</span>
      </figcaption>
    </figure>
  );
}

export default function KindWords() {
  const pages: Quote[][] = [];
  for (let i = 0; i < QUOTES.length; i += PER_PAGE) pages.push(QUOTES.slice(i, i + PER_PAGE));

  return (
    <section className="page-col kw-wrap">
      <AboutCarousel
        className="kw-carousel"
        heading="Kind words from designers I’ve worked with"
        /* What a screen reader hears when a page changes. */
        labels={pages.map((p) => p.map((q) => q.name).join(" and "))}
      >
        {pages.map((page, i) => (
          <div key={i} className="kw-page">
            {page.map((q) => (
              <Card key={q.name + q.when} q={q} />
            ))}
          </div>
        ))}
      </AboutCarousel>
    </section>
  );
}
