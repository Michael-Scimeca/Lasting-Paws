"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BREED_ENGRAVING_SYMBOLS,
  CLASSIC_ENGRAVING_SYMBOLS,
  CLIPART_ENGRAVING_SYMBOLS,
  ENGRAVING_SYMBOLS,
  EngravingSymbolSvg,
  getEngravingSymbol,
  type EngravingSymbolCategory,
  type EngravingSymbolId,
  type EngravingSymbolOption,
} from "./EngravingSymbols";
import styles from "./engraving-symbol-picker.module.css";

interface Props {
  value: EngravingSymbolId;
  onChange: (id: EngravingSymbolId) => void;
  /** Live symbol scale percentage (50–400). When provided, shows an inline size control right in the picker. */
  symbolScale?: number;
  onSymbolScaleChange?: (scale: number) => void;
  /** Compact variant used inside EngravingPreview's dark strip. */
  variant?: "frame" | "preview";
}

const SCALE_PRESETS = [75, 100, 150, 225, 325] as const;

const TABS: {
  id: EngravingSymbolCategory;
  label: string;
  count: number;
  items: EngravingSymbolOption[];
}[] = [
  {
    id: "classic",
    label: "Classic",
    count: CLASSIC_ENGRAVING_SYMBOLS.length,
    items: CLASSIC_ENGRAVING_SYMBOLS,
  },
  {
    id: "breed",
    label: "Dog Breeds",
    count: BREED_ENGRAVING_SYMBOLS.length,
    items: BREED_ENGRAVING_SYMBOLS,
  },
  {
    id: "clipart",
    label: "Bonus Clipart",
    count: CLIPART_ENGRAVING_SYMBOLS.length,
    items: CLIPART_ENGRAVING_SYMBOLS,
  },
];

export function EngravingSymbolPicker({
  value,
  onChange,
  symbolScale,
  onSymbolScaleChange,
  variant = "frame",
}: Props) {
  const activeMeta = useMemo(() => getEngravingSymbol(value), [value]);
  const [activeTab, setActiveTab] = useState<EngravingSymbolCategory>(
    activeMeta.category
  );
  const [query, setQuery] = useState("");

  // Sync tab if parent changes symbol programmatically to another category
  useEffect(() => {
    if (!query.trim()) {
      setActiveTab(activeMeta.category);
    }
  }, [activeMeta.category, query]);

  const trimmedQuery = query.trim().toLowerCase();
  const isSearching = trimmedQuery.length > 0;

  const visibleItems = useMemo(() => {
    if (isSearching) {
      const terms = trimmedQuery.split(/\s+/).filter(Boolean);
      return ENGRAVING_SYMBOLS.filter((sym) => {
        if (sym.id === "none") return false;
        const haystack = `${sym.label} ${sym.id} ${sym.category}`.toLowerCase();
        return terms.every((t) => haystack.includes(t));
      });
    }
    const found = TABS.find((t) => t.id === activeTab);
    return found ? found.items : CLASSIC_ENGRAVING_SYMBOLS;
  }, [activeTab, isSearching, trimmedQuery]);

  const isRichGrid = isSearching || activeTab !== "classic";

  return (
    <div
      className={`${styles.wrap} ${
        variant === "preview" ? styles.wrapPreview : ""
      }`}
    >
      <div className={styles.head}>
        <span className={styles.title}>
          {`Engraving symbol (${ENGRAVING_SYMBOLS.length} options)`}
        </span>
        <div className={styles.headRight}>
          <span className={styles.selected}>{activeMeta.label}</span>
          {value !== "none" && (
            <button
              type="button"
              className={styles.offChip}
              onClick={() => onChange("none")}
              title="Turn off engraving symbol"
            >
              Off
            </button>
          )}
        </div>
      </div>

      <div className={styles.toolbar}>
        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Engraving symbol categories"
        >
          {TABS.map((tab) => {
            const active = !isSearching && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`${styles.tab}${active ? ` ${styles.tabActive}` : ""}`}
                onClick={() => {
                  setQuery("");
                  setActiveTab(tab.id);
                }}
              >
                <span>{tab.label}</span>
                <span className={styles.tabCount}>{tab.count}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.searchBox}>
          <input
            type="search"
            className={styles.searchInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search breed or icon…"
            aria-label="Search engraving symbols and dog breeds"
          />
          {isSearching && (
            <button
              type="button"
              className={styles.searchClear}
              onClick={() => setQuery("")}
              aria-label="Clear symbol search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {isSearching && (
        <div className={styles.searchMeta}>
          {visibleItems.length === 0
            ? `No symbols match “${query.trim()}”`
            : `${visibleItems.length} ${
                visibleItems.length === 1 ? "match" : "matches"
              } across all ${ENGRAVING_SYMBOLS.length} symbols`}
        </div>
      )}

      {visibleItems.length > 0 && (
        <div
          className={isRichGrid ? styles.richGrid : styles.classicGrid}
          role="group"
          aria-label="Choose engraving symbol"
        >
          {visibleItems.map((sym) => {
            const active = value === sym.id;
            if (isRichGrid) {
              return (
                <button
                  key={sym.id}
                  type="button"
                  className={`${styles.richBtn}${
                    active ? ` ${styles.richBtnActive}` : ""
                  }`}
                  aria-pressed={active}
                  title={sym.label}
                  aria-label={sym.label}
                  onClick={() => onChange(sym.id)}
                >
                  <span className={styles.richThumb}>
                    <EngravingSymbolSvg
                      id={sym.id}
                      className={styles.richSvg}
                    />
                  </span>
                  <span className={styles.richLabel}>{sym.label}</span>
                </button>
              );
            }

            return (
              <button
                key={sym.id}
                type="button"
                className={`${styles.classicBtn}${
                  active ? ` ${styles.classicBtnActive}` : ""
                }`}
                aria-pressed={active}
                title={sym.label}
                aria-label={sym.label}
                onClick={() => onChange(sym.id)}
              >
                {sym.id === "none" ? (
                  <span className={styles.noneText}>OFF</span>
                ) : (
                  <EngravingSymbolSvg
                    id={sym.id}
                    className={styles.classicSvg}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {value !== "none" &&
        typeof symbolScale === "number" &&
        onSymbolScaleChange && (
          <div className={styles.scaleBar}>
            <div className={styles.scaleTop}>
              <span className={styles.scaleLabel}>Symbol size</span>
              <div
                className={styles.scalePresets}
                role="group"
                aria-label="Quick symbol sizes"
              >
                {SCALE_PRESETS.map((pct) => {
                  const active = Math.abs(symbolScale - pct) <= 4;
                  return (
                    <button
                      key={pct}
                      type="button"
                      className={`${styles.scalePresetBtn}${
                        active ? ` ${styles.scalePresetBtnActive}` : ""
                      }`}
                      aria-pressed={active}
                      onClick={() => onSymbolScaleChange(pct)}
                    >
                      {pct}%
                    </button>
                  );
                })}
              </div>
              <span className={styles.scaleValue}>{symbolScale}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={400}
              step={5}
              value={symbolScale}
              onChange={(e) => onSymbolScaleChange(Number(e.target.value))}
              className={styles.scaleSlider}
              aria-label="Symbol size percentage"
            />
          </div>
        )}
    </div>
  );
}
