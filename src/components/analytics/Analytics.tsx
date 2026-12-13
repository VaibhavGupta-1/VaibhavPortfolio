import Script from "next/script";
import { UMAMI_SRC, UMAMI_WEBSITE_ID } from "@/lib/analytics";

/** Loads Umami only when a website id was configured at build time. */
export default function Analytics() {
  if (!UMAMI_WEBSITE_ID) return null;
  return <Script src={UMAMI_SRC} data-website-id={UMAMI_WEBSITE_ID} data-do-not-track="true" strategy="afterInteractive" />;
}
