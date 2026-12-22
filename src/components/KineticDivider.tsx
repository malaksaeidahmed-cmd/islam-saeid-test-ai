import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

interface KineticDividerProps {
  text?: string;
  reverse?: boolean;
}

export const KineticDivider: React.FC<KineticDividerProps> = ({
  text = 'PERFORMANCE  •  CREATIVE  •  EVENTS  •  30X ROAS  •  EGYPT & GCC',
  reverse = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const x = useTransform(
    scrollYProgress,
    [0, 1],
    reverse ? ['-8%', '8%'] : ['8%', '-8%']
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      dir="ltr"
      className="relative overflow-hidden py-5 sm:py-7 border-b border-white/[0.06] select-none pointer-events-none"
    >
      <motion.div
        style={prefersReducedMotion ? undefined : { x }}
        className="flex items-center whitespace-nowrap will-change-transform"
      >
        {[0, 1, 2].map((idx) => (
          <span
            key={idx}
            className="text-4xl sm:text-6xl lg:text-7xl font-black font-mono tracking-[0.14em] text-[#F5F5F7] opacity-[0.035] pe-12"
          >
            {text}
          </span>
        ))}
      </motion.div>
    </div>
  );
};
