/*
 * Privacy-friendly analytics (Umami): no cookies, no personal data.
 * Off unless the build sets NEXT_PUBLIC_UMAMI_WEBSITE_ID, see the README
 * section "Analytics". track() is a no-op when the script isn't loaded.
 */

export const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "";
export const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC || "https://cloud.umami.is/script.js";

type Umami = { track: (event: string, data?: Record<string, string | number | boolean>) => void };

export function track(event: string, data?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  try {
    (window as unknown as { umami?: Umami }).umami?.track(event, data);
  } catch {
    // Analytics must never break the page.
  }
}
