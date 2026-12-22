import React, { useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from 'framer-motion';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  asButton?: boolean;
  onMouseEnterCard?: () => void;
  onMouseLeaveCard?: () => void;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  onClick,
  asButton = false,
  onMouseEnterCard,
  onMouseLeaveCard,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(242, 0, 137, 0.14), transparent 72%)`;

  const commonProps = {
    onMouseMove: handleMouseMove,
    onMouseEnter: () => {
      setHovered(true);
      onMouseEnterCard?.();
    },
    onMouseLeave: () => {
      setHovered(false);
      onMouseLeaveCard?.();
    },
    className: `relative overflow-hidden bg-[#18191C] border border-white/[0.06] hover:border-[#FF3B9A]/70 transition-colors duration-200 ${className}`,
  };

  const overlay = !prefersReducedMotion && (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-200"
      style={{
        background: spotlightBg,
        opacity: hovered ? 1 : 0,
      }}
    />
  );

  if (asButton) {
    return (
      <button type="button" onClick={onClick} {...commonProps}>
        {overlay}
        <div className="relative z-10 w-full h-full">{children}</div>
      </button>
    );
  }

  return (
    <div {...commonProps}>
      {overlay}
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
};
