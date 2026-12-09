import { useEffect } from "react";

/**
 * Fades `[data-reveal]` elements up as they enter the viewport.
 * The page scrolls inside `.nitaara-page`, so the observer uses the
 * viewport as its root (the scroller fills it). Content stays visible
 * when JS is off: elements are only hidden once `html.reveal-ready` is set.
 */
export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window) || els.length === 0) return;

    document.documentElement.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
