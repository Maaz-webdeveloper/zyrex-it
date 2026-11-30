"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { inIframe } from "@/lib/embed";

/**
 * Global Lenis smooth scroll for standalone pages only.
 * - Does NOT run on /embed/* routes (checked via pathname)
 * - Does NOT run inside an iframe (GHL page has its own Lenis)
 * - Matches ghl/zyrex-ghl-bridge.html: lerp 0.1, disabled on touch (pointer: coarse) and prefers-reduced-motion
 * - Exposes lenis instance via window.__zyrexLenis for menu scroll locking and smooth scroll to sections
 */
export default function SmoothScroll() {
  useEffect(() => {
    // Only run on standalone pages (not /embed/*) and not inside iframe
    if (typeof window === "undefined") return;
    if (inIframe()) return;
    const path = window.location.pathname;
    if (path.startsWith("/embed/")) return;

    // Respect prefers-reduced-motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Touch devices (pointer: coarse) use native scroll
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      prevent: (node) => !!node.closest?.("[data-native-scroll]"),
    });

    // Drive Lenis via GSAP ticker (runs first so scroll position is current frame)
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf, false, true);
    gsap.ticker.lagSmoothing(0);

    // Expose for menu scroll lock and smooth scroll to sections
    window.__zyrexLenis = lenis;

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      window.__zyrexLenis = undefined;
    };
  }, []);

  return null;
}

// Type augmentation for window.__zyrexLenis
declare global {
  interface Window {
    __zyrexLenis?: Lenis;
  }
}