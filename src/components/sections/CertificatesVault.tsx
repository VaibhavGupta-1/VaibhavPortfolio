"use client";

import { motion } from "framer-motion";
import { LiquidButton } from "../ui/liquid-glass-button";

interface Certificate {
  title: string;
  issuer: string;
  date: string;
  icon: string;
  color: string;
  description: string;
  url: string;
}

const certificates: Certificate[] = [
  {
    title: "Introduction to Android Mobile Application Development",
    issuer: "Meta (via Coursera)",
    date: "Feb 2025",
    icon: "🤖",
    color: "#3ddc84",
    description:
      "Core fundamentals of Android UI/UX, layouts, activity life cycles, and Kotlin-based application architecture.",
    url: "https://www.coursera.org/account/accomplishments/verify/7QS502LW6KMP",
  },
  {
    title: "AWS Academy Cloud Foundations",
    issuer: "Amazon Web Services",
    date: "Aug 2025",
    icon: "☁️",
    color: "#ff9900",
    description:
      "AWS Academy Graduate certification covering core cloud concepts, AWS services, security, architecture, pricing, and support.",
    url: "https://www.credly.com/badges/2f308025-18ce-405a-b4a1-4c5f6f52855a/linked_in_profile",
  },
  {
    title: "Generative AI Virtual Internship",
    issuer: "IBM",
    date: "Jul 2024",
    icon: "🧠",
    color: "#a78bfa",
    description:
      "Applied Generative AI virtual internship focused on building and deploying real-world generative AI solutions using IBM tools and frameworks.",
    url: "https://courses.ibmmooc.skillsnetwork.site/certificates/f942b714eef646b98be214e555bc60a5",
  },
  {
    title: "Introduction to Internet of Things",
    issuer: "IIT Kharagpur (NPTEL)",
    date: "Sep 2024",
    icon: "🔌",
    color: "#22d3ee",
    description:
      "Comprehensive curriculum covering IoT networking protocols, sensor integration, cloud analytics, and industrial implementations.",
    url: "https://drive.google.com/file/d/1J6Ava2M9Lmw06WVb8jsR2lTUq85kBnqJ/view?usp=drivesdk",
  },
  {
    title: "Data Analytics with Python",
    issuer: "IIT Roorkee (NPTEL)",
    date: "Mar 2024",
    icon: "📊",
    color: "#60a5fa",
    description:
      "Advanced data analytics methods, data cleaning, visualization, statistical modeling, and machine learning using Python libraries.",
    url: "https://drive.google.com/file/d/1JgTDAV_Eli4mUos6L7oKMYB2Gt7UWw84/view?usp=drivesdk",
  },
  {
    title: "Introduction to Industry 4.0 and Industrial IIoT",
    issuer: "IIT Kharagpur (NPTEL)",
    date: "Sep 2024",
    icon: "🏭",
    color: "#fb923c",
    description:
      "Smart manufacturing, industrial internet of things (IIoT), cyber-physical systems, and industrial digitalization trends.",
    url: "https://drive.google.com/file/d/1JYNeWEdsv9caKmBVF66de8aFf-vpNVkF/view?usp=drivesdk",
  },
];

export default function CertificatesVault() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
      {certificates.map((cert, i) => (
        <motion.div
          key={cert.title}
          className="rounded-2xl p-5 border border-white/[0.06] bg-zinc-900/40 hover:bg-zinc-900/60 transition-all duration-400 group flex flex-col justify-between h-full relative overflow-hidden"
          style={{
            boxShadow: `inset 0 1px 0 0 rgba(255, 255, 255, 0.05)`,
          }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            delay: i * 0.08,
            type: "spring",
            stiffness: 150,
            damping: 20,
          }}
          whileHover={{ y: -3 }}
        >
          {/* Subtle colored glow overlay in background on hover */}
          <div
            className="absolute -right-16 -top-16 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500"
            style={{ backgroundColor: cert.color }}
          />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span
                className="text-3xl w-12 h-12 rounded-xl flex items-center justify-center bg-zinc-950/50 border border-white/[0.04]"
                style={{
                  boxShadow: `0 4px 12px rgba(0,0,0,0.2)`,
                }}
              >
                {cert.icon}
              </span>
              <span
                className="text-[10px] font-medium px-2.5 py-0.5 rounded-full border tracking-wide"
                style={{
                  color: cert.color,
                  borderColor: `${cert.color}25`,
                  background: `${cert.color}08`,
                }}
              >
                Issued {cert.date}
              </span>
            </div>

            <h4 className="text-sm font-semibold text-white tracking-tight leading-snug group-hover:text-[var(--accent)] transition-colors mb-1.5">
              {cert.title}
            </h4>
            <p className="text-[11px] font-mono text-[var(--accent-alt)] font-medium uppercase tracking-wider mb-3">
              {cert.issuer}
            </p>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-6">
              {cert.description}
            </p>
          </div>

          <a
            href={cert.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-block mt-auto"
            id={`cert-verify-${cert.title.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
          >
            <LiquidButton
              size="sm"
              className="w-full py-2.5 text-xs font-semibold rounded-xl bg-zinc-950/60 text-zinc-300 border border-white/[0.06] hover:text-white hover:border-[var(--accent)]/30 hover:shadow-[0_0_12px_rgba(167,139,250,0.15)] transition-all duration-300"
            >
              Verify Credential →
            </LiquidButton>
          </a>
        </motion.div>
      ))}
    </div>
  );
}
