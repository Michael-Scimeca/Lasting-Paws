import type { ReactNode } from "react";
import {
  BREED_SYMBOL_ASSETS,
  CLIPART_SYMBOL_ASSETS,
  type ExternalEngravingSymbolAsset,
} from "@/data/engraving-symbol-assets";

export type BuiltinEngravingSymbolId =
  | "paw"
  | "cat-paw"
  | "heart-paw"
  | "heart"
  | "heart-line"
  | "wings"
  | "halo-paw"
  | "bone"
  | "dog"
  | "cat"
  | "horseshoe"
  | "horse"
  | "rabbit"
  | "bird"
  | "butterfly"
  | "rainbow"
  | "moon-star"
  | "star"
  | "infinity"
  | "laurel"
  | "leaf"
  | "rule"
  | "paw-in-heart"
  | "two-paws"
  | "bone-heart"
  | "heartbeat-paw"
  | "bowl-paw"
  | "house-paw"
  | "infinity-paw"
  | "sleeping-curl"
  | "cat-back"
  | "line-paw"
  | "line-dog"
  | "line-cat"
  | "line-bone"
  | "line-heart-paw"
  | "none";

export type EngravingSymbolId = BuiltinEngravingSymbolId | (string & {});

export type EngravingSymbolCategory = "classic" | "breed" | "clipart";

export interface EngravingSymbolOption {
  id: EngravingSymbolId;
  label: string;
  category: EngravingSymbolCategory;
  /** Static SVG path under /public for breed and clipart libraries. */
  src?: string;
  /** Natural width / height ratio from the SVG viewBox. */
  aspect?: number;
}

export const CLASSIC_ENGRAVING_SYMBOLS: EngravingSymbolOption[] = [
  { id: "paw", label: "Dog Paw", category: "classic" },
  { id: "cat-paw", label: "Cat Paw", category: "classic" },
  { id: "heart-paw", label: "Heart Paw", category: "classic" },
  { id: "halo-paw", label: "Halo Paw", category: "classic" },
  { id: "heart", label: "Heart", category: "classic" },
  { id: "heart-line", label: "Open Heart", category: "classic" },
  { id: "wings", label: "Angel Wings", category: "classic" },
  { id: "bone", label: "Bone", category: "classic" },
  { id: "dog", label: "Dog", category: "classic" },
  { id: "cat", label: "Cat", category: "classic" },
  { id: "horseshoe", label: "Horseshoe", category: "classic" },
  { id: "horse", label: "Horse", category: "classic" },
  { id: "rabbit", label: "Rabbit", category: "classic" },
  { id: "bird", label: "Bird", category: "classic" },
  { id: "butterfly", label: "Butterfly", category: "classic" },
  { id: "rainbow", label: "Rainbow", category: "classic" },
  { id: "moon-star", label: "Moon & Star", category: "classic" },
  { id: "star", label: "Star", category: "classic" },
  { id: "infinity", label: "Infinity", category: "classic" },
  { id: "laurel", label: "Laurel", category: "classic" },
  { id: "leaf", label: "Leaf", category: "classic" },
  { id: "rule", label: "Rule", category: "classic" },
  { id: "paw-in-heart", label: "Paw in Heart", category: "classic" },
  { id: "two-paws", label: "Two Paws", category: "classic" },
  { id: "bone-heart", label: "Bone & Heart", category: "classic" },
  { id: "heartbeat-paw", label: "Heartbeat Paw", category: "classic" },
  { id: "bowl-paw", label: "Bowl", category: "classic" },
  { id: "house-paw", label: "Home", category: "classic" },
  { id: "infinity-paw", label: "Infinity Paw", category: "classic" },
  { id: "sleeping-curl", label: "Sleeping", category: "classic" },
  { id: "cat-back", label: "Cat From Behind", category: "classic" },
  { id: "line-paw", label: "Paw (line art)", category: "classic" },
  { id: "line-dog", label: "Dog (line art)", category: "classic" },
  { id: "line-cat", label: "Cat (line art)", category: "classic" },
  { id: "line-bone", label: "Bone (line art)", category: "classic" },
  { id: "line-heart-paw", label: "Heart & Paw (line art)", category: "classic" },
  { id: "none", label: "None", category: "classic" },
];

export const BREED_ENGRAVING_SYMBOLS: EngravingSymbolOption[] = BREED_SYMBOL_ASSETS;

export const CLIPART_ENGRAVING_SYMBOLS: EngravingSymbolOption[] = CLIPART_SYMBOL_ASSETS;

export const ENGRAVING_SYMBOLS: EngravingSymbolOption[] = [
  ...CLASSIC_ENGRAVING_SYMBOLS,
  ...BREED_ENGRAVING_SYMBOLS,
  ...CLIPART_ENGRAVING_SYMBOLS,
];

const SYMBOL_MAP = new Map<string, EngravingSymbolOption>(
  ENGRAVING_SYMBOLS.map((item) => [item.id, item])
);

const EXTERNAL_ASSET_MAP = new Map<string, ExternalEngravingSymbolAsset>(
  [...BREED_SYMBOL_ASSETS, ...CLIPART_SYMBOL_ASSETS].map((item) => [item.id, item])
);

export function getEngravingSymbol(id: EngravingSymbolId): EngravingSymbolOption {
  return SYMBOL_MAP.get(id) ?? CLASSIC_ENGRAVING_SYMBOLS[0];
}

export function getExternalSymbolAsset(
  id: EngravingSymbolId
): ExternalEngravingSymbolAsset | undefined {
  return EXTERNAL_ASSET_MAP.get(id);
}

export function EngravingSymbolSvg({
  id,
  className,
}: {
  id: EngravingSymbolId;
  className?: string;
}): ReactNode {
  if (id === "none") return null;

  const external = EXTERNAL_ASSET_MAP.get(id);
  if (external) {
    const maskUrl = `url("${external.src}")`;
    return (
      <span
        className={className ? `lp-symbol-mask ${className}` : "lp-symbol-mask"}
        style={{
          WebkitMaskImage: maskUrl,
          maskImage: maskUrl,
        }}
        aria-hidden="true"
      />
    );
  }

  const common = {
    className,
    viewBox: "0 0 64 64",
    fill: "currentColor",
    "aria-hidden": true as const,
  };

  switch (id) {
    case "paw":
      return (
        <svg {...common}>
          <path d="M32 28.5c-6.8 0-11.2 4.9-13.4 9.7-1.6 3.5-2.7 6.8-1.4 10.1 1.4 3.6 5.2 5.4 9 4.5 2.4-.6 4-1.3 5.8-1.3s3.4.7 5.8 1.3c3.8.9 7.6-.9 9-4.5 1.3-3.3.2-6.6-1.4-10.1-2.2-4.8-6.6-9.7-13.4-9.7Z" />
          <path d="M11.6 25.8c-3.1.9-4.8 4.9-3.6 8.8 1.2 3.8 4.7 6 7.8 5 3.1-1 4.6-4.9 3.4-8.7-1.2-3.9-4.5-6.1-7.6-5.1Z" />
          <path d="M23.6 12.8c-3.3.6-5.4 4.8-4.5 9.2.9 4.5 4.4 7.5 7.7 6.8 3.3-.6 5.2-4.7 4.3-9.2-.9-4.4-4.2-7.5-7.5-6.8Z" />
          <path d="M40.4 12.8c-3.3-.7-6.6 2.4-7.5 6.8-.9 4.5 1 8.6 4.3 9.2 3.3.7 6.8-2.3 7.7-6.8.9-4.4-1.2-8.6-4.5-9.2Z" />
          <path d="M52.4 25.8c-3.1-1-6.4 1.2-7.6 5.1-1.2 3.8.3 7.7 3.4 8.7 3.1 1 6.6-1.2 7.8-5 1.2-3.9-.5-7.9-3.6-8.8Z" />
        </svg>
      );

    case "cat-paw":
      return (
        <svg {...common}>
          <path d="M32 30c-5.8 0-11 4.6-11 10.2 0 4.6 3.2 8.3 7 8.3 1.7 0 2.7-.8 4-.8s2.3.8 4 .8c3.8 0 7-3.7 7-8.3C43 34.6 37.8 30 32 30Z" />
          <circle cx="15" cy="31" r="5.3" />
          <circle cx="24.5" cy="20" r="5.6" />
          <circle cx="39.5" cy="20" r="5.6" />
          <circle cx="49" cy="31" r="5.3" />
        </svg>
      );

    case "heart-paw":
      return (
        <svg {...common}>
          <path d="M32 53.5c-1.1 0-12.8-8.1-12.8-16.1 0-4.4 3.3-7.6 7.3-7.6 2.5 0 4.5 1.3 5.5 3.1 1-1.8 3-3.1 5.5-3.1 4 0 7.3 3.2 7.3 7.6 0 8-11.7 16.1-12.8 16.1Z" />
          <ellipse cx="13.5" cy="27.5" rx="5" ry="6.8" transform="rotate(-18 13.5 27.5)" />
          <ellipse cx="24.5" cy="17.5" rx="5.2" ry="7.2" transform="rotate(-7 24.5 17.5)" />
          <ellipse cx="39.5" cy="17.5" rx="5.2" ry="7.2" transform="rotate(7 39.5 17.5)" />
          <ellipse cx="50.5" cy="27.5" rx="5" ry="6.8" transform="rotate(18 50.5 27.5)" />
        </svg>
      );

    case "halo-paw":
      return (
        <svg {...common}>
          <ellipse
            cx="32"
            cy="10"
            rx="16"
            ry="3.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
          />
          <path d="M32 34c-5.8 0-9.8 4.2-11.6 8.3-1.4 3-2.2 5.8-1.1 8.5 1.2 3 4.4 4.5 7.7 3.8 2-.5 3.4-1.1 5-1.1s3 .6 5 1.1c3.3.7 6.5-.8 7.7-3.8 1.1-2.7.3-5.5-1.1-8.5C41.8 38.2 37.8 34 32 34Z" />
          <ellipse cx="14.5" cy="31.5" rx="4.4" ry="6.2" transform="rotate(-18 14.5 31.5)" />
          <ellipse cx="25" cy="22.5" rx="4.6" ry="6.6" transform="rotate(-7 25 22.5)" />
          <ellipse cx="39" cy="22.5" rx="4.6" ry="6.6" transform="rotate(7 39 22.5)" />
          <ellipse cx="49.5" cy="31.5" rx="4.4" ry="6.2" transform="rotate(18 49.5 31.5)" />
        </svg>
      );

    case "heart":
      return (
        <svg {...common}>
          <path d="M32 54.5C29.6 52.6 10 38.8 10 24.4c0-7.7 5.9-13.4 13.1-13.4 4.1 0 7.1 2.1 8.9 4.9 1.8-2.8 4.8-4.9 8.9-4.9C48.1 11 54 16.7 54 24.4c0 14.4-19.6 28.2-22 30.1Z" />
        </svg>
      );

    case "heart-line":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round">
          <path d="M32 53C29.8 51.2 11 38 11 24.5c0-7.2 5.5-12.5 12.2-12.5 3.9 0 6.9 2 8.8 4.8 1.9-2.8 4.9-4.8 8.8-4.8C47.5 12 53 17.3 53 24.5 53 38 34.2 51.2 32 53Z" />
        </svg>
      );

    case "wings":
      return (
        <svg {...common}>
          <path d="M29 45c-2.5-9-9-16-23-20 3.2 4.4 7.6 6.8 12.6 8.2-4.6.4-8.8-.2-12.4-1.8 3.2 4.3 7.8 6.4 13.2 6.8-3.8 1-7.4.8-10.6-.2 3.2 3.8 7.8 5.2 13.4 4.8-2.8 1.4-5.4 1.8-8.2 1.4 3.4 3 8.4 3.8 15 1.8Z" />
          <path d="M35 45c2.5-9 9-16 23-20-3.2 4.4-7.6 6.8-12.6 8.2 4.6.4 8.8-.2 12.4-1.8-3.2 4.3-7.8 6.4-13.2 6.8 3.8 1 7.4.8 10.6-.2-3.2 3.8-7.8 5.2-13.4 4.8 2.8 1.4 5.4 1.8 8.2 1.4-3.4 3-8.4 3.8-15 1.8Z" />
          <circle cx="32" cy="24" r="3" />
        </svg>
      );

    case "bone":
      return (
        <svg {...common}>
          <path d="M16.5 21.5a6.5 6.5 0 1 0-4.2 11.4 6.5 6.5 0 1 0 8.9 8.7c1.4-1.5 2.1-3.1 4.8-3.1h12c2.7 0 3.4 1.6 4.8 3.1a6.5 6.5 0 1 0 8.9-8.7 6.5 6.5 0 1 0-8.9-8.7c-1.4 1.5-2.1 3.1-4.8 3.1H26c-2.7 0-3.4-1.6-4.8-3.1a6.5 6.5 0 0 0-4.7-2.7Z" />
        </svg>
      );

    case "dog":
      return (
        <svg {...common}>
          <path d="M44 13c-2.6 0-5 1.4-6.4 3.4l-2.6-.6c-1.8-.4-3.8.2-4.8 1.8l-1.5 2.4c-3.8 2.4-6.8 6.8-8.2 12.2-2.2 1.2-4.7 1.2-6.5-.2-1.4-1-3 .8-1.8 2.4 2 2.8 5.2 4.2 8.2 3.8l.4 11.8c0 1.6 1.3 3 3 3h4.5c1.5 0 2.7-1.1 2.7-2.6V44h7.5v6.4c0 1.5 1.2 2.6 2.7 2.6h4.2c1.6 0 2.8-1.3 2.8-2.9V31.5c1.8-1.8 3.3-4.3 3.8-7.5l3.2-.8c1.5-.4 2.3-1.8 1.8-3.2l-1-2.8c-.4-1.2-1.5-2-2.8-2h-2.5c-1.2-1.4-3-2.2-5-2.2Z" />
        </svg>
      );

    case "cat":
      return (
        <svg {...common}>
          <path d="M24 12l2.6 6.2c1.6-.6 3.4-.9 5.4-.9s3.8.3 5.4.9L40 12c1-.4 2.1.3 2.2 1.4l.8 8.8c1.8 2.2 2.8 5 2.8 8.3 0 6.5-3.2 11.8-3.2 17.5 0 2.8 1.5 4 4.2 4 3.4 0 5.5-2.4 5.5-5.6 0-2.8-1.6-4.6-1.6-7.2 0-1.6 1.3-2.7 2.8-2.4 2.2.4 3.5 3.4 3.5 7.4 0 6.8-4.7 11.8-11 11.8H24.5c-3.6 0-6.5-2.9-6.5-6.5 0-6.2 2.4-12.5 2.4-19 0-3.3 1-6.1 2.8-8.3l.8-8.8c.1-1.1 1.2-1.8 2.2-1.4Z" />
        </svg>
      );

    case "horseshoe":
      return (
        <svg {...common}>
          <path d="M18 11c-5.4 5.5-8.5 13-8.5 21.4C9.5 45.6 19.3 55 32 55s22.5-9.4 22.5-22.6c0-8.4-3.1-15.9-8.5-21.4l-6.4 4.6c3.8 4.2 6 9.8 6 16.4 0 8.2-5.7 14.3-13.6 14.3S18.4 40.2 18.4 32c0-6.6 2.2-12.2 6-16.4L18 11Zm-2.5 21a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm3.2 10.2a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm26.6 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm3.2-10.2a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" />
        </svg>
      );

    case "horse":
      return (
        <svg {...common}>
          <path d="M27 11c-1 2.5-1.2 5-.4 7.3-5.2 4.2-9 11.6-9.6 21.7-.2 3.2.6 7 2 12h25.5c-.6-6.2-.4-12.4 1.6-17.8 2.4 1.4 5.8 1.6 7.8-.3 1.4-1.4 1.8-3.6.8-5.3l-4.2-7.3c-1.8-3.2-5.2-5.5-9-6.2l-1.5-4.1c-1-.3-2.1.4-2.6 1.5l-2.4-2.8c-1.4-.4-2.8.2-3.5 1.3H27Z" />
        </svg>
      );

    case "rabbit":
      return (
        <svg {...common}>
          <path d="M24 10c-2.2 0-3.8 2.6-3.4 7.8.3 3.8 1.6 7.6 3.1 10.1-4.8 2.4-8.2 7.5-8.2 13.6 0 4.8 2.4 8.8 6.5 10.5H45c2.2 0 4-1.8 4-4 0-1.9-1.3-3.5-3.1-3.9 1.6-2.5 2.6-5.5 2.6-8.6 0-6.8-4.5-12-10.8-13.2 1.2-3.2 1.8-6.8 1.3-9.8-.5-3-2.5-4.1-4.3-3.2-2.2 1.1-3.4 5.2-3.7 10.1-.8-5.2-3.5-9.4-7-9.4Zm-10 30.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" />
        </svg>
      );

    case "bird":
      return (
        <svg {...common}>
          <path d="M46 17c-4.2 0-7.8 2.6-9.5 6.4-4.2-3.4-10.2-5.8-17.8-6.4 3.4 4.2 6.8 7.5 10.5 9.8-5.2-.2-10.4.6-15.2 2.8 4.4 2.6 9.8 3.6 14.8 3.2-4.4 3.6-8.4 7.8-10.8 12.6 7.6-1.4 14.2-3.8 19.2-7.2 5.4-3.6 9.4-8.8 11.2-15l5.6-1.4-4.2-2.4c-1-1.5-2.3-2.4-3.8-2.4Z" />
        </svg>
      );

    case "butterfly":
      return (
        <svg {...common}>
          <path d="M30.4 30.5C26 20 18.2 12 11.5 13.2 6.2 14.2 5.4 21.8 8.8 28c2.6 4.7 7.6 6.8 13.8 7.2-5.2 1.4-9.8 5.2-10.4 10.2-.6 4.8 3.2 8.2 7.8 7.2 5.6-1.2 9.4-7.6 10.4-14.6h3.2c1 7 4.8 13.4 10.4 14.6 4.6 1 8.4-2.4 7.8-7.2-.6-5-5.2-8.8-10.4-10.2 6.2-.4 11.2-2.5 13.8-7.2 3.4-6.2 2.6-13.8-2.7-14.8C45.8 12 38 20 33.6 30.5V22a1.6 1.6 0 1 0-3.2 0v8.5Z" />
        </svg>
      );

    case "rainbow":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
          <path d="M9 44a23 23 0 0 1 46 0" />
          <path d="M16.5 44a15.5 15.5 0 0 1 31 0" />
          <path d="M24 44a8 8 0 0 1 16 0" />
        </svg>
      );

    case "moon-star":
      return (
        <svg {...common}>
          <path d="M35.5 12c-11.2.4-20 9.6-20 20.8 0 11.5 9.3 20.7 20.8 20.7 6.8 0 12.8-3.3 16.6-8.4-2.1.6-4.3 1-6.6 1-11.2 0-20.3-9.1-20.3-20.3 0-5.4 2.1-10.3 5.5-13.8h4Z" />
          <path d="M44.5 16l2.1 5.1 5.4.5-4.1 3.5 1.3 5.3-4.7-2.9-4.7 2.9 1.3-5.3-4.1-3.5 5.4-.5 2.1-5.1Z" />
        </svg>
      );

    case "star":
      return (
        <svg {...common}>
          <path d="M32 7c2.4 13.5 9.5 20.6 23 23-13.5 2.4-20.6 9.5-23 23-2.4-13.5-9.5-20.6-23-23 13.5-2.4 20.6-9.5 23-23Z" />
        </svg>
      );

    case "infinity":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round">
          <path d="M22.5 21.5c-6.2 0-11 4.7-11 10.5s4.8 10.5 11 10.5c7.5 0 11.5-21 19-21 6.2 0 11 4.7 11 10.5s-4.8 10.5-11 10.5c-7.5 0-11.5-21-19-21Z" />
        </svg>
      );

    case "laurel":
      return (
        <svg {...common}>
          <path
            d="M12 44c12-10 28-10 40 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse cx="19" cy="34" rx="5.5" ry="2.8" transform="rotate(-38 19 34)" />
          <ellipse cx="26" cy="29" rx="5.5" ry="2.8" transform="rotate(-22 26 29)" />
          <ellipse cx="38" cy="29" rx="5.5" ry="2.8" transform="rotate(22 38 29)" />
          <ellipse cx="45" cy="34" rx="5.5" ry="2.8" transform="rotate(38 45 34)" />
          <ellipse cx="32" cy="25" rx="3" ry="6" />
        </svg>
      );

    case "leaf":
      return (
        <svg {...common}>
          <path d="M49 14C31 14 17 24.5 14 43c-.4 2.5.4 4.8 1.5 6.4 1.6 1.1 3.9 1.9 6.4 1.5C40.5 48 51 34 51 16c0-1.1-.9-2-2-2Zm-27.5 29.5c5.2-6.8 12.2-13.2 21-18.8-7.4 6.6-13.8 13.4-18.6 20.6l-2.4-1.8Z" />
        </svg>
      );

    case "rule":
      return (
        <svg {...common}>
          <rect x="8" y="30" width="48" height="3.5" />
          <circle cx="32" cy="31.75" r="4" />
        </svg>
      );

    case "paw-in-heart":
      return (
        <svg {...common}>
          <path fillRule="evenodd" clipRule="evenodd" d="M32 55C29.6 55 8 39.2 8 25.4 8 17.9 13.9 12 21.3 12c4.6 0 8.5 2.3 10.7 5.8 2.2-3.5 6.1-5.8 10.7-5.8C50.1 12 56 17.9 56 25.4 56 39.2 34.4 55 32 55Zm0-22.2c-4.1 0-6.8 3-8.1 5.9-1 2.1-1.6 4.1-.8 6.1.8 2.2 3.1 3.3 5.4 2.7 1.5-.4 2.4-.8 3.5-.8s2.1.4 3.5.8c2.3.6 4.6-.5 5.4-2.7.8-2 .2-4-.8-6.1-1.3-2.9-4-5.9-8.1-5.9Zm-12.3-1.6c-1.9.5-2.9 2.9-2.2 5.3.7 2.3 2.8 3.6 4.7 3 1.9-.6 2.8-3 2.1-5.3-.8-2.3-2.7-3.6-4.6-3Zm7.2-7.8c-2 .4-3.2 2.9-2.7 5.5.6 2.7 2.7 4.5 4.6 4.1 2-.4 3.1-2.8 2.6-5.5-.5-2.7-2.5-4.5-4.5-4.1Zm10.2 0c-2-.4-4 1.4-4.5 4.1-.5 2.7.6 5.1 2.6 5.5 2 .4 4.1-1.4 4.6-4.1.5-2.6-.7-5.1-2.7-5.5Zm7.2 7.8c-1.9-.6-3.8.7-4.6 3-.7 2.3.2 4.7 2.1 5.3 1.9.6 4-.7 4.7-3 .7-2.4-.3-4.8-2.2-5.3Z" />
        </svg>
      );

    case "two-paws":
      return (
        <svg {...common}>
          <g transform="translate(-3 2) scale(0.56)">
            <path d="M32 28.5c-6.8 0-11.2 4.9-13.4 9.7-1.6 3.5-2.7 6.8-1.4 10.1 1.4 3.6 5.2 5.4 9 4.5 2.4-.6 4-1.3 5.8-1.3s3.4.7 5.8 1.3c3.8.9 7.6-.9 9-4.5 1.3-3.3.2-6.6-1.4-10.1-2.2-4.8-6.6-9.7-13.4-9.7Z" />
            <path d="M11.6 25.8c-3.1.9-4.8 4.9-3.6 8.8 1.2 3.8 4.7 6 7.8 5 3.1-1 4.6-4.9 3.4-8.7-1.2-3.9-4.5-6.1-7.6-5.1Z" />
            <path d="M23.6 12.8c-3.3.6-5.4 4.8-4.5 9.2.9 4.5 4.4 7.5 7.7 6.8 3.3-.6 5.2-4.7 4.3-9.2-.9-4.4-4.2-7.5-7.5-6.8Z" />
            <path d="M40.4 12.8c-3.3-.7-6.6 2.4-7.5 6.8-.9 4.5 1 8.6 4.3 9.2 3.3.7 6.8-2.3 7.7-6.8.9-4.4-1.2-8.6-4.5-9.2Z" />
            <path d="M52.4 25.8c-3.1-1-6.4 1.2-7.6 5.1-1.2 3.8.3 7.7 3.4 8.7 3.1 1 6.6-1.2 7.8-5 1.2-3.9-.5-7.9-3.6-8.8Z" />
          </g>
          <g transform="translate(33 20) scale(0.56)">
            <path d="M32 28.5c-6.8 0-11.2 4.9-13.4 9.7-1.6 3.5-2.7 6.8-1.4 10.1 1.4 3.6 5.2 5.4 9 4.5 2.4-.6 4-1.3 5.8-1.3s3.4.7 5.8 1.3c3.8.9 7.6-.9 9-4.5 1.3-3.3.2-6.6-1.4-10.1-2.2-4.8-6.6-9.7-13.4-9.7Z" />
            <path d="M11.6 25.8c-3.1.9-4.8 4.9-3.6 8.8 1.2 3.8 4.7 6 7.8 5 3.1-1 4.6-4.9 3.4-8.7-1.2-3.9-4.5-6.1-7.6-5.1Z" />
            <path d="M23.6 12.8c-3.3.6-5.4 4.8-4.5 9.2.9 4.5 4.4 7.5 7.7 6.8 3.3-.6 5.2-4.7 4.3-9.2-.9-4.4-4.2-7.5-7.5-6.8Z" />
            <path d="M40.4 12.8c-3.3-.7-6.6 2.4-7.5 6.8-.9 4.5 1 8.6 4.3 9.2 3.3.7 6.8-2.3 7.7-6.8.9-4.4-1.2-8.6-4.5-9.2Z" />
            <path d="M52.4 25.8c-3.1-1-6.4 1.2-7.6 5.1-1.2 3.8.3 7.7 3.4 8.7 3.1 1 6.6-1.2 7.8-5 1.2-3.9-.5-7.9-3.6-8.8Z" />
          </g>
        </svg>
      );

    case "bone-heart":
      return (
        <svg {...common}>
          <path d="M32 26c-.9 0-8.6-5.6-8.6-11.1 0-3 2.3-5.2 5-5.2 1.7 0 3.1.9 3.6 2.1.5-1.2 1.9-2.1 3.6-2.1 2.7 0 5 2.2 5 5.2C40.6 20.4 32.9 26 32 26Z" />
          <path d="M17.8 32.6c-3.6 0-6.5 2.9-6.5 6.5 0 1.4.4 2.6 1.1 3.6-.7 1-1.1 2.3-1.1 3.6 0 3.6 2.9 6.5 6.5 6.5 3.4 0 6.2-2.6 6.5-5.9h15.4c.3 3.3 3.1 5.9 6.5 5.9 3.6 0 6.5-2.9 6.5-6.5 0-1.4-.4-2.6-1.1-3.6.7-1 1.1-2.3 1.1-3.6 0-3.6-2.9-6.5-6.5-6.5-3.4 0-6.2 2.6-6.5 5.9H24.3c-.3-3.3-3.1-5.9-6.5-5.9Z" />
        </svg>
      );

    case "heartbeat-paw":
      return (
        <svg {...common}>
          <path d="M6 30.5h10.5l3.5-7.5 4.5 15 3-7.5h5v4.5h-7.3l-4.7 11.5-4.6-15.3-1.6 3.3H6Z" />
          <path d="M58 30.5H47.5v4.5H58Z" />
          <g transform="translate(29 16) scale(0.42)">
            <path d="M32 28.5c-6.8 0-11.2 4.9-13.4 9.7-1.6 3.5-2.7 6.8-1.4 10.1 1.4 3.6 5.2 5.4 9 4.5 2.4-.6 4-1.3 5.8-1.3s3.4.7 5.8 1.3c3.8.9 7.6-.9 9-4.5 1.3-3.3.2-6.6-1.4-10.1-2.2-4.8-6.6-9.7-13.4-9.7Z" />
            <path d="M11.6 25.8c-3.1.9-4.8 4.9-3.6 8.8 1.2 3.8 4.7 6 7.8 5 3.1-1 4.6-4.9 3.4-8.7-1.2-3.9-4.5-6.1-7.6-5.1Z" />
            <path d="M23.6 12.8c-3.3.6-5.4 4.8-4.5 9.2.9 4.5 4.4 7.5 7.7 6.8 3.3-.6 5.2-4.7 4.3-9.2-.9-4.4-4.2-7.5-7.5-6.8Z" />
            <path d="M40.4 12.8c-3.3-.7-6.6 2.4-7.5 6.8-.9 4.5 1 8.6 4.3 9.2 3.3.7 6.8-2.3 7.7-6.8.9-4.4-1.2-8.6-4.5-9.2Z" />
            <path d="M52.4 25.8c-3.1-1-6.4 1.2-7.6 5.1-1.2 3.8.3 7.7 3.4 8.7 3.1 1 6.6-1.2 7.8-5 1.2-3.9-.5-7.9-3.6-8.8Z" />
          </g>
        </svg>
      );

    case "bowl-paw":
      return (
        <svg {...common}>
          <path fillRule="evenodd" clipRule="evenodd" d="M8 29h48c1.1 0 2 .9 2 2 0 10.5-7.4 19.3-17.2 21.4l-.4 1.4c-.3 1.3-1.5 2.2-2.8 2.2H26.4c-1.3 0-2.5-.9-2.8-2.2l-.4-1.4C13.4 50.3 6 41.5 6 31c0-1.1.9-2 2-2Zm24 5.5c-3.6 0-6 2.7-7.2 5.3-.9 1.9-1.4 3.6-.7 5.4.7 1.9 2.8 2.9 4.8 2.4 1.3-.3 2.1-.7 3.1-.7s1.8.4 3.1.7c2 .5 4.1-.5 4.8-2.4.7-1.8.2-3.5-.7-5.4-1.2-2.6-3.6-5.3-7.2-5.3Zm-10.9-1.4c-1.7.5-2.6 2.6-2 4.7.6 2.1 2.5 3.2 4.2 2.7 1.7-.5 2.5-2.6 1.9-4.7-.7-2.1-2.4-3.3-4.1-2.7Zm21.8 0c-1.7-.6-3.4.6-4.1 2.7-.6 2.1.2 4.2 1.9 4.7 1.7.5 3.6-.6 4.2-2.7.6-2.1-.3-4.2-2-4.7Z" />
        </svg>
      );

    case "house-paw":
      return (
        <svg {...common}>
          <path fillRule="evenodd" clipRule="evenodd" d="M32 8 6 30.5l3 3.5 3-2.6V56h40V31.4l3 2.6 3-3.5L32 8Zm0 17.5c-3.9 0-6.5 2.9-7.8 5.6-.9 2-1.5 3.9-.8 5.8.8 2.1 3 3.1 5.2 2.6 1.4-.4 2.3-.8 3.4-.8s2 .4 3.4.8c2.2.5 4.4-.5 5.2-2.6.7-1.9.1-3.8-.8-5.8-1.3-2.7-3.9-5.6-7.8-5.6Zm-11.7-1.6c-1.8.5-2.8 2.8-2.1 5.1.7 2.2 2.7 3.5 4.5 2.9 1.8-.6 2.7-2.9 2-5.1-.7-2.3-2.6-3.5-4.4-2.9Zm23.4 0c-1.8-.6-3.7.6-4.4 2.9-.7 2.2.2 4.5 2 5.1 1.8.6 3.8-.7 4.5-2.9.7-2.3-.3-4.6-2.1-5.1Z" />
        </svg>
      );

    case "infinity-paw":
      return (
        <svg {...common}>
          <path d="M17 22c-6.1 0-11 4.9-11 11s4.9 11 11 11c4.3 0 7.4-2.6 9.6-5.2l-3.8-4.1C21 37 19.3 38.6 17 38.6c-3.1 0-5.6-2.5-5.6-5.6s2.5-5.6 5.6-5.6c2.3 0 4 1.6 5.8 3.9l3.8-4.1C24.4 24.6 21.3 22 17 22Z" />
          <path d="M47 22c-4.3 0-7.4 2.6-9.6 5.2l3.8 4.1c1.8-2.3 3.5-3.9 5.8-3.9 3.1 0 5.6 2.5 5.6 5.6s-2.5 5.6-5.6 5.6c-2.3 0-4-1.6-5.8-3.9l-3.8 4.1C39.6 41.4 42.7 44 47 44c6.1 0 11-4.9 11-11s-4.9-11-11-11Z" />
          <g transform="translate(23 20) scale(0.3)">
            <path d="M32 28.5c-6.8 0-11.2 4.9-13.4 9.7-1.6 3.5-2.7 6.8-1.4 10.1 1.4 3.6 5.2 5.4 9 4.5 2.4-.6 4-1.3 5.8-1.3s3.4.7 5.8 1.3c3.8.9 7.6-.9 9-4.5 1.3-3.3.2-6.6-1.4-10.1-2.2-4.8-6.6-9.7-13.4-9.7Z" />
            <path d="M11.6 25.8c-3.1.9-4.8 4.9-3.6 8.8 1.2 3.8 4.7 6 7.8 5 3.1-1 4.6-4.9 3.4-8.7-1.2-3.9-4.5-6.1-7.6-5.1Z" />
            <path d="M23.6 12.8c-3.3.6-5.4 4.8-4.5 9.2.9 4.5 4.4 7.5 7.7 6.8 3.3-.6 5.2-4.7 4.3-9.2-.9-4.4-4.2-7.5-7.5-6.8Z" />
            <path d="M40.4 12.8c-3.3-.7-6.6 2.4-7.5 6.8-.9 4.5 1 8.6 4.3 9.2 3.3.7 6.8-2.3 7.7-6.8.9-4.4-1.2-8.6-4.5-9.2Z" />
            <path d="M52.4 25.8c-3.1-1-6.4 1.2-7.6 5.1-1.2 3.8.3 7.7 3.4 8.7 3.1 1 6.6-1.2 7.8-5 1.2-3.9-.5-7.9-3.6-8.8Z" />
          </g>
        </svg>
      );

    case "sleeping-curl":
      return (
        <svg {...common}>
          <path d="M39 22c-9.9 0-18 6.5-18 14.5 0 1.6.3 3.1 1 4.5H14c-1.7 0-3 1.3-3 3s1.3 3 3 3h30c7.2 0 13-5.8 13-13S48.2 22 41 22h-2Z" />
          <circle cx="47" cy="31" r="2" />
          <path d="M21 25.5c-3.3-1.9-7.4-1.3-9.3 1.4-1.9 2.7-.9 6.6 2.3 8.5 2.1 1.2 4.5 1.3 6.3.5-.5-1.4-.8-2.9-.8-4.4 0-2.1.5-4.1 1.5-6Z" />
          <path d="M22.5 13.5h7l-4.5 5.5h4.5v2.5h-9l4.5-5.5h-2.5Z" />
          <path d="M32.5 7h6l-3.9 4.8h3.9V14h-7.8l3.9-4.8h-2.1Z" />
        </svg>
      );

    case "cat-back":
      return (
        <svg {...common}>
          <path d="M25.5 16.8 21.6 7.9c-.4-.9.7-1.7 1.4-1.1l7.9 6.3c.7-.1 1.4-.2 2.1-.2s1.4.1 2.1.2l7.9-6.3c.7-.6 1.8.2 1.4 1.1l-3.9 8.9c3.6 3.1 5.8 8 5.8 13.6v20.1c0 2.5-2 4.5-4.5 4.5H24.2c-2.5 0-4.5-2-4.5-4.5V30.4c0-5.6 2.2-10.5 5.8-13.6Z" />
          <path d="M47.2 54c-.9.5-2 .2-2.5-.7-.5-.9-.2-2 .7-2.5 4.1-2.3 6.3-6 6.3-10.2V28.4c0-1 .8-1.9 1.9-1.9s1.9.8 1.9 1.9v12.2c0 5.7-3 10.6-8.3 13.4Z" />
        </svg>
      );


    case "line-paw":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="19" cy="23" rx="5" ry="6.6" transform="rotate(-16 19 23)" />
          <ellipse cx="30.5" cy="17" rx="5.2" ry="7" />
          <ellipse cx="42" cy="19" rx="5" ry="6.6" transform="rotate(16 42 19)" />
          <ellipse cx="51" cy="27.5" rx="4.6" ry="6.2" transform="rotate(30 51 27.5)" />
          <path d="M32 54c-7.4 0-13.6-4-13.6-10.4 0-6 6.1-9.6 13.6-9.6s13.6 3.6 13.6 9.6C45.6 50 39.4 54 32 54Z" />
        </svg>
      );

    case "line-dog":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M32 16.5c8.2 0 14.2 6.2 14.2 14.4 0 9.6-6.2 17-14.2 17s-14.2-7.4-14.2-17c0-8.2 6-14.4 14.2-14.4Z" />
          <path d="M18.4 21c-6.2 1.6-9.4 8.6-8.1 16.6 1 6.6 4.6 10.4 7.7 10.8" />
          <path d="M45.6 21c6.2 1.6 9.4 8.6 8.1 16.6-1 6.6-4.6 10.4-7.7 10.8" />
          <path d="M24.8 32c1.7 2.1 4 2.1 5.7 0" />
          <path d="M33.5 32c1.7 2.1 4 2.1 5.7 0" />
          <path d="M32 43.4 28.1 39.8h7.8Z" />
          <path d="M32 43.4v3.4" />
          <path d="M32 46.8c-1.9 2.7-5.2 2.9-6.9.6" />
          <path d="M32 46.8c1.9 2.7 5.2 2.9 6.9.6" />
        </svg>
      );

    case "line-cat":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="32" cy="34.5" r="16.5" />
          <path d="M19.4 23.6 16 10.4l12.6 6.4" />
          <path d="M44.6 23.6 48 10.4l-12.6 6.4" />
          <path d="M23.8 33c1.7 2.1 4 2.1 5.7 0" />
          <path d="M34.5 33c1.7 2.1 4 2.1 5.7 0" />
          <path d="M32 43.2 28.6 40h6.8Z" />
          <path d="M5 36.2 14.8 37.8" />
          <path d="M5 44 14.9 42" />
          <path d="M59 36.2 49.2 37.8" />
          <path d="M59 44 49.1 42" />
        </svg>
      );

    case "line-bone":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round">
          <path d="M16.5 21.5a6.5 6.5 0 1 0-4.2 11.4 6.5 6.5 0 1 0 8.9 8.7c1.4-1.5 2.1-3.1 4.8-3.1h12c2.7 0 3.4 1.6 4.8 3.1a6.5 6.5 0 1 0 8.9-8.7 6.5 6.5 0 1 0-8.9-8.7c-1.4 1.5-2.1 3.1-4.8 3.1H26c-2.7 0-3.4-1.6-4.8-3.1a6.5 6.5 0 0 0-4.7-2.7Z" />
        </svg>
      );

    case "line-heart-paw":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M32 54.5C29.6 52.6 10 38.8 10 24.4c0-7.7 5.9-13.4 13.1-13.4 4.1 0 7.1 2.1 8.9 4.9 1.8-2.8 4.8-4.9 8.9-4.9C48.1 11 54 16.7 54 24.4c0 14.4-19.6 28.2-22 30.1Z" />
          <ellipse cx="24.2" cy="26.6" rx="3.1" ry="4" transform="rotate(-16 24.2 26.6)" />
          <ellipse cx="31.3" cy="23.3" rx="3.2" ry="4.2" />
          <ellipse cx="38.4" cy="24.5" rx="3.1" ry="4" transform="rotate(16 38.4 24.5)" />
          <path d="M32 43.6c-4.6 0-8.4-2.5-8.4-6.3 0-3.6 3.8-5.8 8.4-5.8s8.4 2.2 8.4 5.8c0 3.8-3.8 6.3-8.4 6.3Z" />
        </svg>
      );

  }
}

