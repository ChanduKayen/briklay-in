"use client";

import { useEffect } from "react";
import { startRamp } from "./ramp";

/** Starts the ramp estimator once its markup is on screen. Renders nothing. */
export default function RampBehaviour() {
  useEffect(() => startRamp(), []);
  return null;
}
