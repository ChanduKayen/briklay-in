import type { Metadata, Viewport } from "next";
import { RAMP_MARKUP } from "./markup";
import RampBehaviour from "./ramp-behaviour";
import "./ramp.css";

export const metadata: Metadata = {
  title: "Floor Height & Car Ramp Estimator | Briklay",
  description:
    "Pick your road type and width, set your plot and front space, and see how high to build your floor and which car ramp fits, from Briklay Engineering.",
  alternates: { canonical: "/rampestimator" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F3EDE3",
};

export default function RampEstimatorPage() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Manrope:wght@500;600;700;800&display=swap"
      />
      <div className="rp" dangerouslySetInnerHTML={{ __html: RAMP_MARKUP }} />
      <RampBehaviour />
    </>
  );
}
