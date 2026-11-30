"use client";

import { useEffect, useState } from "react";
import { MSG, inIframe, onParentMessage, sendToParent } from "@/lib/embed";

/** Becomes true when the GHL preloader starts revealing the page (or there is none). */
export function usePreloaderDone(fallbackMs = 15000) {
  // Standalone (not in iframe): preloader is instantly "done" so entrance animations run immediately
  const [done, setDone] = useState(() => !inIframe());

  useEffect(() => {
    if (!inIframe()) {
      // Already initialized to true, nothing to do
      return;
    }
    const off = onParentMessage(MSG.preloaderDone, () => setDone(true));
    sendToParent({ type: MSG.preloaderStatus });
    const t = setTimeout(() => setDone(true), fallbackMs); // safety net
    return () => {
      off();
      clearTimeout(t);
    };
  }, [fallbackMs]);

  return done;
}
