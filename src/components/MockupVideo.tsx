"use client";

import CaseStudyVideo from "./CaseStudyVideo";

/**
 * A recording that ALREADY CONTAINS ITS OWN PHONE, sitting on the blue
 * card -- and nothing else on top of it.
 *
 * This is the counterpart to PhoneVideo, which draws an iPhone bezel
 * over a bare screen capture. Running the new Threadit animations
 * through PhoneVideo put a second phone around the one baked into the
 * recording. Only `onboarding-welcome.mp4`, the original flow, is a
 * bare capture and still needs PhoneVideo.
 *
 * The card's colour, proportions and corner come from the frame in the
 * board: 1844x1174 of #c8e4ff with a ~22px corner, which is ~12px at
 * the width this renders at.
 *
 * `radius` matters. Those recordings are letterboxed in pure black and
 * the phone's own rounded corners leave four black triangles against
 * the blue. Rounding the video to the phone's corner (14.3% of its
 * width by 7.1% of its height, measured off the frame) cuts them away.
 * The hero clip is exempt: its phone zooms, so no fixed crop or corner
 * can follow it, which is why it ships as a WebM with real alpha.
 */
export default function MockupVideo({
  src,
  altSrc,
  label,
  dataLb,
  radius = "14.3% / 7.1%",
  fill = 94,
  cover = false,
}: {
  src: string;
  altSrc?: string;
  label: string;
  dataLb?: boolean;
  /** Set to 0 for clips that carry their own transparency. */
  radius?: string | number;
  /** Video height as a percentage of the card's. */
  fill?: number;
  /**
   * The clip IS the card: it was rendered on the card's own blue at the
   * card's 1844:1174 proportions, so it fills the card edge to edge and
   * crops its sides when the card turns 3:4 on a phone. No CSS blue sits
   * beside the video's blue, so no browser's colour handling can draw a
   * seam -- and no alpha channel is needed, so it plays the same in Safari.
   */
  cover?: boolean;
}) {
  return (
    <div data-lb={dataLb ? "1" : undefined} className="cs-mockup">
      <CaseStudyVideo
        src={src}
        altSrc={altSrc}
        label={label}
        style={cover ? {
          display: "block",
          width: "100%",
          height: "100%",
          objectFit: "cover",
        } : {
          display: "block",
          height: `${fill}%`,
          width: "auto",
          maxWidth: "100%",
          // THE RATIO HAS TO BE STATED. With width:auto and no loaded
          // file, a <video> falls back to the 300x150 default intrinsic
          // size for replaced elements -- so every clip still below the
          // fold laid out 300px wide inside a 330px card, three times
          // its real width, until the bytes arrived. Both the mp4s
          // (476x960) and the WebM (1150x2320) are 0.496, so one value
          // covers them.
          aspectRatio: "476 / 960",
          borderRadius: radius || undefined,
        }}
      />
    </div>
  );
}
