"use client";

import { usePathname } from "next/navigation";
import { useStoreSettings } from "./StoreSettingsProvider";

/** The workshop's notice: orders paused first, otherwise whatever it wrote. */
export function AnnouncementBar() {
  const { settings } = useStoreSettings();
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const text = !settings.acceptingOrders
    ? settings.pauseMessage || "We've paused new orders for a little while. Please email us."
    : settings.announcementEnabled
      ? settings.announcementText.trim()
      : "";
  if (!text) return null;
  return (
    <p className="lp-announcement" role="status">
      {text}
    </p>
  );
}
