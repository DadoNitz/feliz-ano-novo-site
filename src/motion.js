// Shared Framer Motion variants. Each slide mounts fresh (AnimatePresence),
// so children reveal via stagger on mount.
export const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.085, delayChildren: 0.12 },
  },
};

export const item = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 120, damping: 18, mass: 0.6 },
  },
};

export const pop = {
  hidden: { opacity: 0, scale: 0.92 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 160, damping: 16 },
  },
};

// slide-to-slide transition
export const slideVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 70 : -70, scale: 0.985 }),
  center: { opacity: 1, x: 0, scale: 1 },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -70 : 70, scale: 0.985 }),
};

export const slideTransition = {
  duration: 0.55,
  ease: [0.22, 1, 0.36, 1],
};
