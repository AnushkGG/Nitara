import React, { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useScroll, useTransform, type MotionValue } from "motion/react";
import { prefersReducedMotion, useScrollContainer } from "../../lib/scroll";

/* ── SplitTitle: words rise out of a mask when the heading enters ─────── */

export const SplitTitle: React.FC<{
  text: string;
  as?: "h2" | "h3" | "p";
  className?: string;
}> = ({ text, as: Tag = "h2", className = "ns-title" }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const words = text.split(" ");

  return (
    <Tag ref={ref} className={`${className} split${inView ? " is-in" : ""}`}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="split__w">
            <span className="split__i" style={{ "--i": i } as React.CSSProperties}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
};

/* ── Counter: counts up once when it scrolls into view ───────────────── */

export const Counter: React.FC<{
  to: number;
  from?: number;
  decimals?: number;
  duration?: number;
  grouping?: boolean;
}> = ({ to, from = 0, decimals = 0, duration = 1.6, grouping = false }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const fmt = (v: number) =>
    grouping
      ? v.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : v.toFixed(decimals);
  const [value, setValue] = useState(() => fmt(prefersReducedMotion() ? to : from));

  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const controls = animate(from, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(fmt(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return (
    <span ref={ref} className="counter">
      {value}
    </span>
  );
};

/* ── ScrollWords: a statement that lights up word by word as you scroll ─ */

const Word: React.FC<{ progress: MotionValue<number>; range: [number, number]; children: string }> = ({
  progress,
  range,
  children,
}) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span className="sw-word" style={{ opacity }}>
      {children}
    </motion.span>
  );
};

export const ScrollWords: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const container = useScrollContainer();
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    container,
    target: ref,
    offset: ["start 0.9", "end 0.45"],
  });
  const words = text.split(" ");

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <Word progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {w}
          </Word>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </p>
  );
};
