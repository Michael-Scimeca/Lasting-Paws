"use client";

import type { ModularFrameConfig } from "./ModularFrameBuilder";
import type { PhysicalDimensions } from "@/lib/dimensions";
import type { StudioConfig } from "@/lib/studioConfig";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { PaymentMethod, PaymentPlan } from "@/lib/deposit";
import { pruneBagPhotos, type BagPhoto } from "@/lib/bagPhotos";
import { cleanOrderItem, MAX_QUANTITY } from "@/lib/orderItems";
import { isProductAvailable, priceItem, roundCents } from "@/lib/pricing";
import { useStoreSettings } from "./StoreSettingsProvider";

export interface CartAddonItem {
  id: string;
  label: string;
  price: number;
}

export interface CartItem {
  lineId: string;
  productSlug: string;
  productName: string;
  image: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number; // base + variant + addons
  quantity: number;
  addons: CartAddonItem[];
  personalization: {
    petName: string;
    dates: string;
    engravingNote: string;
    pawMeasurement?: string;
    /**
     * The customer's own arrangement, already in cut-file form
     * (`clay:54,197,75,75;vial:...`). Absent on the overwhelming majority of
     * orders, which use the automatic layout.
     */
    layout?: string;
    /** "raised" when the name is 1/8" appliqué rather than engraved. */
    letteringStyle?: string;
    /** "raised" when the quote & dates line is appliqué rather than engraved. */
    subLetteringStyle?: string;
    /**
     * The build in words, for the bench. Display only — it is deliberately
     * kept out of engravingNote, which the cut file treats as text to burn.
     */
    buildSummary?: string;
    /** Engraved size of the symbol in mm — breed art needs far more than a paw glyph. */
    symbolMm?: number;
    /** "raised" when the symbol is 1/8" appliqué rather than engraved. */
    symbolStyle?: string;
    /** Fur vial pocket as "24x52" in mm, when the piece has a vial. */
    vialPocket?: string;
    /** Photo aperture as "58x56" in mm, when the piece has a window. */
    photoAperture?: string;
    /** Gift-wrap paper, by its shop name. */
    wrapPaper?: string;
    /** The photo placed in this piece, by the name it is sent under. */
    photoFileName?: string;
  };
  /**
   * The finished arrangement, kept whole so the receipt can replay the exact
   * piece the customer built — their woods, their symbol, their lettering and
   * wherever they dragged each part — instead of a stock photo of someone
   * else's plaque. Stored rather than rendered to an image because the config
   * is a few hundred bytes against a few hundred kilobytes, stays sharp at any
   * size, and cannot drift out of step with how the piece is drawn.
   */
  frameConfig?: ModularFrameConfig;
  /** Font, symbol, wood and lettering, for a piece that is not a frame. */
  studioConfig?: StudioConfig;
  /** Physical size of the blank, so the replay is at true scale. */
  frameDimensions?: PhysicalDimensions;
  /** The photo itself, held in this browser until checkout sends it. */
  photo?: BagPhoto;
  /** Switched off in the shop since it was put in the bag. */
  unavailable?: boolean;
}

export type NewCartItem = Omit<CartItem, "lineId" | "unavailable">;

export interface PlacedOrderRecord {
  orderNumber: string;
  placedAt: string;
  customerName: string;
  email: string;
  fulfillment: "ship" | "pickup";
  shippingLabel: string;
  shippingCost: number;
  subtotal: number;
  discountAmount?: number;
  discountLabel?: string;
  taxAmount?: number;
  taxRate?: number;
  total: number;
  paymentPlan?: PaymentPlan;
  paymentMethod?: PaymentMethod;
  depositPercent?: number;
  depositAmount?: number;
  balanceDue?: number;
  /** The private link to this order. */
  orderUrl?: string;
  items: CartItem[];
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: NewCartItem, openDrawer?: boolean) => void;
  removeItem: (lineId: string) => void;
  updateQuantity: (lineId: string, qty: number) => void;
  clearCart: () => void;
  hydrated: boolean;
}

const CART_STORAGE_KEY = "lp_shopping_bag_v1";
const ORDERS_STORAGE_KEY = "lp_placed_orders_v1";

const CartContext = createContext<CartContextValue>({
  items: [],
  itemCount: 0,
  subtotal: 0,
  drawerOpen: false,
  setDrawerOpen: () => {},
  addItem: () => {},
  removeItem: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  hydrated: false,
});

export function useCart() {
  return useContext(CartContext);
}

/** Orders placed in this browser, newest first. */
export function readPlacedOrders(): PlacedOrderRecord[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (o): o is PlacedOrderRecord => Boolean(o) && typeof o === "object" && typeof o.orderNumber === "string",
    );
  } catch {
    return [];
  }
}

export function rememberPlacedOrder(record: PlacedOrderRecord): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([record, ...readPlacedOrders()].slice(0, 20)));
  } catch {
    // Storage is off or full. The order itself is safe with the workshop.
  }
}

/** A short, steady fingerprint of everything that makes two pieces differ. */
function fingerprint(value: unknown): string {
  const sorted = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(sorted);
    if (v && typeof v === "object") {
      return Object.fromEntries(
        Object.entries(v as Record<string, unknown>)
          .filter(([, x]) => x !== undefined)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, x]) => [k, sorted(x)]),
      );
    }
    return typeof v === "string" ? v.trim() : v;
  };
  const text = JSON.stringify(sorted(value));
  let a = 0x811c9dc5;
  let b = 5381;
  for (let i = 0; i < text.length; i += 1) {
    a = Math.imul(a ^ text.charCodeAt(i), 0x01000193);
    b = Math.imul(b, 33) ^ text.charCodeAt(i);
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

/**
 * Two lines are the same piece only when the whole design matches. Name, dates
 * and quote alone used to decide it, so a walnut frame and a maple one for the
 * same dog were merged into two of whichever was added first.
 */
function buildLineKey(item: NewCartItem): string {
  return `${item.productSlug}|${item.variantId}|${fingerprint([
    item.addons.map((a) => a.id).sort(),
    item.personalization,
    item.frameConfig ?? null,
    item.studioConfig ?? null,
    item.photo?.id ?? null,
  ])}`;
}

/** The saved bag, leaving out anything that cannot be read as a line. */
function readBag(raw: string | null): CartItem[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.flatMap((v) => {
    const it = cleanOrderItem(v);
    if (!it?.productSlug || !it.lineId) return [];
    const photo = (v as { photo?: { id?: unknown; name?: unknown } }).photo;
    return [
      {
        ...it,
        lineId: it.lineId,
        productSlug: it.productSlug,
        image: it.image ?? "/images/keepsake-case.webp",
        variantId: it.variantId ?? "",
        variantLabel: it.variantLabel ?? "",
        addons: it.addons ?? [],
        personalization: {
          ...it.personalization,
          petName: it.personalization?.petName ?? "",
          dates: it.personalization?.dates ?? "",
          engravingNote: it.personalization?.engravingNote ?? "",
        },
        ...(photo && typeof photo.id === "string" && typeof photo.name === "string"
          ? { photo: { id: photo.id, name: photo.name } }
          : {}),
      },
    ];
  });
}

const loadBag = (): CartItem[] => {
  try {
    return readBag(localStorage.getItem(CART_STORAGE_KEY));
  } catch {
    return [];
  }
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useStoreSettings();
  const [stored, setStored] = useState<CartItem[]>([]);
  const latest = useRef<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const bag = loadBag();
    latest.current = bag;
    setStored(bag);
    setHydrated(true);
    void pruneBagPhotos(bag.flatMap((it) => (it.photo ? [it.photo.id] : [])));

    // Another tab changed the bag.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== CART_STORAGE_KEY && e.key !== null) return;
      latest.current = loadBag();
      setStored(latest.current);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  /**
   * Every change starts from what is saved, not from what this tab last saw,
   * so a second tab cannot put back the bag as it was before.
   */
  const change = useCallback((edit: (bag: CartItem[]) => CartItem[]) => {
    let current = latest.current;
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw !== null) current = readBag(raw);
    } catch {
      // Storage is off, so this tab's copy is the only one.
    }
    const next = edit(current);
    latest.current = next;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Kept for this visit only.
    }
    setStored(next);
  }, []);

  const addItem = useCallback(
    (incoming: NewCartItem, openDrawer = true) => {
      const lineId = buildLineKey(incoming);
      change((bag) =>
        bag.some((i) => i.lineId === lineId)
          ? bag.map((it) =>
              it.lineId === lineId
                ? { ...it, quantity: Math.min(MAX_QUANTITY, it.quantity + incoming.quantity) }
                : it,
            )
          : [...bag, { ...incoming, lineId }],
      );
      if (openDrawer) setDrawerOpen(true);
    },
    [change],
  );

  const removeItem = useCallback(
    (lineId: string) => change((bag) => bag.filter((it) => it.lineId !== lineId)),
    [change],
  );

  const updateQuantity = useCallback(
    (lineId: string, qty: number) =>
      change((bag) =>
        qty <= 0
          ? bag.filter((it) => it.lineId !== lineId)
          : bag.map((it) => (it.lineId === lineId ? { ...it, quantity: Math.min(MAX_QUANTITY, qty) } : it)),
      ),
    [change],
  );

  const clearCart = useCallback(() => {
    change(() => []);
    void pruneBagPhotos([]);
  }, [change]);

  // Priced now, not when it was added: a bag can sit for weeks.
  const items = useMemo(
    () =>
      stored.map((it): CartItem => {
        const p = priceItem(it, settings);
        if (!p) return { ...it, unavailable: true };
        return {
          ...it,
          productName: p.product.name,
          variantId: p.variant.id,
          variantLabel: p.variant.label,
          addons: p.addons,
          unitPrice: p.unitPrice,
          unavailable: !isProductAvailable(p.product.slug, settings) || undefined,
        };
      }),
    [stored, settings],
  );

  const itemCount = useMemo(() => items.reduce((sum, it) => sum + it.quantity, 0), [items]);
  const subtotal = useMemo(
    () =>
      roundCents(items.reduce((sum, it) => sum + (it.unavailable ? 0 : it.unitPrice * it.quantity), 0)),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        drawerOpen,
        setDrawerOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        hydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
