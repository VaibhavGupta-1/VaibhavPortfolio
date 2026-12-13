"use client";

import { motion } from "framer-motion";

interface Certificate {
  title: string;
  issuer: string;
  date: string;
  color: string;
  description: string;
  url: string;
}

const certificates: Certificate[] = [
  {
    title: "Introduction to Android Mobile Application Development",
    issuer: "Meta (via Coursera)",
    date: "Feb 2025",
    color: "#3ddc84",
    description:
      "Core fundamentals of Android UI/UX, layouts, activity life cycles, and Kotlin-based application architecture.",
    url: "https://www.coursera.org/account/accomplishments/verify/7QS502LW6KMP",
  },
  {
    title: "AWS Academy Cloud Foundations",
    issuer: "Amazon Web Services",
    date: "Aug 2025",
    color: "#ff9900",
    description:
      "AWS Academy Graduate certification covering core cloud concepts, AWS services, security, architecture, pricing, and support.",
    url: "https://www.credly.com/badges/2f308025-18ce-405a-b4a1-4c5f6f52855a/linked_in_profile",
  },
  {
    title: "Generative AI Virtual Internship",
    issuer: "IBM",
    date: "Jul 2024",
    color: "#a78bfa",
    description:
      "Applied Generative AI virtual internship focused on building and deploying real-world generative AI solutions using IBM tools and frameworks.",
    url: "https://courses.ibmmooc.skillsnetwork.site/certificates/f942b714eef646b98be214e555bc60a5",
  },
  {
    title: "Introduction to Internet of Things",
    issuer: "IIT Kharagpur (NPTEL)",
    date: "Sep 2024",
    color: "#22d3ee",
    description:
      "Comprehensive curriculum covering IoT networking protocols, sensor integration, cloud analytics, and industrial implementations.",
    url: "https://drive.google.com/file/d/1J6Ava2M9Lmw06WVb8jsR2lTUq85kBnqJ/view?usp=drivesdk",
  },
  {
    title: "Data Analytics with Python",
    issuer: "IIT Roorkee (NPTEL)",
    date: "Mar 2024",
    color: "#60a5fa",
    description:
      "Advanced data analytics methods, data cleaning, visualization, statistical modeling, and machine learning using Python libraries.",
    url: "https://drive.google.com/file/d/1JgTDAV_Eli4mUos6L7oKMYB2Gt7UWw84/view?usp=drivesdk",
  },
  {
    title: "Introduction to Industry 4.0 and Industrial IIoT",
    issuer: "IIT Kharagpur (NPTEL)",
    date: "Sep 2024",
    color: "#fb923c",
    description:
      "Smart manufacturing, industrial internet of things (IIoT), cyber-physical systems, and industrial digitalization trends.",
    url: "https://drive.google.com/file/d/1JYNeWEdsv9caKmBVF66de8aFf-vpNVkF/view?usp=drivesdk",
  },
];

export default function CertificatesVault() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
      {certificates.map((cert, i) => (
        <motion.article
          key={cert.title}
          className="sector-tile group flex flex-col p-5"
          style={{ "--c": cert.color } as React.CSSProperties}
          initial={{ y: 20 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06, type: "spring", stiffness: 150, damping: 20 }}
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-zinc-400">
              <span className="w-1.5 h-1.5" style={{ background: cert.color }} aria-hidden="true" />
              {cert.issuer}
            </span>
            <span className="font-mono text-[10px] tracking-wider text-zinc-600 shrink-0">{cert.date}</span>
          </div>
          <h4 className="text-[15px] font-semibold text-zinc-100 leading-snug">{cert.title}</h4>
          <p className="text-[12.5px] text-zinc-500 leading-relaxed mt-2 mb-5">{cert.description}</p>
          <a
            href={cert.url}
            target="_blank"
            rel="noopener noreferrer"
            id={`cert-verify-${cert.title.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
            className="mt-auto inline-flex items-center gap-2 self-start font-mono text-[11px] tracking-[0.15em] uppercase text-zinc-400 hover:text-[var(--accent)] transition-colors"
          >
            Verify credential <span aria-hidden="true">→</span>
            <span className="sr-only">: {cert.title} (opens in a new tab)</span>
          </a>
        </motion.article>
      ))}
    </div>
  );
}
