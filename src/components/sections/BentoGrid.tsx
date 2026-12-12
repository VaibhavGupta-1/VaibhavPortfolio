"use client";

import { useRef, useState, useCallback, type ReactNode, type MouseEvent } from "react";
import { motion } from "framer-motion";

/* ── Glare Card ────────────────────────────────────────────── */
interface GlareCardProps {
  children: ReactNode;
  className?: string;
  glareColor?: string;
  disableHoverScale?: boolean;
}

function GlareCard({
  children,
  className = "",
  glareColor = "167,139,250",
  disableHoverScale = false,
}: GlareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setGlarePos({ x, y });
  }, []);

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`glass glass-hover relative overflow-hidden group ${className}`}
      whileHover={disableHoverScale ? {} : { scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Glare overlay */}
      {isHovered && (
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-500"
          style={{
            opacity: 1,
            background: `radial-gradient(600px circle at ${glarePos.x}% ${glarePos.y}%, rgba(${glareColor}, 0.12), transparent 40%)`,
          }}
        />
      )}
      {/* Border glow overlay */}
      {isHovered && (
        <div
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-500"
          style={{
            opacity: 1,
            boxShadow: `inset 0 0 0 1px rgba(${glareColor}, 0.2)`,
          }}
        />
      )}
      <div className="relative z-20 h-full w-full">{children}</div>
    </motion.div>
  );
}

/* ── Bento Grid ────────────────────────────────────────────── */
interface BentoItemConfig {
  id: string;
  content: ReactNode;
  className?: string;
  glareColor?: string;
  disableHoverScale?: boolean;
}

interface BentoGridProps {
  items: BentoItemConfig[];
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 200,
      damping: 24,
    },
  },
};

export default function BentoGrid({ items }: BentoGridProps) {
  return (
    <motion.div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
    >
      {items.map((item) => (
        <motion.div key={item.id} id={item.id} variants={itemVariants} className={item.className}>
          <GlareCard
            className="h-full w-full"
            glareColor={item.glareColor}
            disableHoverScale={item.disableHoverScale}
          >
            {item.content}
          </GlareCard>
        </motion.div>
      ))}
    </motion.div>
  );
}

export { GlareCard };
