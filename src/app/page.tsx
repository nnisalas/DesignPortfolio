import SiteHeader from "@/components/SiteHeader";
import HomeHero from "@/components/HomeHero";
import WorkCards from "@/components/WorkCards";
import KindWords from "@/components/KindWords";
import SparkleClicks from "@/components/SparkleClicks";
import HeroPixelField from "@/components/HeroPixelField";
// import ScrollHighlightIntro from "@/components/ScrollHighlightIntro"; // unmounted -- see below
// import PixelIntro from "@/components/PixelIntro";   // unmounted -- see below
// import HeroVisuals from "@/components/HeroVisuals"; // unmounted -- see below
// import Marquee from "@/components/Marquee";          // unmounted -- see below

export default function Home() {
  return (
    <div style={{ position: "relative", width: "100%", background: "transparent" }}>
      {/* Four components are on disk and simply not mounted. Nothing was
          deleted, and each comes back by uncommenting its import above
          and its line here:

            PixelIntro    the blue pixel-dissolve loading screen that
                          typed the name and broke into tiles. Its
                          `pixel-intro-blink` keyframe is still in
                          globals.css, and SiteHeader still carries the
                          commented-out logo click that replayed it.
            HeroVisuals   the train-window hero -- the carriage, the
                          city passing the window, the clouds, the
                          pixel-trail play area. HomeHero replaces it.
            ScrollHighlight
                          the value statement under the work -- "If
                          you're excited about thoughtful,
                          behavior-driven design...", highlighted word
                          by word on scroll.
            Marquee       the blue "Selected Works" strip that scrolled
                          across between the hero and the cards. */}
      {/* <PixelIntro /> */}
      <SiteHeader />
      <SparkleClicks />
      {/* <HeroVisuals /> */}
      <HomeHero />
      {/* <Marquee /> */}
      <WorkCards />
      <KindWords />
      {/* <ScrollHighlightIntro /> */}

      {/* The train hero's 3D pixel field, now behind the whole page --
          it renders nothing here, portalling its layer into #page-wall
          instead, for the reasons in the component. HeroVisuals still
          holds the other copy; the two never run at once, because that
          component is unmounted. */}
      <HeroPixelField />
    </div>
  );
}
