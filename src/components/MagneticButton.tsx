import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  type?: 'button' | 'submit';
  ariaLabel?: string;
  disabled?: boolean;
}

/**
 * Tactile Emil Kowalski magnetic micro-physics button.
 * Uses Motion useMotionValue + critically damped useSpring outside React render cycle
 * (ZERO useState for pointer coordinates). Collapses cleanly under prefers-reduced-motion.
 */
export function MagneticButton({
  children,
  className = '',
  style,
  onClick,
  type = 'button',
  ariaLabel,
  disabled,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.4 });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduce || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(relX * 5);
    rawY.set(relY * 3.5);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        ...style,
        x: reduce ? 0 : springX,
        y: reduce ? 0 : springY,
      }}
      className={`btn-tactile ${className}`}
    >
      {children}
    </motion.button>
  );
}
