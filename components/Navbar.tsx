"use client";

import { useEffect, useRef, useState } from "react";
import { inIframe } from "@/lib/embed";
import Lenis from "lenis";

/**
 * Sticky navbar — logic copied from ghl/zyrex-ghl-bridge.html (section 6)
 * - Mounts on standalone pages only (not /embed/* routes, not in iframe)
 * - Hidden on hero, slides in when scrolling up past hero
 * - Mobile dropdown menu with links + CTA
 * - Smooth scroll to sections using Lenis (standalone) or parent (iframe)
 */
export default function Navbar() {
  const navRef = useRef<HTMLElement>(null);
  const [isShown, setIsShown] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const lastYRef = useRef(0);
  const upTravelRef = useRef(0);
  const heroEndRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const NAV_SHOW_AFTER = 8; // px of upward scroll before it slides in

  // Navigation links - same as bridge
  const NAV_LINKS = [
    ["About", "#about"],
    ["Services", "#services"],
    ["Portfolio", "#portfolio"],
    ["Team", "#team"],
    ["Blog", "#blog"],
  ] as const;
  const NAV_CTA = ["Contact", "#contact"];
  const NAV_LOGO = "/hero/logo.png";

  // Get Lenis instance (matches SmoothScroll's window.__zyrexLenis)
  useEffect(() => {
    if (typeof window !== "undefined" && window.__zyrexLenis) {
      lenisRef.current = window.__zyrexLenis;
    }
  }, []);

  // Calculate hero end position (bottom of hero section)
  const getHeroEnd = () => {
    // On standalone pages, hero has id="top"
    const heroSection = document.getElementById("top");
    if (heroSection) {
      const rect = heroSection.getBoundingClientRect();
      return rect.top + window.pageYOffset + rect.height;
    }
    // Fallback: use viewport height
    return window.innerHeight;
  };

  // Smooth scroll to target
  const scrollToTarget = (target: string) => {
    const toTop = !target || target === "#" || target === "#top";
    let el: Element | null = null;
    if (!toTop) {
      try {
        el = document.querySelector(target);
      } catch {
        return;
      }
      if (!el) return;
    }

    // Offset for navbar when scrolling up
    let offset = 0;
    if (!toTop && el) {
      const rect = el.getBoundingClientRect();
      if (rect.top < 0) {
        offset = -getNavCover();
      }
    }

    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(toTop ? 0 : el!, { offset, duration: 1.4, force: true });
    } else if (toTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (el) {
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.pageYOffset + offset,
        behavior: "smooth",
      });
    }
  };

  // Height of navbar + gap when shown
  const getNavCover = () => {
    const bar = document.querySelector(".zx-nav-bar");
    const nav = document.querySelector(".zx-nav");
    if (!bar || !nav) return 0;
    const navTop = parseFloat(getComputedStyle(nav).top) || 16;
    return navTop + bar.clientHeight + 12;
  };

  // Toggle mobile menu
  const setMenu = (open: boolean) => {
    if (!navRef.current || open === isOpen) return;
    setIsOpen(open);
    navRef.current.classList.toggle("is-open", open);
    const menuBtn = navRef.current.querySelector(".zx-nav-menu-btn");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  };

  // Show/hide navbar
  const setNav = (show: boolean) => {
    if (!navRef.current || show === isShown) return;
    setIsShown(show);
    navRef.current.classList.toggle("is-shown", show);
    if (!show) setMenu(false);
  };

  // Update navbar visibility on scroll
  const updateNav = () => {
    if (!navRef.current) return;

    const y = window.pageYOffset;
    const dy = y - lastYRef.current;
    lastYRef.current = y;

    // Lock check (preloader or full-screen menu)
    const html = document.documentElement;
    const isLocked = html.classList.contains("zx-lock") || html.classList.contains("zx-menu-lock");
    if (isLocked || y < heroEndRef.current - 2) {
      upTravelRef.current = 0;
      setNav(false);
      return;
    }

    // Determine scroll direction
    const lenis = lenisRef.current;
    let dir = 0;
    if (lenis && lenis.direction !== undefined) {
      dir = lenis.direction;
    } else {
      dir = dy < 0 ? -1 : dy > 0 ? 1 : 0;
    }

    if (dir < 0 && dy < 0) {
      // Scrolling up
      upTravelRef.current -= dy;
      if (upTravelRef.current > NAV_SHOW_AFTER) setNav(true);
    } else if (dir > 0 && dy > 0) {
      // Scrolling down
      upTravelRef.current = 0;
      setNav(false);
    }
  };

  const handleNavClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    const link = target.closest("a[data-zx-to]");
    if (link) {
      e.preventDefault();
      e.stopPropagation();
      setMenu(false);
      scrollToTarget(link.getAttribute("data-zx-to") || "");
      return;
    }
    if (target.closest(".zx-nav-menu-btn")) {
      setMenu(!isOpen);
    }
  };

  const handleDocClick = (e: MouseEvent) => {
    if (isOpen && navRef.current && !navRef.current.contains(e.target as Node)) {
      setMenu(false);
    }
  };

  const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === "Escape") setMenu(false);
  };

  // Mount navbar on client
  useEffect(() => {
    // Only run on standalone pages (not /embed/*) and not inside iframe
    if (typeof window === "undefined") return;
    if (inIframe()) return;
    const path = window.location.pathname;
    if (path.startsWith("/embed/")) return;

    // Respect prefers-reduced-motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Build navbar HTML (same structure as bridge)
    const buildNav = () => {
      if (!navRef.current) return;

      const arrow = `
        <i aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6"/>
          </svg>
        </i>
      `;

      const link = (label: string, href: string, cls: string) =>
        `<a class="${cls}" href="${href}" data-zx-to="${href}">${label}</a>`;

      const nav = navRef.current;
      nav.className = "zx-nav";
      nav.setAttribute("aria-label", "Main");
      nav.innerHTML = `
        <div class="zx-nav-bar">
          <a class="zx-nav-logo" href="#top" data-zx-to="#top" aria-label="ZYREX IT, back to top">
            <img src="${NAV_LOGO}" alt="ZYREX IT" draggable="false">
          </a>
          <ul class="zx-nav-links">
            ${NAV_LINKS.map((l) => `<li>${link(l[0], l[1], "zx-nav-link")}</li>`).join("")}
          </ul>
          <div class="zx-nav-right">
            ${link(NAV_CTA[0], NAV_CTA[1], "zx-nav-cta") + arrow}
            <button class="zx-nav-menu-btn" type="button" aria-label="Menu" aria-expanded="false">
              <span></span><span></span>
            </button>
          </div>
          <div class="zx-nav-drop">
            ${NAV_LINKS.map((l) => link(l[0], l[1], "")).join("")}
            ${link(NAV_CTA[0], NAV_CTA[1], "zx-nav-cta") + arrow}
          </div>
        </div>
      `;

      // Click handlers
      nav.addEventListener("click", handleNavClick);
      document.addEventListener("click", handleDocClick);
      document.addEventListener("keydown", handleKeydown);

      // Watch for lock changes (preloader/menu)
      const observer = new MutationObserver(() => {
        const html = document.documentElement;
        const isLocked = html.classList.contains("zx-lock") || html.classList.contains("zx-menu-lock");
        if (isLocked) setNav(false);
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      // Initial hero end calculation
      heroEndRef.current = getHeroEnd();
      lastYRef.current = window.pageYOffset;

      // Scroll listener
      window.addEventListener("scroll", updateNav, { passive: true });

      // Cleanup
      return () => {
        nav.removeEventListener("click", handleNavClick);
        document.removeEventListener("click", handleDocClick);
        document.removeEventListener("keydown", handleKeydown);
        observer.disconnect();
        window.removeEventListener("scroll", updateNav);
      };
    };

    const cleanup = buildNav();
    return cleanup;
  }, []);

  return <nav ref={navRef} aria-hidden={!isShown} />;
}

