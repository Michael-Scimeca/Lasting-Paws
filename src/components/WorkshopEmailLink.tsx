"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { useStoreSettings } from "./StoreSettingsProvider";

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  subject?: string;
  /** Left out, the link shows the address itself. */
  children?: ReactNode;
}

/** A link that writes to the address set in the store settings. */
export function WorkshopEmailLink({ subject, children, ...rest }: Props) {
  const { settings } = useStoreSettings();
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : "";
  return (
    <a {...rest} href={`mailto:${settings.workshopEmail}${query}`}>
      {children ?? settings.workshopEmail}
    </a>
  );
}
