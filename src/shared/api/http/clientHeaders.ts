import { APP_VERSION } from "@/shared/config/version";

function detectOs(): string {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("win")) return "windows";
  if (ua.includes("mac")) return "macos";
  if (ua.includes("linux")) return "linux";
  return "desktop";
}

export const CLIENT_HEADERS = {
  "X-Api-Version": "2",
  "X-VyrX-Platform": "desktop",
  "X-VyrX-Version": APP_VERSION.slice(0, 32),
  "X-VyrX-OS": detectOs(),
} as const;
