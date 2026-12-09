import React from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useScrollContainer } from "../../lib/scroll";

/** Thin brass line along the top edge: how far down the page you are. */
export const ScrollProgress: React.FC = () => {
  const container = useScrollContainer();
  const { scrollY, scrollYProgress } = useScroll({ container });
  // Hidden over the hero, fades in once the content starts
  const opacity = useTransform(scrollY, (y) =>
    Math.min(1, Math.max(0, (y - window.innerHeight * 0.8) / 120)),
  );
  return (
    <motion.div
      className="scroll-progress"
      aria-hidden="true"
      style={{ scaleX: scrollYProgress, opacity }}
    />
  );
};
