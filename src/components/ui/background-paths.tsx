"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/lib/use-mounted";

// 36 lines per instance (72 on the page) each ran an infinite JS-driven
// animation. Every other line keeps the same spread at half the cost.
const PATH_COUNT = 36;
const PATH_STEP = 2;

export function FloatingPaths({ position }: { position: number }) {
    const mounted = useMounted();
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inView = useInView(wrapperRef);
    const reducedMotion = useReducedMotion();
    // Off-screen or reduced motion: draw still lines, no animation loop.
    const animate = inView && !reducedMotion;

    const paths = Array.from({ length: PATH_COUNT / PATH_STEP }, (_, k) => {
        const i = k * PATH_STEP;
        return {
            id: i,
            d: `M-${380 - i * 5 * position} -${189 + i * 6}C-${
                380 - i * 5 * position
            } -${189 + i * 6} -${312 - i * 5 * position} ${216 - i * 6} ${
                152 - i * 5 * position
            } ${343 - i * 6}C${616 - i * 5 * position} ${470 - i * 6} ${
                684 - i * 5 * position
            } ${875 - i * 6} ${684 - i * 5 * position} ${875 - i * 6}`,
            width: 0.5 + i * 0.03,
        };
    });

    return (
        // Always rendered so useInView has an element to observe.
        <div ref={wrapperRef} className="absolute inset-0 pointer-events-none">
            {mounted && (
                <svg
                    className="w-full h-full text-slate-950 dark:text-white"
                    viewBox="0 0 696 316"
                    fill="none"
                    aria-hidden="true"
                >
                    {paths.map((path) =>
                        animate ? (
                            <motion.path
                                key={path.id}
                                d={path.d}
                                stroke="currentColor"
                                strokeWidth={path.width}
                                strokeOpacity={0.1 + path.id * 0.03}
                                initial={{ pathLength: 0.3, opacity: 0.6 }}
                                animate={{
                                    pathLength: 1,
                                    opacity: [0.3, 0.6, 0.3],
                                    pathOffset: [0, 1, 0],
                                }}
                                transition={{
                                    duration: 20 + ((path.id * 13) % 10),
                                    repeat: Number.POSITIVE_INFINITY,
                                    ease: "linear",
                                }}
                            />
                        ) : (
                            <path
                                key={path.id}
                                d={path.d}
                                stroke="currentColor"
                                strokeWidth={path.width}
                                strokeOpacity={0.1 + path.id * 0.03}
                                opacity={0.45}
                            />
                        )
                    )}
                </svg>
            )}
        </div>
    );
}

export function BackgroundPaths({
    title = "Background Paths",
}: {
    title?: string;
}) {
    const words = title.split(" ");

    return (
        <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-white dark:bg-neutral-950">
            <div className="absolute inset-0">
                <FloatingPaths position={1} />
                <FloatingPaths position={-1} />
            </div>

            <div className="relative z-10 container mx-auto px-4 md:px-6 text-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 2 }}
                    className="max-w-4xl mx-auto"
                >
                    <h1 className="text-5xl sm:text-7xl md:text-8xl font-bold mb-8 tracking-tighter">
                        {words.map((word, wordIndex) => (
                            <span
                                key={wordIndex}
                                className="inline-block mr-4 last:mr-0"
                            >
                                {word.split("").map((letter, letterIndex) => (
                                    <motion.span
                                        key={`${wordIndex}-${letterIndex}`}
                                        initial={{ y: 100, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{
                                            delay:
                                                wordIndex * 0.1 +
                                                letterIndex * 0.03,
                                            type: "spring",
                                            stiffness: 150,
                                            damping: 25,
                                        }}
                                        className="inline-block text-transparent bg-clip-text 
                                        bg-gradient-to-r from-neutral-900 to-neutral-700/80 
                                        dark:from-white dark:to-white/80"
                                    >
                                        {letter}
                                    </motion.span>
                                ))}
                            </span>
                        ))}
                    </h1>

                    <div
                        className="inline-block group relative bg-gradient-to-b from-black/10 to-white/10 
                        dark:from-white/10 dark:to-black/10 p-px rounded-2xl backdrop-blur-lg 
                        overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300"
                    >
                        <Button
                            variant="ghost"
                            className="rounded-[1.15rem] px-8 py-6 text-lg font-semibold backdrop-blur-md 
                            bg-white/95 hover:bg-white/100 dark:bg-black/95 dark:hover:bg-black/100 
                            text-black dark:text-white transition-all duration-300 
                            group-hover:-translate-y-0.5 border border-black/10 dark:border-white/10
                            hover:shadow-md dark:hover:shadow-neutral-800/50"
                        >
                            <span className="opacity-90 group-hover:opacity-100 transition-opacity">
                                Discover Excellence
                            </span>
                            <span
                                className="ml-3 opacity-70 group-hover:opacity-100 group-hover:translate-x-1.5 
                                transition-all duration-300"
                            >
                                →
                            </span>
                        </Button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
