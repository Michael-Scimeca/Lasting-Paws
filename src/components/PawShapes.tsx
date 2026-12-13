"use client";

export type PawShapeId =
  | "classic"
  | "realistic"
  | "heart"
  | "puppy"
  | "cat"
  | "trail"
  | "stamp"
  | "outline"
  | "badge"
  | "tag"
  | "geometric"
  | "fluffy";

export interface PawShapeMeta {
  id: PawShapeId;
  name: string;
}

export const PAW_SHAPES: PawShapeMeta[] = [
  { id: "classic", name: "Classic Dog" },
  { id: "realistic", name: "Vet Ink Print" },
  { id: "heart", name: "Heart Pad" },
  { id: "puppy", name: "Chubby Puppy" },
  { id: "cat", name: "Dainty Cat" },
  { id: "trail", name: "Shepherd" },
  { id: "stamp", name: "Hand Stamp" },
  { id: "outline", name: "Line Art" },
  { id: "badge", name: "Coin Medallion" },
  { id: "tag", name: "Collar Tag" },
  { id: "geometric", name: "Modern Minimal" },
  { id: "fluffy", name: "5-Toe Bear" },
];

export const PAW_SHAPE_KEY = "lp_paw_shape_id_v1";
export const PAW_SHAPE_EVENT = "lp-paw-shape-change";

export function loadPawShapeId(): PawShapeId {
  if (typeof window === "undefined") return "classic";
  try {
    const raw = localStorage.getItem(PAW_SHAPE_KEY) as PawShapeId | null;
    if (raw && PAW_SHAPES.some((s) => s.id === raw)) return raw;
  } catch {}
  return "classic";
}

export function savePawShapeId(id: PawShapeId) {
  try {
    localStorage.setItem(PAW_SHAPE_KEY, id);
  } catch {}
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(PAW_SHAPE_EVENT, { detail: id }));
  }
}

interface PawShapeSvgProps {
  shapeId: PawShapeId;
  fill?: string;
  ink?: string;
  className?: string;
}

export function PawShapeSvg({
  shapeId,
  fill = "var(--paw-btn-color, #E6A93F)",
  ink = "var(--paw-btn-ink, #3D4D45)",
  className = "hm-paw-shape",
}: PawShapeSvgProps) {
  return (
    <svg className={className} viewBox="0 0 124 116" aria-hidden="true">
      {shapeId === "classic" && (
        <>
          <ellipse cx="24" cy="54" rx="11" ry="15" transform="rotate(-26 24 54)" fill={fill} />
          <ellipse cx="47" cy="27" rx="11.5" ry="16.5" transform="rotate(-9 47 27)" fill={fill} />
          <ellipse cx="77" cy="27" rx="11.5" ry="16.5" transform="rotate(9 77 27)" fill={fill} />
          <ellipse cx="100" cy="54" rx="11" ry="15" transform="rotate(26 100 54)" fill={fill} />
          <path
            d="M 62 47 C 80 47, 96 63, 94 83 C 92 99, 79 106, 67 101 C 64 99.5, 60 99.5, 57 101 C 45 106, 32 99, 30 83 C 28 63, 44 47, 62 47 Z"
            fill={fill}
          />
        </>
      )}

      {shapeId === "realistic" && (
        <>
          {/* Subtle claw tips */}
          <path d="M 18 35 L 15 26 L 24 31 Z" fill={fill} />
          <path d="M 43 9 L 44 1 L 50 8 Z" fill={fill} />
          <path d="M 74 8 L 80 1 L 81 9 Z" fill={fill} />
          <path d="M 100 31 L 109 26 L 106 35 Z" fill={fill} />
          {/* Natural teardrop toes */}
          <path d="M 22 40 C 29 38, 35 47, 33 57 C 31 65, 22 68, 16 62 C 11 56, 14 42, 22 40 Z" fill={fill} />
          <path d="M 47 13 C 54 12, 59 23, 57 34 C 55 42, 46 45, 40 39 C 35 33, 39 14, 47 13 Z" fill={fill} />
          <path d="M 77 13 C 85 14, 89 33, 84 39 C 78 45, 69 42, 67 34 C 65 23, 70 12, 77 13 Z" fill={fill} />
          <path d="M 102 40 C 110 42, 113 56, 108 62 C 102 68, 93 65, 91 57 C 89 47, 95 38, 102 40 Z" fill={fill} />
          {/* Tri-lobed natural metacarpal pad */}
          <path
            d="M 62 46 C 72 46, 78 55, 86 64 C 95 73, 97 86, 91 96 C 85 104, 75 104, 68 98 C 64 95, 60 95, 56 98 C 49 104, 39 104, 33 96 C 27 86, 29 73, 38 64 C 46 55, 52 46, 62 46 Z"
            fill={fill}
          />
        </>
      )}

      {shapeId === "heart" && (
        <>
          <ellipse cx="23" cy="52" rx="10.5" ry="14" transform="rotate(-28 23 52)" fill={fill} />
          <ellipse cx="46" cy="26" rx="11" ry="15.5" transform="rotate(-10 46 26)" fill={fill} />
          <ellipse cx="78" cy="26" rx="11" ry="15.5" transform="rotate(10 78 26)" fill={fill} />
          <ellipse cx="101" cy="52" rx="10.5" ry="14" transform="rotate(28 101 52)" fill={fill} />
          {/* Heart main pad */}
          <path
            d="M 62 106 C 62 106, 28 86, 28 65 C 28 52, 39 45, 50 49 C 56 51, 60 56, 62 60 C 64 56, 68 51, 74 49 C 85 45, 96 52, 96 65 C 96 86, 62 106, 62 106 Z"
            fill={fill}
          />
        </>
      )}

      {shapeId === "puppy" && (
        <>
          <circle cx="21" cy="55" r="13.5" fill={fill} />
          <circle cx="45" cy="27" r="14.5" fill={fill} />
          <circle cx="79" cy="27" r="14.5" fill={fill} />
          <circle cx="103" cy="55" r="13.5" fill={fill} />
          <path
            d="M 62 47 C 84 47, 100 62, 98 83 C 96 99, 82 106, 69 102 C 64 100.5, 60 100.5, 55 102 C 42 106, 28 99, 26 83 C 24 62, 40 47, 62 47 Z"
            fill={fill}
          />
        </>
      )}

      {shapeId === "cat" && (
        <>
          {/* Compact sleek feline toes */}
          <ellipse cx="27" cy="54" rx="9" ry="13.5" transform="rotate(-24 27 54)" fill={fill} />
          <ellipse cx="48" cy="30" rx="9.5" ry="15" transform="rotate(-8 48 30)" fill={fill} />
          <ellipse cx="76" cy="30" rx="9.5" ry="15" transform="rotate(8 76 30)" fill={fill} />
          <ellipse cx="97" cy="54" rx="9" ry="13.5" transform="rotate(24 97 54)" fill={fill} />
          {/* Delicate scalloped cat pad */}
          <path
            d="M 62 50 C 74 50, 88 64, 91 79 C 94 92, 84 102, 74 100 C 69 99, 66 95, 62 95 C 58 95, 55 99, 50 100 C 40 102, 30 92, 33 79 C 36 64, 50 50, 62 50 Z"
            fill={fill}
          />
        </>
      )}

      {shapeId === "trail" && (
        <>
          {/* Athletic elongated dog toes */}
          <ellipse cx="26" cy="52" rx="9.5" ry="16" transform="rotate(-18 26 52)" fill={fill} />
          <ellipse cx="48" cy="23" rx="10" ry="18.5" transform="rotate(-5 48 23)" fill={fill} />
          <ellipse cx="76" cy="23" rx="10" ry="18.5" transform="rotate(5 76 23)" fill={fill} />
          <ellipse cx="98" cy="52" rx="9.5" ry="16" transform="rotate(18 98 52)" fill={fill} />
          {/* Shield-like trail pad */}
          <path
            d="M 62 47 C 76 47, 89 60, 89 79 C 89 95, 78 106, 68 102 C 64 100, 60 100, 56 102 C 46 106, 35 95, 35 79 C 35 60, 48 47, 62 47 Z"
            fill={fill}
          />
        </>
      )}

      {shapeId === "stamp" && (
        <>
          {/* Organic hand-carved lino stamp look */}
          <path d="M 16 47 C 21 38, 33 42, 35 53 C 36 63, 28 70, 19 67 C 11 64, 11 53, 16 47 Z" fill={fill} />
          <path d="M 39 20 C 46 12, 58 17, 58 29 C 58 39, 50 45, 42 42 C 35 39, 34 26, 39 20 Z" fill={fill} />
          <path d="M 66 29 C 66 17, 78 12, 85 20 C 90 26, 89 39, 82 42 C 74 45, 66 39, 66 29 Z" fill={fill} />
          <path d="M 89 53 C 91 42, 103 38, 108 47 C 113 53, 113 64, 105 67 C 96 70, 88 63, 89 53 Z" fill={fill} />
          <path
            d="M 62 48 C 77 49, 95 60, 95 80 C 95 96, 82 107, 69 103 C 64 101, 60 101, 55 103 C 42 107, 29 96, 29 80 C 29 60, 47 49, 62 48 Z"
            fill={fill}
          />
        </>
      )}

      {shapeId === "outline" && (
        <>
          <ellipse cx="24" cy="54" rx="10.5" ry="14.5" transform="rotate(-26 24 54)" fill="none" stroke={fill} strokeWidth="4.5" />
          <ellipse cx="47" cy="27" rx="11" ry="16" transform="rotate(-9 47 27)" fill="none" stroke={fill} strokeWidth="4.5" />
          <ellipse cx="77" cy="27" rx="11" ry="16" transform="rotate(9 77 27)" fill="none" stroke={fill} strokeWidth="4.5" />
          <ellipse cx="100" cy="54" rx="10.5" ry="14.5" transform="rotate(26 100 54)" fill="none" stroke={fill} strokeWidth="4.5" />
          <path
            d="M 62 48 C 79 48, 94 63, 92 83 C 90 98, 78 104, 67 100 C 64 98.5, 60 98.5, 57 100 C 46 104, 34 98, 32 83 C 30 63, 45 48, 62 48 Z"
            fill="none"
            stroke={fill}
            strokeWidth="4.5"
          />
        </>
      )}

      {shapeId === "badge" && (
        <>
          {/* Solid gold coin with knocked-out paw toes at top */}
          <circle cx="62" cy="60" r="53" fill={fill} />
          <ellipse cx="32" cy="52" rx="7.5" ry="10.5" transform="rotate(-24 32 52)" fill={ink} opacity="0.28" />
          <ellipse cx="50" cy="31" rx="8" ry="11.5" transform="rotate(-8 50 31)" fill={ink} opacity="0.28" />
          <ellipse cx="74" cy="31" rx="8" ry="11.5" transform="rotate(8 74 31)" fill={ink} opacity="0.28" />
          <ellipse cx="92" cy="52" rx="7.5" ry="10.5" transform="rotate(24 92 52)" fill={ink} opacity="0.28" />
        </>
      )}

      {shapeId === "tag" && (
        <>
          {/* Engraved brass collar tag silhouette with top ring hole */}
          <path
            d="M 62 8 C 76 8, 84 18, 86 28 C 99 35, 108 50, 108 67 C 108 92, 88 110, 62 110 C 36 110, 16 92, 16 67 C 16 50, 25 35, 38 28 C 40 18, 48 8, 62 8 Z"
            fill={fill}
          />
          <circle cx="62" cy="22" r="5.5" fill="var(--bg, #1F2321)" />
        </>
      )}

      {shapeId === "geometric" && (
        <>
          {/* Crisp flat modern rounded-pill toes + clean dome pad */}
          <rect x="14" y="40" width="18" height="28" rx="9" transform="rotate(-24 23 54)" fill={fill} />
          <rect x="37" y="13" width="19" height="31" rx="9.5" transform="rotate(-8 46.5 28.5)" fill={fill} />
          <rect x="68" y="13" width="19" height="31" rx="9.5" transform="rotate(8 77.5 28.5)" fill={fill} />
          <rect x="92" y="40" width="18" height="28" rx="9" transform="rotate(24 101 54)" fill={fill} />
          <path
            d="M 62 49 C 82 49, 95 64, 95 82 C 95 96, 84 103, 62 103 C 40 103, 29 96, 29 82 C 29 64, 42 49, 62 49 Z"
            fill={fill}
          />
        </>
      )}

      {shapeId === "fluffy" && (
        <>
          {/* 5-toe bear / giant breed paw */}
          <ellipse cx="16" cy="60" rx="9.5" ry="13" transform="rotate(-34 16 60)" fill={fill} />
          <ellipse cx="36" cy="34" rx="10" ry="14.5" transform="rotate(-18 36 34)" fill={fill} />
          <ellipse cx="62" cy="23" rx="10.5" ry="15.5" fill={fill} />
          <ellipse cx="88" cy="34" rx="10" ry="14.5" transform="rotate(18 88 34)" fill={fill} />
          <ellipse cx="108" cy="60" rx="9.5" ry="13" transform="rotate(34 108 60)" fill={fill} />
          <path
            d="M 62 49 C 84 49, 98 64, 96 84 C 94 99, 80 105, 62 104 C 44 105, 30 99, 28 84 C 26 64, 40 49, 62 49 Z"
            fill={fill}
          />
        </>
      )}
    </svg>
  );
}
