import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import type { Lang } from '../data/content';

interface CustomCursorProps {
  lang: Lang;
}

type CursorMode = 'default' | 'view' | 'magnetic';

export const CustomCursor: React.FC<CustomCursorProps> = ({ lang }) => {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>('default');

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const smoothX = useSpring(rawX, { stiffness: 580, damping: 40, mass: 0.3 });
  const smoothY = useSpring(rawY, { stiffness: 580, damping: 40, mass: 0.3 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      const target = e.target as HTMLElement | null;
      const cursorZone = target?.closest?.<HTMLElement>('[data-cursor]');
      const attr = cursorZone?.dataset.cursor;
      const nextMode: CursorMode =
        attr === 'view' ? 'view' : attr === 'magnetic' ? 'magnetic' : 'default';

      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
    };

    const handleLeave = () => {
      if (visibleRef.current) {
        visibleRef.current = false;
        setVisible(false);
      }
    };

    const handleClick = () => {
      if (modeRef.current === 'view') {
        modeRef.current = 'default';
        setMode('default');
      }
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('click', handleClick, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('click', handleClick);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled || !visible) return null;

  // Fixed 68px GPU-composited circle scaled cleanly via transform (zero main-thread layout thrash)
  const targetScale = mode === 'view' ? 1 : mode === 'magnetic' ? 0.65 : 0.16;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[80] hidden lg:flex w-[68px] h-[68px] items-center justify-center rounded-full will-change-transform"
      style={{
        x: smoothX,
        y: smoothY,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        scale: targetScale,
        backgroundColor:
          mode === 'view'
            ? '#F20089'
            : mode === 'magnetic'
              ? 'rgba(242, 0, 137, 0.16)'
              : '#FF3B9A',
        boxShadow:
          mode === 'magnetic'
            ? 'inset 0 0 0 2.5px #FF3B9A'
            : 'inset 0 0 0 0px rgba(242, 0, 137, 0)',
        opacity: 1,
      }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
    >
      {mode === 'view' && (
        <span className="text-[11px] font-black text-white tracking-wider select-none">
          {lang === 'ar' ? 'عرض' : 'VIEW'}
        </span>
      )}
    </motion.div>
  );
};
