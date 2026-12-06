"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Register once. Every scroll component imports from here, never from "gsap" directly.
gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Only play scroll animation for people who have not asked for less motion. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Scrubbed, sticky sequences are desktop and tablet only; phones get a simple version. */
export const DESKTOP = "(min-width: 768px)";

export { gsap, ScrollTrigger, useGSAP };
