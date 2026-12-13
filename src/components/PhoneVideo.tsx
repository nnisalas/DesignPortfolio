"use client";

import CaseStudyVideo from "./CaseStudyVideo";

/**
 * A BARE screen capture, given an iPhone bezel, on the blue card.
 *
 * Only the original onboarding flow still comes in this way. Every
 * newer Threadit recording has a phone of its own baked in and goes
 * through MockupVideo instead -- running one through here draws a
 * second phone around the first.
 *
 * The card is the shared .cs-mockup so that the Final Solution's
 * before/after toggle, which has a PhoneVideo on one side and a
 * MockupVideo on the other, does not change size or colour as it
 * flips. At 94% height the bezel lands at the same width as the
 * phones baked into the other clips, ~30% of the card.
 */
export default function PhoneVideo({ src, label, dataLb }: { src: string; label: string; dataLb?: boolean }) {
  return (
    <div data-lb={dataLb ? "1" : undefined} className="cs-mockup">
      <div style={{ position: "relative", height: "94%", aspectRatio: "600/1206" }}>
        <CaseStudyVideo
          src={src}
          label={label}
          style={{ position: "absolute", left: "6.2%", top: "2.8%", width: "87.5%", height: "94.4%", objectFit: "cover", borderRadius: "7.6%/3.7%" }}
        />
        <img src="/assets/iphone14-bezel.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
      </div>
    </div>
  );
}
