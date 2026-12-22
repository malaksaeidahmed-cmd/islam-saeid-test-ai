import React from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

export const ScrollProgressBar: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
      className="fixed top-0 inset-x-0 h-[2.5px] bg-brand-gradient-horizontal z-[70] pointer-events-none"
    />
  );
};
