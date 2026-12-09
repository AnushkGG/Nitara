import React, { createContext, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";

/**
 * The page scrolls inside `.nitaara-page`, not the window. This module owns
 * that scroller: it provides its ref to Motion's scroll hooks, runs Lenis
 * smooth scrolling on it, and offers one helper for jumping to a section.
 */

type ScrollRef = React.RefObject<HTMLDivElement>;
const ScrollContext = createContext<ScrollRef | null>(null);

let lenis: Lenis | null = null;

/** Where wheel input must stay native: modals, zoomable plans, inner lists */
const NATIVE_SCROLL =
  ".enquiry-modal-backdrop, .floor-plans-modal-backdrop, .plan-lightbox-overlay, " +
  ".floor-list, .panel, #roomBar, [data-view='room'], [data-lenis-prevent]";

export function useScrollContainer(): ScrollRef {
  const ref = useContext(ScrollContext);
  if (!ref) throw new Error("useScrollContainer must be used inside <ScrollProvider>");
  return ref;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Scroll the page to a section id, smoothly unless motion is reduced.
 *  Lenis already honours each section's scroll-margin-top, so offset is extra. */
export function scrollToId(id: string, offset = 0) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: 1.2 });
  } else {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
  return true;
}

/** Scroll so that `el`'s top lands `delta` px below the top of the page view. */
export function scrollToElementOffset(scroller: HTMLElement, el: HTMLElement, delta: number) {
  const y = scroller.scrollTop + el.getBoundingClientRect().top + delta;
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else scroller.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export const ScrollProvider: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className, children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = ref.current;
    if (!wrapper || prefersReducedMotion()) return;

    const instance = new Lenis({
      wrapper,
      content: wrapper,
      eventsTarget: wrapper,
      duration: 1.1,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      syncTouch: false,
      prevent: (node) => !!node.closest?.(NATIVE_SCROLL),
    });
    lenis = instance;
    wrapper.classList.add("is-lenis");

    let raf = 0;
    const loop = (time: number) => {
      instance.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // Content height changes (images, tabs) are not seen when wrapper === content
    const ro = new ResizeObserver(() => instance.resize());
    Array.from(wrapper.children).forEach((c) => ro.observe(c));

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      instance.destroy();
      wrapper.classList.remove("is-lenis");
      lenis = null;
    };
  }, []);

  return (
    <ScrollContext.Provider value={ref}>
      <div ref={ref} className={className}>
        {children}
      </div>
    </ScrollContext.Provider>
  );
};
