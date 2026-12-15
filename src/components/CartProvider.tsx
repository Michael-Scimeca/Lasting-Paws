"use client";

import type { ModularFrameConfig } from "./ModularFrameBuilder";
import type { PhysicalDimensions } from "@/lib/dimensions";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { PaymentMethod, PaymentPlan } from "@/lib/deposit";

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
  /** Physical size of the blank, so the replay is at true scale. */
  frameDimensions?: PhysicalDimensions;
}

export interface PlacedOrderRecord {
  orderNumber: string;
  placedAt: string;
  customerName: string;
  email: string;
  fulfillment: "ship" | "pickup";
  shippingLabel: string;
  shippingCost: number;
  subtotal: number;
  total: number;
  paymentPlan?: PaymentPlan;
  paymentMethod?: PaymentMethod;
  depositAmount?: number;
  balanceDue?: number;
  items: CartItem[];
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "lineId">, openDrawer?: boolean) => void;
  removeItem: (lineId: string) => void;
  updateQuantity: (lineId: string, qty: number) => void;
  clearCart: () => void;
  hydrated: boolean;
}

const CART_STORAGE_KEY = "lp_shopping_bag_v1";
export const ORDERS_STORAGE_KEY = "lp_placed_orders_v1";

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

function buildLineKey(item: Omit<CartItem, "lineId">): string {
  const addonKey = item.addons
    .map((a) => a.id)
    .sort()
    .join(",");
  const p = item.personalization;
  return [
    item.productSlug,
    item.variantId,
    addonKey,
    p.petName.trim().toLowerCase(),
    p.dates.trim().toLowerCase(),
    p.engravingNote.trim().toLowerCase(),
  ].join("|");
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {}
    setHydrated(true);
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const addItem = useCallback(
    (incoming: Omit<CartItem, "lineId">, openDrawer = true) => {
      const key = buildLineKey(incoming);
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.lineId === key);
        let next: CartItem[];
        if (idx >= 0) {
          next = prev.map((it, i) =>
            i === idx ? { ...it, quantity: it.quantity + incoming.quantity } : it
          );
        } else {
          next = [...prev, { ...incoming, lineId: key }];
        }
        persist(next);
        return next;
      });
      if (openDrawer) setDrawerOpen(true);
    },
    [persist]
  );

  const removeItem = useCallback(
    (lineId: string) => {
      setItems((prev) => {
        const next = prev.filter((it) => it.lineId !== lineId);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const updateQuantity = useCallback(
    (lineId: string, qty: number) => {
      setItems((prev) => {
        const next =
          qty <= 0
            ? prev.filter((it) => it.lineId !== lineId)
            : prev.map((it) => (it.lineId === lineId ? { ...it, quantity: qty } : it));
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    persist([]);
  }, [persist]);

  const itemCount = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0),
    [items]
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
