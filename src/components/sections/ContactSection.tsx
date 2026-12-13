"use client";

import { motion } from "framer-motion";
import { LiquidButton } from "../ui/liquid-glass-button";
import { RESUME_URL } from "@/lib/links";

export default function ContactSection() {
  return (
    <section id="contact" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-16">
      <div className="relative w-full rounded-3xl border border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl overflow-hidden p-6 md:p-10 shadow-2xl">
        {/* Subtle background gradient glow */}
        <div className="absolute -left-32 -bottom-32 w-96 h-96 rounded-full bg-[var(--accent)]/10 blur-3xl pointer-events-none" />
        <div className="absolute -right-32 -top-32 w-96 h-96 rounded-full bg-[var(--accent-alt)]/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* Left Column: Info */}
          <motion.div
            initial={{ x: -30 }}
            whileInView={{ x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
            className="flex flex-col h-full justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] animate-pulse" />
                <span className="text-xs uppercase font-mono tracking-widest text-[var(--accent-alt)] font-semibold">
                  Get In Touch
                </span>
              </div>

              <h2
                className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-4"
                style={{ fontFamily: "var(--font-outfit)" }}
              >
                Contact <span className="text-[var(--accent)]">Me</span>
              </h2>
              <h4 className="text-lg font-medium text-zinc-300 mb-4 font-mono">
                Let&apos;s Build Together
              </h4>
              <p className="text-sm md:text-base text-zinc-400 leading-relaxed max-w-xl mb-8">
                As an Android developer passionate about creating modern, intuitive, and user-friendly mobile applications,
                I combine technical expertise with a strong focus on usability. My experience in building scalable apps
                using Kotlin and Jetpack Compose allows me to deliver high-quality solutions tailored to users&apos; needs.
              </p>
            </div>

            {/* Social Icons */}
            <div>
              <h5 className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-3">
                Connect via Social Channels
              </h5>
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={RESUME_URL}
                  data-umami-event="resume-open"
                  data-umami-event-from="contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  id="contact-resume"
                  className="w-full sm:w-auto justify-center inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold text-zinc-950 bg-[var(--accent)] hover:shadow-[0_0_16px_rgba(61,220,132,0.35)] hover:-translate-y-0.5 transition-all duration-300"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" />
            </svg>
                  Download résumé
                </a>
                <a
                  href="https://www.instagram.com/vaibhav_gupta777/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-zinc-900/50 border border-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-[var(--accent)] hover:border-[var(--accent)]/30 hover:shadow-[0_0_12px_rgba(167,139,250,0.15)] transition-all duration-300"
                  id="contact-social-instagram"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </a>
                <a
                  href="https://github.com/VaibhavGupta-1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-zinc-900/50 border border-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/[0.2] hover:shadow-[0_0_12px_rgba(255,255,255,0.1)] transition-all duration-300"
                  id="contact-social-github"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/in/vaibhav-gupta-5404ba302/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-zinc-900/50 border border-white/[0.06] flex items-center justify-center text-zinc-400 hover:text-[var(--accent-alt)] hover:border-[var(--accent-alt)]/30 hover:shadow-[0_0_12px_rgba(34,211,238,0.15)] transition-all duration-300"
                  id="contact-social-linkedin"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Form */}
          <motion.div
            initial={{ x: 30 }}
            whileInView={{ x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100, delay: 0.1 }}
            className="rounded-2xl border border-white/[0.06] bg-zinc-900/20 p-6 md:p-8 relative"
            style={{
              boxShadow: `inset 0 1px 0 0 rgba(255, 255, 255, 0.05)`,
            }}
          >
            <form id="form" action="https://formspree.io/f/xjkklqaw" method="POST" className="flex flex-col gap-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5 font-semibold">
                  Your Name
                </label>
                <input
                  name="name"
                  type="text"
                  placeholder="Enter Your Name"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-white/[0.08] bg-zinc-950/40 text-white placeholder-zinc-600 focus:outline-none focus:border-[var(--accent)]/50 focus:shadow-[0_0_12px_rgba(167,139,250,0.1)] transition-all duration-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5 font-semibold">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  placeholder="Enter Your Email"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-white/[0.08] bg-zinc-950/40 text-white placeholder-zinc-600 focus:outline-none focus:border-[var(--accent)]/50 focus:shadow-[0_0_12px_rgba(167,139,250,0.1)] transition-all duration-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5 font-semibold">
                  Subject
                </label>
                <input
                  name="subject"
                  type="text"
                  placeholder="Enter Your Subject"
                  className="w-full px-4 py-3 rounded-xl border border-white/[0.08] bg-zinc-950/40 text-white placeholder-zinc-600 focus:outline-none focus:border-[var(--accent)]/50 focus:shadow-[0_0_12px_rgba(167,139,250,0.1)] transition-all duration-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5 font-semibold">
                  Message
                </label>
                <textarea
                  name="message"
                  cols={30}
                  rows={5}
                  placeholder="Enter Your Message"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-white/[0.08] bg-zinc-950/40 text-white placeholder-zinc-600 focus:outline-none focus:border-[var(--accent)]/50 focus:shadow-[0_0_12px_rgba(167,139,250,0.1)] transition-all duration-300 text-sm resize-none"
                />
              </div>

              <div className="mt-2">
                <LiquidButton
                  type="submit"
                  size="lg"
                  className="w-full py-3.5 text-sm font-semibold rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent-glow)] text-white hover:shadow-lg hover:shadow-[var(--accent)]/20 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
                >
                  Send Message
                </LiquidButton>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
