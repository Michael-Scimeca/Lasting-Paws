"use client";

import {
  buildRaised3DDropShadow,
  buildRaisedFaceHighlightFilter,
  type RaisedLetterFinish,
  type RaisedShadowConfig,
} from "@/data/lettering";
import { EngravingSymbolSvg, type EngravingSymbolId } from "./EngravingSymbols";
import styles from "./raised-wood-symbol.module.css";

interface Props {
  id: EngravingSymbolId;
  finish: RaisedLetterFinish;
  shadowConfig: RaisedShadowConfig;
}

/**
 * A symbol cut from 1/8" stock and glued proud, built the same way the raised
 * lettering is.
 *
 * Until now a raised symbol was a flat fill in the face colour with an
 * extrusion shadow behind it. The letters beside it carried a photograph of
 * real grain clipped to their shape and a bevel along the lit edge, so the
 * name read as wood and the paw next to it read as a sticker — the same
 * physical object, rendered two different ways on one board.
 *
 * Two layers, as with the text:
 *  - behind, the symbol in the charred sidewall tone, extruded and casting
 *  - in front, the grain clipped to the symbol with the opposing bevel
 *
 * Both of the ways a symbol can be drawn are handled. The built-in glyphs are
 * inline SVG, so the grain goes in as a pattern fill; the breed and clipart
 * art is painted through a mask, so the same grain goes in as its background.
 * One CSS variable drives each, which keeps this to one code path.
 */
export function RaisedWoodSymbol({ id, finish, shadowConfig }: Props) {
  const patternId = `lp-wood-${finish.id}`;

  return (
    <span
      className={styles.wrap}
      style={{
        ["--sym-fill" as string]: `url(#${patternId})`,
        ["--sym-texture" as string]: `url(${finish.textureImage})`,
        ["--sym-face" as string]: finish.faceColor,
      }}
    >
      {/* The grain itself, defined once per finish and referenced by fill. */}
      <svg className={styles.defs} aria-hidden="true" focusable="false">
        <defs>
          <pattern
            id={patternId}
            patternContentUnits="objectBoundingBox"
            width="1"
            height="1"
          >
            <image
              href={finish.textureImage}
              width="1"
              height="1"
              preserveAspectRatio="xMidYMid slice"
            />
          </pattern>
        </defs>
      </svg>

      <span
        className={styles.edgeLayer}
        aria-hidden="true"
        style={{
          color: finish.edgeColor,
          filter: buildRaised3DDropShadow(finish, shadowConfig),
        }}
      >
        <EngravingSymbolSvg id={id} />
      </span>

      <span
        className={styles.faceLayer}
        style={{ filter: buildRaisedFaceHighlightFilter(finish, shadowConfig) }}
      >
        <EngravingSymbolSvg id={id} />
      </span>
    </span>
  );
}
