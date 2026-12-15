import type { StaticImageData } from "next/image";

import mtHome from "@/assets/screens/maatritva/01-home.webp";
import mtAppointments from "@/assets/screens/maatritva/02-appointments.webp";
import mtHospitals from "@/assets/screens/maatritva/03-hospitals.webp";
import mtNutrition from "@/assets/screens/maatritva/04-nutrition.webp";
import rxHome from "@/assets/screens/relayx/01-home.webp";
import rxSend from "@/assets/screens/relayx/02-send.webp";
import rxTransfers from "@/assets/screens/relayx/03-transfers.webp";
import mmDashboard from "@/assets/screens/merchantmate-ai/01-dashboard.webp";
import mmHealth from "@/assets/screens/merchantmate-ai/02-health-score.webp";
import mmExpiry from "@/assets/screens/merchantmate-ai/03-expiry-alert.webp";
import mmReorder from "@/assets/screens/merchantmate-ai/04-smart-reorder.webp";
import mmReports from "@/assets/screens/merchantmate-ai/05-reports.webp";
import nmAnalyze from "@/assets/screens/nutrimind-ai/01-analyze.webp";
import nmDashboard from "@/assets/screens/nutrimind-ai/02-dashboard.webp";

// Small copies for the dossier preview on the home page (96 or 192 px wide).
import mtHomeThumb from "@/assets/screens/maatritva/01-home.thumb.webp";
import mtAppointmentsThumb from "@/assets/screens/maatritva/02-appointments.thumb.webp";
import mtHospitalsThumb from "@/assets/screens/maatritva/03-hospitals.thumb.webp";
import rxHomeThumb from "@/assets/screens/relayx/01-home.thumb.webp";
import rxSendThumb from "@/assets/screens/relayx/02-send.thumb.webp";
import rxTransfersThumb from "@/assets/screens/relayx/03-transfers.thumb.webp";
import mmDashboardThumb from "@/assets/screens/merchantmate-ai/01-dashboard.thumb.webp";
import mmExpiryThumb from "@/assets/screens/merchantmate-ai/03-expiry-alert.thumb.webp";
import mmReportsThumb from "@/assets/screens/merchantmate-ai/05-reports.thumb.webp";
import nmAnalyzeThumb from "@/assets/screens/nutrimind-ai/01-analyze.thumb.webp";
import nmDashboardThumb from "@/assets/screens/nutrimind-ai/02-dashboard.thumb.webp";

/*
 * Screenshots of the flagship projects, captured from the real apps: the
 * Android ones on a Pixel 8 emulator (status bar in demo mode), the web
 * one in headless Chrome. Files live in src/assets/screens/<slug>/ and are
 * imported statically, so they get the GitHub Pages base path and their
 * width/height for free. Phone shots are 720 × 1600 WebP, browser shots
 * 1600 px wide.
 */

export interface ScreenShot {
  src: StaticImageData;
  caption: string;
  alt: string;
  /** Browser frames only: the path shown in the address bar. */
  path?: string;
}

export interface ProjectScreens {
  kind: "phone" | "web";
  /** How the screens were captured, shown under the gallery. */
  source: string;
  shots: ScreenShot[];
  /** Thumbnails for the home-page dossier: three phones or two browser shots. */
  preview: StaticImageData[];
}

const ANDROID = "Captured on a Pixel 8 emulator · Android 16";

export const SCREENS: Record<string, ProjectScreens> = {
  Maatritva: {
    kind: "phone",
    source: ANDROID,
    shots: [
      {
        src: mtHome,
        caption: "Home",
        alt: "Maatritva home screen with shortcuts to the pregnancy tracker, nearby hospitals and appointments, monthly baby development cards, health tips and an emergency contact button",
      },
      {
        src: mtAppointments,
        caption: "Appointments",
        alt: "Manage Appointments screen listing upcoming doctor visits with reschedule, cancel, call and message actions, and a row of doctor specialties",
      },
      {
        src: mtHospitals,
        caption: "Hospitals map",
        alt: "Nearest Hospitals screen: a Google Map of central Lucknow with hospital markers, above a list of nearby maternity hospitals",
      },
      {
        src: mtNutrition,
        caption: "Month-wise nutrition",
        alt: "MonthWise Nutrition screen with a button for each month of pregnancy, one to ten",
      },
    ],
    preview: [mtHomeThumb, mtAppointmentsThumb, mtHospitalsThumb],
  },
  RelayX: {
    kind: "phone",
    source: ANDROID,
    shots: [
      {
        src: rxHome,
        caption: "Your code",
        alt: "RelayX home screen showing this phone's six-character code, BTZ9K9, above an empty Send a File form",
      },
      {
        src: rxSend,
        caption: "Send to a code",
        alt: "Send a File form filled in: receiver code K8SDY9, two files selected and the Send Files button enabled",
      },
      {
        src: rxTransfers,
        caption: "Transfers",
        alt: "Transfers screen before anything has arrived: No transfers yet, files sent to your code will appear here in real time",
      },
    ],
    preview: [rxHomeThumb, rxSendThumb, rxTransfersThumb],
  },
  MerchantMateAI: {
    kind: "phone",
    source: ANDROID,
    shots: [
      {
        src: mmDashboard,
        caption: "Dashboard",
        alt: "MerchantMate AI dashboard with a business health score of 57, a loss prevention alert, a reorder warning, insight shortcuts and a stock overview",
      },
      {
        src: mmHealth,
        caption: "Health score",
        alt: "Business Health Score screen: 57 out of 100, broken down into profit margins, stock availability, expiry prevention and category assortment",
      },
      {
        src: mmExpiry,
        caption: "Expiry loss alert",
        alt: "Expiry Loss Alert screen: ₹2,744 at risk and ₹1,931 recoverable, with expiring products, suggested discount prices and WhatsApp share buttons",
      },
      {
        src: mmReorder,
        caption: "Smart reorder",
        alt: "Smart Reorder screen: urgent and soon restock suggestions with order quantities, grouped by supplier, and a ₹4,292 purchase order total",
      },
      {
        src: mmReports,
        caption: "Reports",
        alt: "Reports screen: a seven-day sales bar chart, best day, average daily profit, week-over-week growth and a category breakdown",
      },
    ],
    preview: [mmDashboardThumb, mmExpiryThumb, mmReportsThumb],
  },
  "Nutrimind-AI": {
    kind: "web",
    source: "Captured in Chrome · 1440 px window",
    shots: [
      {
        src: nmAnalyze,
        caption: "Upload a meal",
        path: "/analyze",
        alt: "NutriMind Analyze Your Meal page with a photo upload area, file type and size limits, and an awaiting-image panel",
      },
      {
        src: nmDashboard,
        caption: "Daily dashboard",
        path: "/dashboard",
        alt: "NutriMind dashboard before any meals are logged: a daily health score of 0 out of 100 and empty calorie, protein, carb and fat bars",
      },
    ],
    preview: [nmAnalyzeThumb, nmDashboardThumb],
  },
};

export const screensFor = (repo: string): ProjectScreens | undefined => SCREENS[repo];
