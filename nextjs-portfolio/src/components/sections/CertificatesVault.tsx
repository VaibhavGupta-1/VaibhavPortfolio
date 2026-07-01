"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LiquidButton } from "../ui/liquid-glass-button";

interface Certificate {
  title: string;
  issuer: string;
  date: string;
  icon: string;
  color: string;
  description: string;
}

const certificates: Certificate[] = [
  {
    title: "AWS Academy Cloud Foundations",
    issuer: "Amazon Web Services",
    date: "Aug 2025",
    icon: "☁️",
    color: "#ff9900",
    description:
      "AWS Academy Graduate certification covering core cloud concepts, AWS services, security, architecture, pricing, and support.",
  },
  {
    title: "Generative AI Virtual Internship",
    issuer: "IBM",
    date: "2025",
    icon: "🧠",
    color: "#0f62fe",
    description:
      "Applied Generative AI virtual internship focused on building and deploying real-world generative AI solutions using IBM tools and frameworks.",
  },
  {
    title: "Hacktoberfest 2025 Supercontributor",
    issuer: "DigitalOcean / GitHub",
    date: "Oct 2025",
    icon: "🎃",
    color: "#ff6f00",
    description:
      "Ranked among the first 10,000 global contributors with 6+ merged pull requests to open-source Android and Kotlin projects.",
  },
  {
    title: "MetaBrainz Open Source Contributor",
    issuer: "MetaBrainz Foundation",
    date: "2025",
    icon: "🎵",
    color: "#eb743b",
    description:
      "Merged PR contributor to the ListenBrainz Android app ecosystem, fixing UI inconsistencies in the feed component and improving state handling logic.",
  },
];

/* ── Stacked preview cards (for the bento cell) ───────────── */
function StackedPreview() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const previewCerts = certificates.slice(0, 3);

  const cardStyles = [
    "rotate-[-4deg] translate-y-0 z-30 shadow-[0_2px_12px_rgba(0,0,0,0.3)]",
    "rotate-0 translate-y-[3px] z-20 shadow-[0_2px_12px_rgba(0,0,0,0.3)]",
    "rotate-[4deg] translate-y-[6px] z-10 shadow-[0_2px_12px_rgba(0,0,0,0.3)]",
  ];

  if (!mounted) {
    return <div className="relative w-full h-[120px]" />;
  }

  return (
    <div className="relative w-full h-[120px] flex items-center justify-center">
      {previewCerts.map((cert, i) => (
        <div
          key={cert.title}
          className={`absolute w-[200px] h-[72px] rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)]/80 backdrop-blur-sm p-3 transition-all duration-500 hover:scale-105 ${
            cardStyles[i] || ""
          }`}
          suppressHydrationWarning
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">{cert.icon}</span>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-[var(--text-primary)] truncate">
                {cert.title}
              </p>
              <p className="text-[9px] text-[var(--text-muted)] truncate">
                {cert.issuer}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Full-screen modal ────────────────────────────────────── */
function CertificateModal({
  onClose,
}: {
  onClose: () => void;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-zinc-950/40"
        style={{
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
        }}
        onClick={onClose}
      />

      {/* Modal content */}
      <motion.div
        className="relative z-10 w-full max-w-2xl glass glass-glow p-6 lg:p-8"
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        transition={{ type: "spring" as const, stiffness: 300, damping: 30 }}
      >
        {/* Close button */}
        <LiquidButton
          onClick={onClose}
          size="icon"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-[var(--bg-tertiary)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          id="cert-modal-close"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </LiquidButton>

        {/* Header */}
        <h2
          className="text-xl font-bold mb-1"
          style={{ fontFamily: "var(--font-outfit)" }}
        >
          Certifications & Credentials
        </h2>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          Verified technical certifications and community recognitions
        </p>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {certificates.map((cert, i) => (
            <motion.div
              key={cert.title}
              className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg-primary)]/50 hover:border-[var(--border-glow)] transition-all duration-400 group animate-shimmer"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, type: "spring" as const, stiffness: 200 }}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl shrink-0">{cert.icon}</span>
                <div className="min-w-0">
                  <h4 className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                    {cert.title}
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {cert.issuer}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-2 leading-relaxed">
                    {cert.description}
                  </p>
                  <div className="flex items-center justify-between mt-2.5">
                    <span
                      className="text-[10px] font-medium px-2 py-0.5 rounded-full border"
                      style={{
                        color: cert.color,
                        borderColor: `${cert.color}30`,
                        background: `${cert.color}10`,
                      }}
                    >
                      Issued {cert.date}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Exported Component ───────────────────────────────────── */
export default function CertificatesVault() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  if (!mounted) {
    return <div className="p-6 lg:p-8 h-full flex flex-col min-h-[300px]" />;
  }

  return (
    <>
      <div className="p-6 lg:p-8 h-full flex flex-col">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-amber-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                />
              </svg>
            </div>
            <h3
              className="text-lg font-semibold"
              style={{ fontFamily: "var(--font-outfit)" }}
            >
              Certifications
            </h3>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Verified credentials & recognitions
          </p>
        </div>

        {/* Stacked cards */}
        <div className="flex-1 flex items-center justify-center">
          <StackedPreview />
        </div>

        {/* CTA button */}
        <LiquidButton
          onClick={openModal}
          variant="default"
          className="mt-4 w-full py-2.5 text-sm font-medium rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20 hover:bg-[var(--accent)]/20 hover:border-[var(--accent)]/40 hover:shadow-lg hover:shadow-[var(--accent)]/10 transition-all duration-300 cursor-pointer"
          id="cert-view-all"
        >
          View All →
        </LiquidButton>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && <CertificateModal onClose={closeModal} />}
      </AnimatePresence>
    </>
  );
}
