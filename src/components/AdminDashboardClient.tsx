"use client";

import { WorkshopBuildSheet } from "./WorkshopBuildSheet";
import { DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { GrowthPlaybook } from "./GrowthPlaybook";
import { CutFileButton } from "./CutFileButton";
import { AdminPackagingTab } from "./AdminPackagingTab";
import { AdminWrappingPaperClient } from "./AdminWrappingPaperClient";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import {
  MATERIALS,
  PRODUCT_BOMS,
  reorderPoint,
  unitCost,
  type Material,
} from "@/data/materials";
import { PawLink } from "./PawTransitionProvider";
import { useSession } from "./SessionProvider";
import { useCart } from "./CartProvider";
import { EmailPreviewStudio } from "./EmailPreviewStudio";
import { getAllSampleEmails, type EmailTemplateId } from "@/lib/emails/templates";
import { classifyEmail, EMAIL_PLAN } from "@/lib/emails/classification";
import { calculateDeposit, PAYMENT_METHOD_LABELS } from "@/lib/deposit";
import { rateOn, summarizeByMonth, summarizeByState, taxForOrder } from "@/lib/tax";
import { morrStateFor, refundDueBy, RISK_LABEL } from "@/lib/morr";
import { sortByUrgency } from "@/lib/admin/orderSort";
import { FILE_RETENTION_DAYS, purgeDue } from "@/lib/admin/retention";
import { rebaseSettings, settingsPatch } from "@/lib/admin/settingsPatch";
import { sentByCustomer } from "@/lib/orderFiles";
import { NumberField } from "./NumberField";
import { useModalFocus } from "./useModalFocus";
import type {
  AdminOrderFile,
  AdminOrderRecord,
  AdminSettings,
  DepositPaymentStatus,
  OrderWorkflowStatus,
  AdminOrderItem,
} from "@/lib/admin/store";
import { OrderFramePreview } from "./OrderFramePreview";
import { hasSomethingToCut, withBoard } from "@/lib/itemBoard";
import { AdminBuildEditor } from "./AdminBuildEditor";

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

type AdminTab =
  | "orders"
  | "files"
  | "emails"
  | "settings"
  | "catalog"
  | "packaging"
  | "wrapping-paper"
  | "tools"
  | "activity"
  | "tax"
  | "growth";

/**
 * What the admin is for, grouped by how often it is opened.
 *
 * Nouns rather than phrases, one or two words, so the row never wraps: a
 * destination that moves between visits costs the one person who uses this the
 * spatial memory that makes it fast. Order matters — daily first, yearly last.
 */
const ADMIN_NAV: { id: string; label: string; tabs: { id: AdminTab; label: string }[] }[] = [
  {
    id: "orders",
    label: "Orders",
    tabs: [
      { id: "orders", label: "Queue" },
      { id: "files", label: "Files & photos" },
    ],
  },
  {
    id: "catalog",
    label: "Catalog",
    tabs: [
      { id: "catalog", label: "Products & pricing" },
      { id: "wrapping-paper", label: "Wrapping paper" },
      { id: "packaging", label: "Packaging" },
    ],
  },
  { id: "marketing", label: "Marketing", tabs: [{ id: "growth", label: "Growth" }] },
  { id: "activity", label: "Activity", tabs: [{ id: "activity", label: "Activity log" }] },
  {
    id: "settings",
    label: "Settings",
    tabs: [
      { id: "settings", label: "Store & deposits" },
      { id: "tax", label: "Sales tax" },
      { id: "emails", label: "Customer emails" },
      { id: "tools", label: "Site tools" },
    ],
  },
];

const WORKFLOW_STATUSES: { value: OrderWorkflowStatus; label: string; tone: string }[] = [
  { value: "new", label: "Awaiting Payment", tone: "danger" },
  { value: "deposit_paid", label: "Deposit Paid", tone: "gold" },
  { value: "proof_sent", label: "Proof Sent", tone: "sage" },
  { value: "approved", label: "Proof Approved", tone: "sage" },
  { value: "engraving", label: "Engraving", tone: "gold" },
  { value: "ready_pickup", label: "Ready for Pickup", tone: "sage" },
  { value: "shipped", label: "Shipped", tone: "sage" },
  { value: "completed", label: "Completed", tone: "muted" },
  { value: "cancelled", label: "Cancelled", tone: "danger" },
];

const DEPOSIT_STATUSES: { value: DepositPaymentStatus; label: string }[] = [
  { value: "deposit_pending", label: "Deposit Pending" },
  { value: "deposit_paid", label: "Deposit Paid" },
  { value: "balance_due", label: "Balance Due" },
  { value: "paid_in_full", label: "Paid in Full" },
  { value: "partially_refunded", label: "Partially Refunded" },
  { value: "fee_retained", label: "Cancellation Fee Retained" },
  { value: "refunded", label: "Refunded" },
  { value: "disputed", label: "Disputed / Chargeback" },
];

/** Money in hand for an order, going by how its payment is marked. */
function amountReceived(o: AdminOrderRecord): number {
  if (o.depositStatus === "paid_in_full") return o.total;
  if (o.depositStatus === "deposit_paid" || o.depositStatus === "balance_due") return o.depositAmount;
  return 0;
}

/** What the customer still has to send. */
function amountOwed(o: AdminOrderRecord): number {
  if (o.status === "cancelled") return 0;
  if (o.depositStatus === "deposit_pending") return o.total;
  if (o.depositStatus === "deposit_paid" || o.depositStatus === "balance_due") return o.balanceDue;
  return 0;
}

const EMPTY_CANCELLATION = {
  by: "customer" as "customer" | "workshop",
  stage: "before proof",
  reason: "",
  refundAmount: 0,
  feeRetained: 0,
  taxRefunded: 0,
  method: "",
};

/** How far the work had got, for the cancellation form. */
function cancellationStage(status: OrderWorkflowStatus): string {
  if (status === "new" || status === "deposit_paid") return "before proof";
  if (status === "proof_sent") return "after proof sent";
  if (status === "approved") return "after proof approved";
  return "after engraving started";
}

/** Typed but not saved yet, for each order. */
type OrderDraft = { tracking?: string; notes?: string };
const DRAFTS_KEY = "lp_admin_drafts";

/** Why a request did not work, in words that say what to do next. */
async function whyItFailed(res: Response, what: string): Promise<string> {
  if (res.status === 401 || res.status === 403) {
    return `${what} You have been signed out. Sign in again in another tab, then try once more.`;
  }
  const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
  return typeof body?.error === "string" ? `${what} ${body.error}` : `${what} Please try again.`;
}
const NO_CONNECTION = "The server could not be reached. Check the connection and try again.";

/** Tools for trying the site out, which a live shop must not offer. */
const DEVELOPMENT = process.env.NODE_ENV !== "production";

const CATEGORY_LABELS: Record<string, string> = {
  fur: "Fur & Keepsake Boxes",
  paw: "Paw Prints",
  home: "Home & Collar Display",
  gift: "Ornaments & Keychains",
  photo: "Photo Portraits",
  garden: "Garden & Outdoor",
};
/** Only the categories that have something in them. */
const CATALOG_CATEGORIES = [...new Set(CATALOG_PRODUCTS.map((p) => p.category as string))];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function statusLabel(status: OrderWorkflowStatus): string {
  return WORKFLOW_STATUSES.find((s) => s.value === status)?.label ?? status;
}

function statusTone(status: OrderWorkflowStatus): string {
  return WORKFLOW_STATUSES.find((s) => s.value === status)?.tone ?? "muted";
}

function depositStatusLabel(status: DepositPaymentStatus): string {
  return DEPOSIT_STATUSES.find((s) => s.value === status)?.label ?? status;
}

export function AdminDashboardClient({
  initialOrders,
  initialSettings,
}: {
  initialOrders: AdminOrderRecord[];
  initialSettings: AdminSettings;
}) {
  const { session, signIn, signOut } = useSession();
  const { itemCount, clearCart } = useCart();

  const [tab, setTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState<AdminOrderRecord[]>(initialOrders);
  /* Whether each line's engraving has been proofed, keyed by order and item.
   * It lives here because the build sheet does the checking and the send panel
   * owns the Burn button, and neither is the other's parent. */
  const [proofState, setProofState] = useState<Record<string, { needed: number; done: number }>>({});
  const [moreOpen, setMoreOpen] = useState(false);
  const [dangerOpen, setDangerOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [settings, setSettings] = useState<AdminSettings>(initialSettings);
  const sampleEmails = useMemo(() => getAllSampleEmails({ settings: { ...settings, cardPayments: false } }), [settings]);
  /** The settings as the server last gave them, to tell what has been edited. */
  const [savedSettings, setSavedSettings] = useState<AdminSettings>(initialSettings);
  const settingsDirty = useMemo(
    () => Object.keys(settingsPatch(savedSettings, settings)).length > 0,
    [savedSettings, settings],
  );

  const [selectedFolder, setSelectedFolder] = useState<string | null>(
    initialOrders[0]?.folder ?? null,
  );
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [fileSearch, setFileSearch] = useState("");
  const [fileTypeFilter, setFileTypeFilter] = useState<"all" | "images" | "pdfs">("all");
  const [lightboxFile, setLightboxFile] = useState<AdminOrderFile | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  useModalFocus(lightboxRef, lightboxFile !== null);
  useEffect(() => {
    if (!lightboxFile) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setLightboxFile(null);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [lightboxFile]);

  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogCat, setCatalogCat] = useState<string>("all");
  const [stock, setStock] = useState<{
    onHand: Record<string, number>;
    usagePerDay: Record<string, number>;
  } | null>(null);
  const [openBom, setOpenBom] = useState<string | null>(null);
  const [auditEntries, setAuditEntries] = useState<
    { at: string; action: string; target?: string; detail?: string; from?: string; to?: string; ip?: string }[]
  >([]);
  const [auditQuery, setAuditQuery] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelDraft, setCancelDraft] = useState(EMPTY_CANCELLATION);
  const [auditLoading, setAuditLoading] = useState(false);
  const [sys, setSys] = useState<{
    versions: { next: string; react: string };
    dependenciesUpdatedAt: string | null;
    storage: { orderFiles: number; orderBytes: number; newestFileAt: string | null };
    termsVersion: string;
    secretsConfigured: { adminPassword: boolean; sessionSecret: boolean; email: boolean; payments: boolean };
  } | null>(null);

  const bomIndex = useMemo(() => {
    const map = new Map<string, (typeof PRODUCT_BOMS)[number]>();
    for (const b of PRODUCT_BOMS) map.set(b.productSlug, b);
    return map;
  }, []);

  /** Materials, costs and live stock behind one catalogue product. */
  function bomDetail(slug: string, price: number) {
    const bom = bomIndex.get(slug);
    if (!bom) return null;

    const lines: {
      m: Material;
      qty: number;
      unit: number;
      line: number;
      onHand: number;
      rop: number;
      low: boolean;
      canMake: number;
    }[] = [];

    let limit = Infinity;
    let limiter: Material | null = null;

    for (const l of bom.lines) {
      const m = MATERIALS.find((x) => x.id === l.materialId);
      if (!m) continue;
      const onHand = stock?.onHand[m.id] ?? 0;
      const usage = stock?.usagePerDay[m.id] ?? 0;
      const rop = reorderPoint(m, usage);
      const canMake = l.qtyPerUnit > 0 ? Math.floor(onHand / l.qtyPerUnit) : Infinity;
      if (canMake < limit) {
        limit = canMake;
        limiter = m;
      }
      lines.push({
        m,
        qty: l.qtyPerUnit,
        unit: unitCost(m),
        line: unitCost(m) * l.qtyPerUnit,
        onHand,
        rop,
        low: onHand <= rop,
        canMake: Number.isFinite(canMake) ? canMake : 0,
      });
    }

    const cost = lines.reduce((sum, l) => sum + l.line, 0);
    return {
      lines,
      cost,
      margin: price - cost,
      marginPct: price > 0 ? ((price - cost) / price) * 100 : 0,
      buildable: Number.isFinite(limit) ? limit : 0,
      limiter,
      buildMinutes: bom.buildMinutes,
    };
  }

  const [refreshing, setRefreshing] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [isDraggingProof, setIsDraggingProof] = useState(false);
  const [toast, setToast] = useState<{ text: string; error: boolean } | null>(null);
  const [sysError, setSysError] = useState("");

  // System health, retention and storage figures.
  useEffect(() => {
    if (tab !== "tools") return;
    let cancelled = false;
    fetch("/api/admin/system")
      .then(async (r) => {
        if (!r.ok) throw new Error(await whyItFailed(r, "These figures could not be loaded."));
        return r.json();
      })
      .then((d) => {
        if (cancelled) return;
        setSys(d);
        setSysError("");
      })
      .catch((e: unknown) => {
        if (!cancelled) setSysError(e instanceof Error && !(e instanceof TypeError) ? e.message : NO_CONNECTION);
      });
    return () => {
      cancelled = true;
    };
  }, [tab]);

  // Audit entries, newest first. Reloaded whenever the tab or filter changes.
  useEffect(() => {
    if (tab !== "activity") return;
    let cancelled = false;
    setAuditLoading(true);
    const t = setTimeout(() => {
      fetch(`/api/admin/audit?q=${encodeURIComponent(auditQuery)}`)
        .then((r) => r.json())
        .then((d) => {
          if (!cancelled) setAuditEntries(d.entries ?? []);
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setAuditLoading(false);
        });
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [tab, auditQuery]);

  // Live material stock, shared with /admin/inventory.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/inventory")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("no stock figures"))))
      .then((d) => {
        if (!cancelled) setStock(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const proofInputRef = useRef<HTMLInputElement | null>(null);

  const flashToast = (text: string, error = false) => {
    const next = { text, error };
    setToast(next);
    // A problem stays up long enough to be read and acted on.
    window.setTimeout(() => setToast((cur) => (cur === next ? null : cur)), error ? 9000 : 3200);
  };

  const selectedOrder = useMemo(
    () => orders.find((o) => o.folder === selectedFolder) ?? orders[0] ?? null,
    [orders, selectedFolder],
  );

  /* What has been typed and not saved, kept per order.
   *
   * It used to be one pair of boxes refilled whenever another order was opened,
   * so half-written notes disappeared, and a tracking number typed for one
   * order could be saved onto the next. The tab keeps it too, so a reload or a
   * look at another page does not lose it either. */
  const [drafts, setDrafts] = useState<Record<string, OrderDraft>>({});
  useEffect(() => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(DRAFTS_KEY) ?? "{}") as Record<string, OrderDraft>;
      if (kept && typeof kept === "object") setDrafts((now) => ({ ...kept, ...now }));
    } catch {
      // Nothing was kept, or it cannot be read.
    }
  }, []);
  const editDraft = (folder: string, change: OrderDraft | null) => {
    setDrafts((prev) => {
      const next = { ...prev };
      if (change) next[folder] = { ...next[folder], ...change };
      else delete next[folder];
      try {
        sessionStorage.setItem(DRAFTS_KEY, JSON.stringify(next));
      } catch {
        // Private windows can refuse. The text is still on screen.
      }
      return next;
    });
  };
  const draft = selectedOrder ? drafts[selectedOrder.folder] : undefined;
  const draftTracking = draft?.tracking ?? selectedOrder?.trackingNumber ?? "";
  const draftNotes = draft?.notes ?? selectedOrder?.adminNotes ?? "";
  const setDraftTracking = (tracking: string) =>
    selectedOrder && editDraft(selectedOrder.folder, { tracking });
  const setDraftNotes = (notes: string) => selectedOrder && editDraft(selectedOrder.folder, { notes });

  const [manualWorkflowMode, setManualWorkflowMode] = useState(false);
  const [selectedEmailId, setSelectedEmailId] = useState<EmailTemplateId>("order-confirmation");

  const selectOrder = (ord: AdminOrderRecord) => {
    setSelectedFolder(ord.folder);
    // Nothing left open on one order may greet you on the next.
    setMoreOpen(false);
    setDangerOpen(false);
    setDeleteConfirm("");
    setCancelOpen(false);
    setManualWorkflowMode(false);
  };

  const openCancellation = (ord: AdminOrderRecord) => {
    setCancelDraft({ ...EMPTY_CANCELLATION, stage: cancellationStage(ord.status) });
    setCancelOpen(true);
  };

  const replaceOrder = (updated: AdminOrderRecord) =>
    setOrders((prev) => prev.map((o) => (o.folder === updated.folder ? updated : o)));

  const refreshAll = async () => {
    setRefreshing(true);
    try {
      const [ordRes, setRes] = await Promise.all([
        fetch("/api/admin/orders", { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
      ]);
      const bad = [ordRes, setRes].find((r) => !r.ok);
      if (bad) {
        flashToast(await whyItFailed(bad, "Could not refresh."), true);
        return;
      }
      const nextOrders: AdminOrderRecord[] = (await ordRes.json()).orders ?? [];
      setOrders(nextOrders);
      if (!nextOrders.some((o) => o.folder === selectedFolder)) {
        setSelectedFolder(nextOrders[0]?.folder ?? null);
      }
      const fresh: AdminSettings | undefined = (await setRes.json()).settings;
      if (fresh) {
        setSettings((mine) => rebaseSettings(fresh, savedSettings, mine));
        setSavedSettings(fresh);
      }
      flashToast("Dashboard refreshed");
    } catch {
      flashToast(NO_CONNECTION, true);
    } finally {
      setRefreshing(false);
    }
  };

  const persistOrderPatch = async (
    patch: Partial<{
      status: OrderWorkflowStatus;
      depositStatus: DepositPaymentStatus;
      trackingNumber: string;
      adminNotes: string;
    }>,
    toastLabel?: string,
  ): Promise<boolean> => {
    if (!selectedOrder) return false;
    setSavingOrder(true);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(selectedOrder.folder)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(patch.status !== undefined ? { status: patch.status } : {}),
          ...(patch.depositStatus !== undefined ? { depositStatus: patch.depositStatus } : {}),
          ...(patch.trackingNumber !== undefined ? { trackingNumber: patch.trackingNumber } : {}),
          ...(patch.adminNotes !== undefined ? { adminNotes: patch.adminNotes } : {}),
          manualOverride: manualWorkflowMode,
        }),
      });
      if (!res.ok) {
        flashToast(await whyItFailed(res, "The change was not saved."), true);
        return false;
      }
      const updated: AdminOrderRecord = (await res.json()).order;
      replaceOrder(updated);
      flashToast(toastLabel ?? `Saved ${updated.reference}`);
      return true;
    } catch {
      flashToast(NO_CONNECTION, true);
      return false;
    } finally {
      setSavingOrder(false);
    }
  };

  /** Writes the cancellation record and the refund figures onto the order. */
  const saveCancellation = async (folder: string) => {
    /* Keeping a fee and returning everything are different outcomes for the
     * tax return. When no money moved, the payment is left as it was. */
    const depositStatus: DepositPaymentStatus | undefined =
      cancelDraft.feeRetained > 0
        ? "fee_retained"
        : cancelDraft.refundAmount > 0
          ? "refunded"
          : undefined;
    setSavingOrder(true);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(folder)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "cancelled",
          ...(depositStatus ? { depositStatus } : {}),
          cancellation: { at: new Date().toISOString(), ...cancelDraft },
        }),
      });
      if (!res.ok) {
        flashToast(await whyItFailed(res, "The cancellation was not recorded."), true);
        return;
      }
      replaceOrder((await res.json()).order);
      setCancelOpen(false);
      flashToast("Cancellation recorded");
    } catch {
      flashToast(NO_CONNECTION, true);
    } finally {
      setSavingOrder(false);
    }
  };

  /** Records that a delay option notice went out, and moves the ship-by date. */
  const recordDelayNotice = async (folder: string, extraDays: number) => {
    const order = orders.find((o) => o.folder === folder);
    if (!order) return;
    const current = morrStateFor(order);
    const base = current.shipBy ? new Date(current.shipBy) : new Date();
    const newShipBy = new Date(base.getTime() + extraDays * 86400000).toISOString();
    const notices = [
      ...(order.delayNotices ?? []),
      {
        sentAt: new Date().toISOString(),
        newShipBy,
        // 30 days or less: silence counts as consent under 16 CFR 435.
        response: extraDays <= 30 ? ("no_response" as const) : undefined,
      },
    ];
    setSavingOrder(true);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(folder)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delayNotices: notices }),
      });
      if (!res.ok) {
        flashToast(await whyItFailed(res, "The notice was not recorded."), true);
        return;
      }
      replaceOrder((await res.json()).order);
      flashToast(`Delay notice recorded — new ship-by ${new Date(newShipBy).toLocaleDateString("en-US")}`);
    } catch {
      flashToast(NO_CONNECTION, true);
    } finally {
      setSavingOrder(false);
    }
  };

  const trackingEdited = Boolean(
    selectedOrder && draftTracking.trim() !== (selectedOrder.trackingNumber ?? "").trim(),
  );
  const notesEdited = Boolean(
    selectedOrder && draftNotes.trim() !== (selectedOrder.adminNotes ?? "").trim(),
  );
  /** A tracking number is what marks an order shipped. */
  const savingWillShip =
    trackingEdited &&
    draftTracking.trim() !== "" &&
    !["shipped", "completed", "cancelled"].includes(selectedOrder?.status ?? "");

  const handleSaveOrder = async () => {
    if (!selectedOrder || !(trackingEdited || notesEdited)) return;
    const { folder, reference } = selectedOrder;
    const saved = await persistOrderPatch(
      {
        ...(trackingEdited ? { trackingNumber: draftTracking.trim() } : {}),
        ...(notesEdited ? { adminNotes: draftNotes } : {}),
      },
      savingWillShip ? `${reference} marked as shipped` : `Saved ${reference}`,
    );
    if (saved) editDraft(folder, null);
  };

  const handleQuickStatus = async (nextStatus: OrderWorkflowStatus) => {
    await persistOrderPatch(
      { status: nextStatus },
      `${selectedOrder?.reference ?? "Order"} moved to ${statusLabel(nextStatus)}`,
    );
  };

  const handleQuickDepositStatus = async (nextDeposit: DepositPaymentStatus) => {
    await persistOrderPatch(
      { depositStatus: nextDeposit },
      `${selectedOrder?.reference ?? "Order"} payment marked ${depositStatusLabel(nextDeposit)}`,
    );
  };

  const markFirstPayment = () =>
    handleQuickDepositStatus(selectedOrder?.paymentPlan === "full" ? "paid_in_full" : "deposit_paid");

  const handleUploadFilesToOrder = async (folder: string, incoming: FileList | File[] | null) => {
    if (!incoming || incoming.length === 0) return;
    const form = new FormData();
    Array.from(incoming).forEach((f) => form.append("files", f));
    setUploadingFiles(true);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(folder)}`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        flashToast(await whyItFailed(res, "Nothing was uploaded."), true);
        return;
      }
      const data = await res.json();
      const updated: AdminOrderRecord = data.order;
      replaceOrder(updated);
      flashToast(
        data.autoAdvancedToProof
          ? `Uploaded ${incoming.length} file${incoming.length === 1 ? "" : "s"} — auto-moved to Proof Sent`
          : `Uploaded ${incoming.length} file${incoming.length === 1 ? "" : "s"} to ${updated.reference}`,
      );
    } catch {
      flashToast(NO_CONNECTION, true);
    } finally {
      setUploadingFiles(false);
    }
  };

  const handleDeleteFile = async (file: AdminOrderFile) => {
    if (!window.confirm(`Delete "${file.name}" from order ${file.orderReference}?`)) return;
    try {
      const res = await fetch(file.url, { method: "DELETE" });
      if (!res.ok) {
        flashToast(await whyItFailed(res, `${file.name} was not deleted.`), true);
        return;
      }
    } catch {
      flashToast(NO_CONNECTION, true);
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.folder === file.folder ? { ...o, files: o.files.filter((f) => f.name !== file.name) } : o,
      ),
    );
    if (lightboxFile?.url === file.url) setLightboxFile(null);
    flashToast(`Deleted ${file.name}`);
  };

  /** Finished orders whose photos are past the time the privacy policy gives. */
  const photosDue = useMemo(() => purgeDue(orders), [orders]);
  const [purging, setPurging] = useState<string | null>(null);
  const handlePurge = async (order: AdminOrderRecord) => {
    const n = order.files.length;
    if (
      !window.confirm(
        `Delete ${n === 1 ? "the 1 photo or file" : `all ${n} photos and files`} on ${order.reference} (${order.customerName})? ` +
          "The order and its payment record are kept. The files cannot be brought back.",
      )
    ) {
      return;
    }
    setPurging(order.folder);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(order.folder)}/files`, {
        method: "DELETE",
      });
      if (!res.ok) {
        flashToast(await whyItFailed(res, `${order.reference} still has files.`), true);
        return;
      }
      replaceOrder((await res.json()).order);
      flashToast(`Deleted the files on ${order.reference}`);
    } catch {
      flashToast(NO_CONNECTION, true);
    } finally {
      setPurging(null);
    }
  };

  const copyCustomerLink = async (order: AdminOrderRecord) => {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(order.folder)}/customer-link`, {
        method: "POST",
      });
      if (!res.ok) {
        flashToast(await whyItFailed(res, "Could not make the link."), true);
        return;
      }
      const { url } = (await res.json()) as { url: string };
      try {
        await navigator.clipboard.writeText(url);
        flashToast(`Link for ${order.reference} copied. Only send it to ${order.customerName}.`);
      } catch {
        // Browsers refuse the clipboard on plain http, such as over the LAN.
        window.prompt("Copy this private link for the customer:", url);
      }
    } catch {
      flashToast(NO_CONNECTION, true);
    }
  };

  /**
   * Deleting an order and everything uploaded with it.
   *
   * This used to be a red button in the same row as Save, behind a single
   * browser confirm. Putting a destructive action next to the one you press
   * twenty times a day is among the oldest known interface mistakes, and it is
   * worst exactly where this is used: repetitive work, where the hand gets
   * ahead of the eye. A generic "are you sure" does not help either — asked
   * often enough it stops being read.
   *
   * So it has moved to the bottom of the order, on its own, and asks for the
   * order's reference to be typed. That cannot be done by reflex, and typing
   * the reference means looking at which order is about to go.
   */
  const handleDeleteOrder = async (order: AdminOrderRecord) => {
    if (deleteConfirm.trim().toUpperCase() !== order.reference.toUpperCase()) return;
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(order.folder)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        flashToast(await whyItFailed(res, `${order.reference} was not deleted.`), true);
        return;
      }
    } catch {
      flashToast(NO_CONNECTION, true);
      return;
    }
    const remaining = orders.filter((o) => o.folder !== order.folder);
    setOrders(remaining);
    editDraft(order.folder, null);
    if (remaining.length > 0) selectOrder(remaining[0]);
    else setSelectedFolder(null);
    flashToast(`Deleted order ${order.reference}`);
  };

  const handleCreateSampleOrder = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/orders", { method: "POST" });
      if (!res.ok) {
        flashToast(await whyItFailed(res, "No sample order was made."), true);
        return;
      }
      const created: AdminOrderRecord = (await res.json()).order;
      setOrders((prev) => [created, ...prev]);
      selectOrder(created);
      setTab("orders");
      flashToast(`Created sample order ${created.reference} with 2 attached photos`);
    } catch {
      flashToast(NO_CONNECTION, true);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSaveSettings = async () => {
    const sent = settings;
    const patch = settingsPatch(savedSettings, sent);
    if (Object.keys(patch).length === 0) {
      flashToast("Nothing has changed since the last save");
      return;
    }
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        flashToast(await whyItFailed(res, "Your changes were not saved. They are still on screen."), true);
        return;
      }
      const fresh: AdminSettings = (await res.json()).settings;
      // Anything typed while this was saving is newer, and stays.
      setSettings((now) => rebaseSettings(fresh, sent, now));
      setSavedSettings(fresh);
      flashToast("Saved. The shop is using the new settings now.");
    } catch {
      flashToast(`${NO_CONNECTION} Your changes are still on screen.`, true);
    } finally {
      setSavingSettings(false);
    }
  };

  // Closing the tab would lose these. Order notes are kept by the tab itself.
  useEffect(() => {
    if (!settingsDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [settingsDirty]);

  // KPI metrics
  const kpis = useMemo(
    () => ({
      openQueue: orders.filter((o) => !["completed", "shipped", "cancelled"].includes(o.status)).length,
      stillToCollect: orders.reduce((sum, o) => sum + amountOwed(o), 0),
    }),
    [orders],
  );

  /**
   * The queues the day is actually worked in.
   *
   * The status dropdown listed every workflow stage and defaulted to "All",
   * which meant the shape of the day — how much is waiting on a proof, how much
   * is cut and waiting to go out — was invisible until you opened the menu and
   * picked one. A worklist should answer "what do I do next" on sight, so the
   * stages are grouped into the things that are actually done differently,
   * each carrying its count, and the counts are visible without clicking.
   */
  type OrderQueue = { id: string; label: string; match: (o: AdminOrderRecord) => boolean };
  const QUEUES: OrderQueue[] = useMemo<OrderQueue[]>(
    () => [
      { id: "all", label: "All", match: () => true },
      {
        id: "awaiting_payment",
        label: "Awaiting payment",
        match: (o) => o.status === "new",
      },
      {
        id: "needs_proof",
        label: "Needs a proof",
        match: (o) => o.status === "deposit_paid",
      },
      {
        id: "waiting",
        label: "Waiting on customer",
        match: (o) => o.status === "proof_sent",
      },
      {
        id: "to_make",
        label: "To make",
        match: (o) => o.status === "approved" || o.status === "engraving",
      },
      {
        id: "to_send",
        label: "To send",
        match: (o) => o.status === "ready_pickup",
      },
      {
        id: "done",
        label: "Done",
        match: (o) =>
          o.status === "shipped" || o.status === "completed" || o.status === "cancelled",
      },
    ],
    [],
  );

  const queueCounts = useMemo(() => {
    const out: Record<string, number> = {};
    for (const q of QUEUES) out[q.id] = orders.filter((o) => q.match(o)).length;
    return out;
  }, [orders, QUEUES]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    const queue = QUEUES.find((x) => x.id === statusFilter);
    const matched = orders.filter((o) => {
      if (queue && statusFilter !== "all" && !queue.match(o)) return false;
      if (!q) return true;
      const hay = [
        o.reference,
        o.customerName,
        o.email,
        o.clinic,
        o.trackingNumber,
        ...o.items.map((i) => `${i.productName} ${i.personalization?.petName ?? ""}`),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    // Overdue first, then nearest ship-by. See sortByUrgency for the rule.
    return sortByUrgency(matched);
  }, [orders, orderSearch, statusFilter, QUEUES]);

  /**
   * Whether the two free-text fields hold unsaved edits.
   *
   * Everything else on this screen writes the moment you click it; tracking and
   * notes wait for a button. Two save models in one pane is how a change gets
   * lost — you type, you move on, and nothing told you the typing was different
   * from the clicking. Rather than make these save on their own (a half-typed
   * tracking number would auto-mark the order shipped), the screen now says so:
   * the bar appears when there is something to save and not before.
   */
  const orderDirty = trackingEdited || notesEdited;

  const allFiles = useMemo(() => orders.flatMap((o) => o.files), [orders]);

  const filteredFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    return allFiles.filter((f) => {
      if (fileTypeFilter === "images" && !f.isImage) return false;
      if (fileTypeFilter === "pdfs" && !f.isPdf) return false;
      if (!q) return true;
      const hay = `${f.name} ${f.orderReference} ${f.customerName} ${f.petNames.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allFiles, fileSearch, fileTypeFilter]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((p) => {
      if (catalogCat !== "all" && p.category !== catalogCat) return false;
      if (!q) return true;
      return `${p.name} ${p.slug} ${p.materials} ${p.tagline}`.toLowerCase().includes(q);
    });
  }, [catalogSearch, catalogCat]);

  const previewDepositSample = calculateDeposit(
    85,
    "deposit",
    settings.requireDeposit ? settings.depositPercent / 100 : 0,
  );

  const handleProofDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingProof(false);
    if (selectedOrder) {
      handleUploadFilesToOrder(selectedOrder.folder, e.dataTransfer.files);
    }
  };

  const updateProductOverride = (
    slug: string,
    patch: Partial<{ enabled: boolean; priceOverride?: number; badgeOverride?: string }>,
  ) => {
    const current = settings.productOverrides[slug] ?? { enabled: true };
    const next: AdminSettings = {
      ...settings,
      productOverrides: {
        ...settings.productOverrides,
        [slug]: { ...current, ...patch },
      },
    };
    setSettings(next);
  };

  return (
    <section className="lp-admin-section">
      <div className="wrap">
        {/* Top Command Header */}
        <div className="lp-admin-top">
          <div>
            <span className="lp-admin-kicker">Schaumburg Workshop Control Center</span>
            <h1 className="lp-admin-title">
              Lasting Paws <span className="accent-gold">Admin</span>
            </h1>
          </div>

          <div className="lp-admin-top-actions">
            <span className={`lp-admin-live-pill${settings.acceptingOrders ? "" : " is-paused"}`}>
              {settings.acceptingOrders ? "Accepting Orders" : "Orders Paused"}
            </span>
            {DEVELOPMENT && (
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={handleCreateSampleOrder}
                disabled={refreshing}
              >
                + Sample Order w/ Photos
              </button>
            )}
            {orders.length > 0 && (
              <a className="btn btn-sm btn-ghost" href="/api/admin/export?kind=orders" download>
                Export CSV
              </a>
            )}
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={refreshAll}
              disabled={refreshing}
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {toast && (
          <div
            className={`lp-admin-toast${toast.error ? " is-error" : ""}`}
            role={toast.error ? "alert" : "status"}
          >
            {toast.text}
          </div>
        )}

        {/* What the five metric tiles were replaced with.

            A dashboard is meant to answer a question you can act on. Total
            purchases (1) and proof files (0) answer none, and deposits and
            remaining balances were each mechanically half of order volume for
            as long as the deposit stays at 50% — three tiles showing one
            number. The figure worth having is the one that prompts a phone
            call: money still owed. Counts of what needs doing live on the queue
            itself, where the work is. */}
        {kpis.stillToCollect > 0 && (
          <p className="lp-admin-collect">
            <strong>{money(kpis.stillToCollect)}</strong> still to collect
            {kpis.openQueue > 0 && ` · ${kpis.openQueue} order${kpis.openQueue === 1 ? "" : "s"} in the queue`}
          </p>
        )}

        {/* Navigation.

            Twelve tabs in one wrapping row, one of them duplicated, with the
            orders you touch hourly sitting beside the sales-tax rate you touch
            once a year. The count was never the problem — a visible menu is
            recognition, not recall, and the old "seven items" rule is about
            memory, not menus. What was wrong is that the row mixed frequencies,
            wrapped onto two lines so nothing stayed where muscle memory left
            it, and used phrases where a noun would do.

            Five destinations now, in the order of how often they are opened,
            with the once-a-year settings gathered behind one of them. Every
            panel that existed still exists. */}
        <nav className="lp-admin-nav" aria-label="Admin sections">
          {ADMIN_NAV.map((group) => {
            const active = group.tabs.some((t) => t.id === tab);
            return (
              <button
                key={group.id}
                type="button"
                aria-current={active ? "page" : undefined}
                className={`lp-admin-navitem${active ? " is-active" : ""}`}
                onClick={() => setTab(group.tabs[0].id)}
              >
                {group.label}
                {group.id === "orders" && orders.length > 0 && (
                  <span className="lp-admin-navcount">{orders.length}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* The group's own sections, shown only inside it, so configuration
            never competes for space with the work. */}
        {(() => {
          const group = ADMIN_NAV.find((g) => g.tabs.some((t) => t.id === tab));
          if (!group || group.tabs.length < 2) return null;
          return (
            <div className="lp-admin-subnav" role="tablist" aria-label={`${group.label} sections`}>
              {group.tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  className={`lp-admin-subtab${tab === t.id ? " is-active" : ""}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          );
        })()}

        {/* ================================================================
            TAB 1: PURCHASES & ORDERS
           ================================================================ */}
        {tab === "orders" && (
          <div className="lp-admin-orders-layout">
            {(() => {
              const atRisk = orders
                .map((o) => ({ o, m: morrStateFor(o) }))
                .filter((x) => x.m.risk === "overdue" || x.m.risk === "due_soon")
                .sort((a, b) => (a.m.daysRemaining ?? 0) - (b.m.daysRemaining ?? 0));
              if (atRisk.length === 0) return null;
              return (
                <div className="lp-morr-banner">
                  <h3>Ship-by obligations ({atRisk.length})</h3>
                  <p>
                    Under the FTC Mail Order Rule you must ship by the date you promised, or
                    within 30 days of having both payment and the customer&rsquo;s files. If you
                    cannot, the delay notice has to reach them <strong>before</strong> that date
                    &mdash; afterwards your only option is a full refund within 7 working days,
                    in cash, not store credit.
                  </p>
                  <ul>
                    {atRisk.map(({ o, m }) => (
                      <li key={o.folder}>
                        <button
                          type="button"
                          className="lp-morr-ref"
                          onClick={() => selectOrder(o)}
                        >
                          {o.reference}
                        </button>{" "}
                        <span className={`lp-morr-pill is-${m.risk}`}>{RISK_LABEL[m.risk]}</span>{" "}
                        {o.customerName} &mdash; {m.message}
                        {m.risk === "overdue" && (
                          <em>
                            {" "}
                            Refund deadline if they do not consent:{" "}
                            {new Date(refundDueBy(new Date().toISOString())).toLocaleDateString("en-US")}.
                          </em>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}
            {photosDue.length > 0 && (
              <p className="lp-admin-photos-due">
                {photosDue.length === 1
                  ? "1 finished order still holds a customer's photos"
                  : `${photosDue.length} finished orders still hold customers' photos`}{" "}
                past {FILE_RETENTION_DAYS} days.{" "}
                <button type="button" onClick={() => setTab("tools")}>
                  Review and delete them
                </button>
              </p>
            )}
            {/* LEFT: Order List */}
            <div className="lp-admin-panel">
              <div className="lp-admin-filter-row">
                <input
                  type="search"
                  className="lp-admin-input"
                  placeholder="Search order #, name, email, pet, clinic..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
              </div>

              <div className="lp-admin-queues" role="tablist" aria-label="Order queues">
                {QUEUES.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === q.id}
                    className={`lp-admin-queue${statusFilter === q.id ? " is-active" : ""}${
                      queueCounts[q.id] === 0 ? " is-empty" : ""
                    }`}
                    onClick={() => setStatusFilter(q.id)}
                  >
                    {q.label}
                    <span>{queueCounts[q.id]}</span>
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="lp-admin-empty">
                  <p>
                    {orders.length === 0
                      ? "No orders yet. New ones appear here as soon as they are placed."
                      : "No orders match this search and queue."}
                  </p>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        setOrderSearch("");
                        setStatusFilter("all");
                      }}
                    >
                      Show every order
                    </button>
                  )}
                </div>
              ) : (
                <div className="lp-admin-order-list">
                  {filteredOrders.map((ord) => {
                    const active = selectedOrder?.folder === ord.folder;
                    const petSummary = ord.items
                      .map((i) => i.personalization?.petName)
                      .filter(Boolean)
                      .join(", ");
                    /* The ship-by clock, on the card. It already drove the sort
                       order and the banner above; a row that is late should say
                       so where you are looking, not only in a banner you may
                       have scrolled past. */
                    const risk = morrStateFor(ord);
                    return (
                      <button
                        key={ord.folder}
                        type="button"
                        className={`lp-admin-order-row${active ? " is-active" : ""}${
                          risk.risk === "overdue" ? " is-overdue" : ""
                        }`}
                        onClick={() => selectOrder(ord)}
                      >
                        <div className="lp-admin-order-row-top">
                          <strong>{ord.reference}</strong>
                          <span className={`lp-admin-badge is-${statusTone(ord.status)}`}>
                            {statusLabel(ord.status)}
                          </span>
                        </div>
                        <div className="lp-admin-order-row-mid">
                          <span>{ord.customerName}</span>
                          <strong className="lp-admin-price">{money(ord.total)}</strong>
                        </div>
                        <div className="lp-admin-order-row-meta">
                          <span>
                            {ord.items.reduce((s, i) => s + i.quantity, 0)} item
                            {ord.items.reduce((s, i) => s + i.quantity, 0) === 1 ? "" : "s"}
                            {petSummary ? ` · ${petSummary}` : ""}
                          </span>
                          <span>
                            Deposit {money(ord.depositAmount)} &middot;{" "}
                            {ord.files.length} {ord.files.length === 1 ? "file" : "files"}
                          </span>
                        </div>
                        <div className="lp-admin-order-row-date">
                          <span>{formatDate(ord.receivedAt)}</span>
                          {(risk.risk === "overdue" || risk.risk === "due_soon") && (
                            <span className={`lp-admin-row-risk is-${risk.risk}`}>
                              {risk.risk === "overdue"
                                ? risk.daysRemaining
                                  ? `${Math.abs(risk.daysRemaining)}d overdue`
                                  : "overdue"
                                : `ships in ${risk.daysRemaining}d`}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* RIGHT: Order Inspector */}
            <div className="lp-admin-panel">
              {!selectedOrder ? (
                <div className="lp-admin-empty">
                  <p>Select an order on the left to view items, customer files, and controls.</p>
                </div>
              ) : (
                <div className="lp-admin-inspector">
                  <div className="lp-admin-inspector-head">
                    <div>
                      <span className="lp-admin-kicker">Folder: .orders/{selectedOrder.folder}</span>
                      <h2>
                        {selectedOrder.reference} &mdash;{" "}
                        <span className="accent-gold">{selectedOrder.customerName}</span>
                      </h2>
                      <p className="lp-admin-sub">
                        Received {formatDate(selectedOrder.receivedAt)} &middot;{" "}
                        <a href={`mailto:${selectedOrder.email}`}>{selectedOrder.email}</a>
                        {selectedOrder.phone ? ` · ${selectedOrder.phone}` : ""}
                      </p>
                    </div>
                    <div className="lp-admin-inspector-totals">
                      <div>
                        <span>Order Total</span>
                        <strong>{money(selectedOrder.total)}</strong>
                      </div>
                      <div>
                        <span>Deposit ({selectedOrder.depositPercent}%)</span>
                        <strong className="accent-gold">{money(selectedOrder.depositAmount)}</strong>
                      </div>
                      <div>
                        <span>Balance Due</span>
                        <strong>{money(selectedOrder.balanceDue)}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Visual 1-Click Workflow Pipeline (Auto-Saves) */}
                  {(() => {
                    const deliveryStage: { value: OrderWorkflowStatus; label: string } =
                      selectedOrder.fulfillment === "pickup"
                        ? { value: "ready_pickup", label: "Ready for Pickup" }
                        : { value: "shipped", label: "Shipped" };
                    const pipeline: { value: OrderWorkflowStatus; label: string }[] = [
                      { value: "deposit_paid", label: "Deposit Paid" },
                      { value: "proof_sent", label: "Proof Sent" },
                      { value: "approved", label: "Approved" },
                      { value: "engraving", label: "Engraving" },
                      deliveryStage,
                      { value: "completed", label: "Completed" },
                    ];
                    const stage = selectedOrder.status;
                    const activeIdx = pipeline.findIndex((p) => p.value === stage);
                    const nextStage =
                      activeIdx >= 0 && activeIdx < pipeline.length - 1 ? pipeline[activeIdx + 1] : null;

                    return (
                      <div className="lp-admin-pipeline-box">
                        <div className="lp-admin-pipeline-head">
                          <div>
                            <span className="lp-admin-pipeline-label">
                              Order Workflow Stage{" "}
                              <small>
                                (
                                {stage === "new"
                                  ? "waiting for the first payment"
                                  : stage === "cancelled"
                                    ? "cancelled"
                                    : manualWorkflowMode
                                      ? "manual override unlocked"
                                      : "auto-advances on proof upload, approval & tracking"}
                                )
                              </small>
                            </span>
                          </div>
                          <div className="lp-admin-pipeline-actions">
                            {stage === "new" && (
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                disabled={savingOrder}
                                onClick={markFirstPayment}
                              >
                                {selectedOrder.paymentPlan === "full"
                                  ? "Mark Payment Received"
                                  : "Mark Deposit Received"}
                              </button>
                            )}
                            {nextStage && (
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                disabled={savingOrder}
                                onClick={() => handleQuickStatus(nextStage.value)}
                              >
                                Move to {nextStage.label}
                              </button>
                            )}
                            {/* The rare and the reversible should not look like
                                the thing you do every time. Moving to the next
                                stage is the action; unlocking manual control and
                                cancelling the order are exceptions, so they live
                                one click further away. */}
                            <div className="lp-admin-more">
                              <button
                                type="button"
                                className={`lp-admin-cancel-pill${moreOpen ? " is-active" : ""}`}
                                aria-expanded={moreOpen}
                                aria-haspopup="menu"
                                onClick={() => setMoreOpen((m) => !m)}
                              >
                                More actions
                              </button>
                              {moreOpen && (
                                <>
                                  <button
                                    type="button"
                                    className="lp-admin-more-scrim"
                                    aria-label="Close menu"
                                    onClick={() => setMoreOpen(false)}
                                  />
                                  <div className="lp-admin-more-menu" role="menu">
                                    <button
                                      type="button"
                                      role="menuitem"
                                      onClick={() => {
                                        setManualWorkflowMode((m) => !m);
                                        setMoreOpen(false);
                                      }}
                                    >
                                      {manualWorkflowMode
                                        ? "Lock the stage back to auto"
                                        : "Set the stage manually…"}
                                      <small>
                                        {manualWorkflowMode
                                          ? "Go back to advancing on proof, approval and tracking"
                                          : "Normally it advances itself; use this to correct it"}
                                      </small>
                                    </button>
                                    {/* One way to cancel, not two.

                                        This used to flip the status straight to
                                        cancelled, while a separate "Cancel &
                                        refund…" button lower down opened the
                                        form that records the refund amount, the
                                        reason and the deposit's fate. Two
                                        controls with near-identical names in
                                        different places, and the quicker one
                                        left exactly the record the Mail Order
                                        Rule asks you to keep. Both now lead to
                                        the form. */}
                                    <button
                                      type="button"
                                      role="menuitem"
                                      disabled={savingOrder}
                                      onClick={() => {
                                        if (stage === "cancelled") {
                                          // Goes on to "deposit paid" by itself if the money is still here.
                                          persistOrderPatch(
                                            { status: "new" },
                                            `${selectedOrder.reference} reopened`,
                                          );
                                        } else {
                                          openCancellation(selectedOrder);
                                        }
                                        setMoreOpen(false);
                                      }}
                                    >
                                      {stage === "cancelled"
                                        ? "Reopen this order"
                                        : "Cancel & refund…"}
                                      <small>
                                        {stage === "cancelled"
                                          ? "Puts it back in the queue where its payment stands"
                                          : "Records the refund, the reason and what you kept"}
                                      </small>
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="lp-admin-stepper" role="radiogroup" aria-label="Order workflow status">
                          {pipeline.map((step, idx) => {
                            const isCurrent = stage === step.value;
                            const isDone = activeIdx > idx;
                            return (
                              <button
                                key={step.value}
                                type="button"
                                role="radio"
                                aria-checked={isCurrent}
                                disabled={savingOrder || !manualWorkflowMode}
                                className={`lp-admin-step-btn${isCurrent ? " is-current" : ""}${
                                  isDone ? " is-done" : ""
                                }`}
                                style={!manualWorkflowMode ? { cursor: "default", opacity: isCurrent || isDone ? 1 : 0.72 } : undefined}
                                onClick={() => {
                                  if (manualWorkflowMode) handleQuickStatus(step.value);
                                }}
                              >
                                <span className="lp-admin-step-num">
                                  {isDone ? "✓" : `0${idx + 1}`}
                                </span>
                                <span className="lp-admin-step-name">{step.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Auto-Synced Deposit & Payment Status (manual pills shown only in Manual Override) */}
                  <div className="lp-admin-pay-strip">
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                      }}
                    >
                      <span className="lp-admin-pipeline-label" style={{ marginBottom: 0 }}>
                        Deposit &amp; Payment Status{" "}
                        <small>
                          ({manualWorkflowMode ? "manual override unlocked" : "auto-synced with order milestones"})
                        </small>
                      </span>
                      {!manualWorkflowMode && (
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                          <span
                            className={`lp-admin-pay-pill is-active${
                              selectedOrder.depositStatus === "refunded" ? " is-danger" : ""
                            }`}
                            style={{ cursor: "default" }}
                          >
                            {depositStatusLabel(selectedOrder.depositStatus)}
                          </span>
                          {(selectedOrder.depositStatus === "deposit_paid" ||
                            selectedOrder.depositStatus === "balance_due") && (
                            <button
                              type="button"
                              className="btn btn-sm btn-ghost"
                              disabled={savingOrder}
                              onClick={() => handleQuickDepositStatus("paid_in_full")}
                            >
                              Mark Balance Paid
                            </button>
                          )}
                          {selectedOrder.depositStatus === "deposit_pending" &&
                            selectedOrder.status !== "new" &&
                            selectedOrder.status !== "cancelled" && (
                              <button
                                type="button"
                                className="btn btn-sm btn-ghost"
                                disabled={savingOrder}
                                onClick={markFirstPayment}
                              >
                                {selectedOrder.paymentPlan === "full"
                                  ? "Mark Payment Received"
                                  : "Mark Deposit Received"}
                              </button>
                            )}
                        </div>
                      )}
                    </div>
                    {manualWorkflowMode && (
                      <div
                        className="lp-admin-pay-pills"
                        role="radiogroup"
                        aria-label="Deposit payment status"
                        style={{ marginTop: 10 }}
                      >
                        {DEPOSIT_STATUSES.map((s) => (
                          <button
                            key={s.value}
                            type="button"
                            role="radio"
                            aria-checked={selectedOrder.depositStatus === s.value}
                            disabled={savingOrder}
                            className={`lp-admin-pay-pill${
                              selectedOrder.depositStatus === s.value ? " is-active" : ""
                            }${s.value === "refunded" ? " is-danger" : ""}`}
                            onClick={() => handleQuickDepositStatus(s.value)}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Tracking & Workshop Notes */}
                  <div className="lp-admin-notes-grid">
                    <label className="lp-field">
                      <span>USPS / Carrier Tracking Number (auto-marks Shipped)</span>
                      <input
                        type="text"
                        value={draftTracking}
                        onChange={(e) => setDraftTracking(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleSaveOrder();
                          }
                        }}
                        placeholder="Paste tracking # & press Enter to auto-ship..."
                      />
                    </label>
                    <label className="lp-field">
                      <span>Internal Workshop Notes (never shown to the customer)</span>
                      <textarea
                        rows={2}
                        value={draftNotes}
                        onChange={(e) => setDraftNotes(e.target.value)}
                        placeholder="Clay disc size, wood grain, proof notes..."
                      />
                    </label>
                  </div>

                  {/* Unsaved changes say so, next to the boxes they were typed in. */}
                  {orderDirty && (
                    <div className="lp-admin-savebar" role="status">
                      <span>
                        {savingWillShip
                          ? "Saving this tracking number marks the order as shipped."
                          : `Unsaved ${trackingEdited && notesEdited ? "tracking and notes" : trackingEdited ? "tracking" : "notes"}`}
                      </span>
                      <div>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          onClick={() => editDraft(selectedOrder.folder, null)}
                        >
                          Discard
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={handleSaveOrder}
                          disabled={savingOrder}
                        >
                          {savingOrder ? "Saving…" : savingWillShip ? "Save & Mark Shipped" : "Save"}
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedOrder.changeRequests.length > 0 && (
                    <div className="lp-admin-callout is-urgent">
                      <h3>The customer asked for a change</h3>
                      {selectedOrder.changeRequests.map((c) => (
                        <blockquote key={c.at}>
                          {c.message}
                          <cite>{formatDate(c.at)}</cite>
                        </blockquote>
                      ))}
                    </div>
                  )}

                  {selectedOrder.proofApproval && (
                    <div className="lp-admin-callout">
                      <h3>Proof approved by the customer</h3>
                      <p>
                        {formatDate(selectedOrder.proofApproval.at)}
                        {selectedOrder.proofApproval.files.length > 0 &&
                          `, looking at ${selectedOrder.proofApproval.files.join(", ")}`}
                        .
                      </p>
                    </div>
                  )}

                  {selectedOrder.cancellation ? (
                    <div className="lp-cancel-record">
                      <h3>Cancellation record</h3>
                      <p className="lp-admin-sub">
                        {new Date(selectedOrder.cancellation.at).toLocaleString("en-US")} &middot;
                        cancelled by {selectedOrder.cancellation.by} at the{" "}
                        {selectedOrder.cancellation.stage} stage
                      </p>
                      <dl className="lp-cancel-grid">
                        <div>
                          <dt>Refunded</dt>
                          <dd>{money(selectedOrder.cancellation.refundAmount)}</dd>
                        </div>
                        <div>
                          <dt>Fee retained</dt>
                          <dd>{money(selectedOrder.cancellation.feeRetained)}</dd>
                        </div>
                        <div>
                          <dt>Tax refunded</dt>
                          <dd>{money(selectedOrder.cancellation.taxRefunded)}</dd>
                        </div>
                        <div>
                          <dt>Method</dt>
                          <dd>{selectedOrder.cancellation.method || "—"}</dd>
                        </div>
                      </dl>
                      {selectedOrder.cancellation.reason && (
                        <p className="lp-admin-sub">{selectedOrder.cancellation.reason}</p>
                      )}
                      <p className="lp-admin-sub lp-morr-fine">
                        Terms accepted at order time:{" "}
                        <code>{selectedOrder.termsVersion ?? "not recorded"}</code>
                      </p>
                    </div>
                  ) : cancelOpen ? (
                    <div className="lp-cancel-record">
                      <h3>Record a cancellation</h3>
                      <div className="lp-cancel-form">
                        <label>
                          <span>Cancelled by</span>
                          <select
                            value={cancelDraft.by}
                            onChange={(e) =>
                              setCancelDraft({
                                ...cancelDraft,
                                by: e.target.value as "customer" | "workshop",
                              })
                            }
                          >
                            <option value="customer">Customer</option>
                            <option value="workshop">Workshop</option>
                          </select>
                        </label>
                        <label>
                          <span>Stage</span>
                          <select
                            value={cancelDraft.stage}
                            onChange={(e) => setCancelDraft({ ...cancelDraft, stage: e.target.value })}
                          >
                            <option>before proof</option>
                            <option>after proof sent</option>
                            <option>after proof approved</option>
                            <option>after engraving started</option>
                          </select>
                        </label>
                        <label>
                          <span>Refund $</span>
                          <NumberField
                            min={0}
                            step="0.01"
                            value={cancelDraft.refundAmount}
                            onValue={(n) => setCancelDraft({ ...cancelDraft, refundAmount: n ?? 0 })}
                          />
                        </label>
                        <label>
                          <span>Fee kept $</span>
                          <NumberField
                            min={0}
                            step="0.01"
                            value={cancelDraft.feeRetained}
                            onValue={(n) => setCancelDraft({ ...cancelDraft, feeRetained: n ?? 0 })}
                          />
                        </label>
                        <label>
                          <span>Tax refunded $</span>
                          <NumberField
                            min={0}
                            step="0.01"
                            value={cancelDraft.taxRefunded}
                            onValue={(n) => setCancelDraft({ ...cancelDraft, taxRefunded: n ?? 0 })}
                          />
                        </label>
                        <label>
                          <span>Refund method</span>
                          <input
                            type="text"
                            placeholder="Venmo, check, cash…"
                            value={cancelDraft.method}
                            onChange={(e) => setCancelDraft({ ...cancelDraft, method: e.target.value })}
                          />
                        </label>
                        <label className="lp-cancel-wide">
                          <span>Reason</span>
                          <input
                            type="text"
                            placeholder="What the customer said, in their words"
                            value={cancelDraft.reason}
                            onChange={(e) => setCancelDraft({ ...cancelDraft, reason: e.target.value })}
                          />
                        </label>
                      </div>
                      {(() => {
                        const received = amountReceived(selectedOrder);
                        const accounted = cancelDraft.refundAmount + cancelDraft.feeRetained;
                        return (
                          <p className="lp-admin-sub">
                            {received === 0
                              ? "No payment is marked as received on this order, so there is nothing to refund."
                              : `${money(received)} is marked as received. The refund and the fee you keep should add up to that${
                                  Math.abs(accounted - received) < 0.005 ? "." : `, and come to ${money(accounted)} so far.`
                                }`}
                          </p>
                        );
                      })()}
                      <p className="lp-admin-sub lp-morr-fine">
                        A retained cancellation fee is not taxable gross receipts, and the sales
                        tax on it should go back to the customer in full (86 Ill. Adm. Code
                        130.401(b)). Refunds you deduct on the return for the period you actually
                        refund in.
                      </p>
                      <div className="lp-admin-action-bar" style={{ marginTop: 10 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => saveCancellation(selectedOrder.folder)}
                          disabled={savingOrder}
                        >
                          {savingOrder ? "Saving…" : "Save cancellation record"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          onClick={() => setCancelOpen(false)}
                        >
                          Never mind
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {(() => {
                    const m = morrStateFor(selectedOrder);
                    return (
                      <div className="lp-morr-order">
                        <div className="lp-morr-order-head">
                          <span className={`lp-morr-pill is-${m.risk}`}>{RISK_LABEL[m.risk]}</span>
                          <strong>
                            {m.shipBy
                              ? `Ship by ${new Date(m.shipBy).toLocaleDateString("en-US")}`
                              : "No ship-by date yet"}
                          </strong>
                          {m.noticesSent > 0 && (
                            <span className="lp-admin-sub">
                              {m.noticesSent} delay notice{m.noticesSent === 1 ? "" : "s"} on file
                            </span>
                          )}
                        </div>
                        <p className="lp-admin-sub">{m.message}</p>
                        {m.clockStarted && m.risk !== "shipped" && (
                          <div className="lp-admin-action-bar" style={{ marginTop: 8 }}>
                            <button
                              type="button"
                              className="btn btn-sm btn-ghost"
                              onClick={() => recordDelayNotice(selectedOrder.folder, 14)}
                              disabled={savingOrder}
                            >
                              Record delay notice (+14 days)
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-ghost"
                              onClick={() => recordDelayNotice(selectedOrder.folder, 30)}
                              disabled={savingOrder}
                            >
                              +30 days
                            </button>
                          </div>
                        )}
                        <p className="lp-admin-sub lp-morr-fine">
                          A delay of 30 days or less: silence counts as consent. Longer than 30
                          days, or indefinite: the order cancels unless they agree. Send the
                          notice from Settings, Customer emails, then record it here.
                        </p>
                      </div>
                    );
                  })()}

                  <div className="lp-admin-action-bar">
                    <a
                      className="btn btn-sm btn-ghost"
                      href={`mailto:${selectedOrder.email}?subject=${encodeURIComponent(
                        `Your Lasting Paws proof & order (${selectedOrder.reference})`,
                      )}`}
                    >
                      Email Customer
                    </a>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => copyCustomerLink(selectedOrder)}
                    >
                      Copy Customer&rsquo;s Order Link
                    </button>
                  </div>

                  {/* Customer & Delivery Details */}
                  <div className="lp-admin-detail-block">
                    <h3>Customer &amp; Delivery</h3>
                    <div className="lp-admin-kv-grid">
                      <div>
                        <span>Fulfillment</span>
                        <strong>
                          {selectedOrder.fulfillment === "pickup"
                            ? "Local Schaumburg Pickup"
                            : selectedOrder.shippingLabel || "USPS Shipping"}
                        </strong>
                      </div>
                      <div>
                        <span>Shipping Address</span>
                        <strong>
                          {selectedOrder.fulfillment === "pickup"
                            ? settings.pickupLocation
                            : `${selectedOrder.address || "—"}, ${selectedOrder.city} ${selectedOrder.state} ${selectedOrder.zip}`}
                        </strong>
                      </div>
                      <div>
                        <span>Payment Method</span>
                        <strong>
                          {PAYMENT_METHOD_LABELS[selectedOrder.paymentMethod] ?? "Card"} (
                          {selectedOrder.paymentPlan === "full" ? "Paid in full" : "Deposit plan"})
                        </strong>
                      </div>
                      <div>
                        <span>Referring Clinic</span>
                        <strong>{selectedOrder.clinic || "None"}</strong>
                      </div>
                      <div>
                        <span>How The Total Adds Up</span>
                        <strong>
                          {[
                            `Items ${money(selectedOrder.subtotal)}`,
                            selectedOrder.discountAmount > 0 &&
                              `${selectedOrder.discountLabel || "discount"} −${money(selectedOrder.discountAmount)}`,
                            `shipping ${selectedOrder.shippingCost > 0 ? money(selectedOrder.shippingCost) : "free"}`,
                            selectedOrder.taxAmount !== undefined &&
                              `sales tax ${money(selectedOrder.taxAmount)}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </strong>
                      </div>
                      {selectedOrder.isGift && (
                        <div>
                          <span>Gift{selectedOrder.giftRecipient ? ` For ${selectedOrder.giftRecipient}` : ""}</span>
                          <strong>
                            {selectedOrder.giftNote ? `“${selectedOrder.giftNote}”` : "No card message"}
                          </strong>
                        </div>
                      )}
                      {selectedOrder.have.length > 0 && (
                        <div>
                          <span>What They Have</span>
                          <strong>{selectedOrder.have.join(", ")}</strong>
                        </div>
                      )}
                      {selectedOrder.customerNotes && (
                        <div className="is-wide">
                          <span>Customer&rsquo;s Notes</span>
                          <strong>{selectedOrder.customerNotes}</strong>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Purchased Items & Engraving Details */}
                  <div className="lp-admin-detail-block">
                    <h3>Purchased Items &amp; Engraving ({selectedOrder.items.length})</h3>
                    <div className="lp-admin-items-stack">
                      {selectedOrder.items.map(withBoard).map((item, idx) => (
                        <div
                          // The order is part of the key, so an editor or a proof
                          // checklist never carries over to another customer's piece.
                          key={`${selectedOrder.folder}:${item.lineId || idx}`}
                          className="lp-admin-item-card"
                        >
                          {/* The catalogue photograph is a picture of a different
                              plaque with another pet's name on it. The bench needs
                              to see the piece this customer actually built - which
                              wood, which inserts, and where they dragged them - so
                              the stored build is replayed instead, and the photo is
                              only the fallback for orders placed before builds were
                              kept. */}
                          {item.frameConfig ? (
                            <OrderFramePreview
                              config={item.frameConfig}
                              dimensions={item.frameDimensions}
                              productSlug={item.productSlug ?? ""}
                              productName={item.productName}
                              petName={item.personalization?.petName ?? ""}
                              dates={item.personalization?.dates ?? ""}
                              engravingNote={item.personalization?.engravingNote ?? ""}
                              fallbackImage={item.image ?? ""}
                              alt={`${item.productName} as the customer arranged it`}
                              size="bench"
                            />
                          ) : (
                            item.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img decoding="async" loading="lazy" src={item.image} alt={item.productName} className="lp-admin-item-img" />
                            )
                          )}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="lp-admin-item-head">
                              <strong>
                                {item.productName} &times; {item.quantity}
                              </strong>
                              <strong className="accent-gold">
                                {money(item.unitPrice * item.quantity)}
                              </strong>
                            </div>
                            {item.variantLabel && (
                              <div className="lp-admin-item-meta">{item.variantLabel}</div>
                            )}
                            {item.personalization && (
                              <div className="lp-admin-pers-box">
                                {item.personalization.petName && (
                                  <div>
                                    <span>Pet Name:</span> <strong>{item.personalization.petName}</strong>
                                  </div>
                                )}
                                {item.personalization?.dates && (
                                  <div>
                                    <span>Dates:</span> <strong>{item.personalization?.dates}</strong>
                                  </div>
                                )}
                                {item.personalization?.engravingNote && (
                                  <div>
                                    <span>Quote / Note:</span>{" "}
                                    <strong>&ldquo;{item.personalization?.engravingNote}&rdquo;</strong>
                                  </div>
                                )}
                                {item.personalization.pawMeasurement && (
                                  <div>
                                    <span>Clay Measurement:</span>{" "}
                                    <strong>{item.personalization.pawMeasurement}</strong>
                                  </div>
                                )}
                                {hasSomethingToCut(item) && (
                                  <CutFileButton
                                    reference={selectedOrder.reference}
                                    item={item}
                                    strapThicknessMm={settings.strapThicknessMm}
                                    gateReason={(() => {
                                      const st = proofState[`${selectedOrder.folder}:${idx}`];
                                      if (!st || st.needed === 0) return null;
                                      if (st.done >= st.needed) return null;
                                      return (
                                        `The engraving has not been proofed. Open Show cut positions ` +
                                        `on this line and read each line of text against the drawing ` +
                                        `(${st.done} of ${st.needed} checked).`
                                      );
                                    })()}
                                  />
                                )}
                                {item.frameConfig && (
                                  <AdminBuildEditor
                                    folder={selectedOrder.folder}
                                    index={idx}
                                    item={item}
                                    onSaved={(updated) =>
                                      setOrders((prev) =>
                                        prev.map((o) => (o.folder === updated.folder ? updated : o))
                                      )
                                    }
                                  />
                                )}
                                {hasSomethingToCut(item) && (
                                  <WorkshopBuildSheet
                                    onProofChange={(st) =>
                                      setProofState((prev) => {
                                        const key = `${selectedOrder.folder}:${idx}`;
                                        const was = prev[key];
                                        if (was && was.needed === st.needed && was.done === st.done) {
                                          return prev;
                                        }
                                        return { ...prev, [key]: st };
                                      })
                                    }
                                    reference={selectedOrder.reference}
                                    item={item}
                                    strapThicknessMm={settings.strapThicknessMm}
                                  />
                                )}
                              </div>
                            )}
                            {item.addons && item.addons.length > 0 && (
                              <div className="lp-admin-item-addons">
                                {item.addons.map((a) => `+ ${a.label} (${money(a.price)})`).join(" · ")}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Attached Customer Files & Proof Uploads */}
                  <div className="lp-admin-detail-block">
                    <div className="lp-admin-block-head">
                      <h3>Attached Customer Files &amp; Proofs ({selectedOrder.files.length})</h3>
                      <span className="lp-admin-sub">Stored on disk in .orders/{selectedOrder.folder}</span>
                    </div>

                    <div
                      role="button"
                      tabIndex={0}
                      className={`lp-dropzone${isDraggingProof ? " is-dragover" : ""}`}
                      onClick={() => proofInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          proofInputRef.current?.click();
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingProof(true);
                      }}
                      onDragLeave={() => setIsDraggingProof(false)}
                      onDrop={handleProofDrop}
                    >
                      <input
                        ref={proofInputRef}
                        type="file"
                        multiple
                        accept="image/*,application/pdf"
                        className="lp-dropzone-input"
                        onChange={(e) => {
                          handleUploadFilesToOrder(selectedOrder.folder, e.target.files);
                          e.target.value = "";
                        }}
                      />
                      <span className="lp-dropzone-btn">
                        {uploadingFiles
                          ? "Uploading..."
                          : selectedOrder.files.length > 0
                          ? "Upload more"
                          : "Upload proof / file"}
                      </span>
                      <span className="lp-dropzone-copy">
                        {selectedOrder.files.length > 0 ? (
                          <>
                            <span className="lp-admin-badge is-sage" style={{ marginRight: 8 }}>
                              Uploaded ({selectedOrder.files.length})
                            </span>
                            Drag &amp; drop more proofs or photos into {selectedOrder.reference}
                          </>
                        ) : (
                          <>Drag &amp; drop proof mockups or customer photos into {selectedOrder.reference}</>
                        )}
                      </span>
                    </div>

                    {selectedOrder.files.length === 0 ? (
                      <p className="lp-admin-sub" style={{ marginTop: 12 }}>
                        No files on this order. Add a proof above, or ask the customer for a photo.
                      </p>
                    ) : (
                      <div className="lp-admin-files-grid" style={{ marginTop: 14 }}>
                        {selectedOrder.files.map((file) => (
                          <div key={file.name} className="lp-admin-file-card">
                            <button
                              type="button"
                              className="lp-admin-file-preview"
                              onClick={() => setLightboxFile(file)}
                              title={`Inspect ${file.name}`}
                            >
                              {file.isImage && !file.name.match(/\.hei[cf]$/i) ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img decoding="async" loading="lazy" src={file.url} alt={file.name} />
                              ) : (
                                <span className="lp-admin-file-pdf">
                                  {file.isPdf ? "PDF" : "FILE"}
                                </span>
                              )}
                              <span className="lp-admin-file-status">
                                {sentByCustomer(selectedOrder, file) ? "From customer" : "Workshop"}
                              </span>
                            </button>
                            <div className="lp-admin-file-body">
                              <strong title={file.name}>{file.name}</strong>
                              <small>
                                {formatBytes(file.sizeBytes)} &middot; {formatDate(file.modifiedAt)}
                              </small>
                              <div className="lp-admin-file-actions">
                                <button
                                  type="button"
                                  onClick={() => setLightboxFile(file)}
                                >
                                  View
                                </button>
                                <a href={file.downloadUrl} download={file.name}>
                                  Download
                                </a>
                                <button
                                  type="button"
                                  className="is-danger"
                                  onClick={() => handleDeleteFile(file)}
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Danger zone.

                      Everything above this line can be undone. Nothing below it
                      can. It sits last, apart, and asks for the reference to be
                      typed, because the one real risk in a screen used every
                      day is the hand arriving before the eye does. */}
                  <div className="lp-admin-danger-zone">
                    {!dangerOpen ? (
                      <button
                        type="button"
                        className="lp-admin-danger-toggle"
                        onClick={() => setDangerOpen(true)}
                      >
                        Delete this order…
                      </button>
                    ) : (
                      <>
                        <h3>Delete {selectedOrder.reference}</h3>
                        <p>
                          This removes the order, {selectedOrder.files.length} uploaded file
                          {selectedOrder.files.length === 1 ? "" : "s"}, the customer&apos;s photos
                          and every build on it. It cannot be undone, and the customer keeps no
                          copy. If you only want it out of the queue, cancel &amp; refund it
                          instead — that keeps the record.
                        </p>
                        <label className="lp-admin-danger-field">
                          <span>
                            Type <code>{selectedOrder.reference}</code> to confirm
                          </span>
                          <input
                            type="text"
                            value={deleteConfirm}
                            onChange={(e) => setDeleteConfirm(e.target.value)}
                            autoComplete="off"
                            spellCheck={false}
                            placeholder={selectedOrder.reference}
                          />
                        </label>
                        <div className="lp-admin-danger-actions">
                          <button
                            type="button"
                            className="lp-admin-danger-btn"
                            disabled={
                              deleteConfirm.trim().toUpperCase() !==
                              selectedOrder.reference.toUpperCase()
                            }
                            onClick={() => handleDeleteOrder(selectedOrder)}
                          >
                            Delete permanently
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() => {
                              setDangerOpen(false);
                              setDeleteConfirm("");
                            }}
                          >
                            Keep it
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 2: ALL FILES & PHOTOS VAULT
           ================================================================ */}
        {tab === "files" && (
          <div className="lp-admin-panel">
            <div className="lp-admin-filter-row" style={{ marginBottom: 18 }}>
              <input
                type="search"
                className="lp-admin-input"
                placeholder="Search filename, order #, customer, or pet name..."
                value={fileSearch}
                onChange={(e) => setFileSearch(e.target.value)}
              />
              <div className="lp-checkout-radio-row">
                {(["all", "images", "pdfs"] as const).map((ft) => (
                  <button
                    key={ft}
                    type="button"
                    className={`lp-choice-pill${fileTypeFilter === ft ? " is-active" : ""}`}
                    onClick={() => setFileTypeFilter(ft)}
                  >
                    {ft === "all" ? "All Files" : ft === "images" ? "Photos" : "PDFs"}
                  </button>
                ))}
              </div>
            </div>

            {filteredFiles.length === 0 ? (
              <div className="lp-admin-empty">
                <p>
                  {allFiles.length === 0
                    ? "No photos or proofs yet. They appear here as customers send them."
                    : "No files match this search."}
                </p>
              </div>
            ) : (
              <div className="lp-admin-files-grid is-vault">
                {filteredFiles.map((file) => (
                  <div key={`${file.folder}/${file.name}`} className="lp-admin-file-card">
                    <button
                      type="button"
                      className="lp-admin-file-preview"
                      onClick={() => setLightboxFile(file)}
                    >
                      {file.isImage && !file.name.match(/\.hei[cf]$/i) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img decoding="async" loading="lazy" src={file.url} alt={file.name} />
                      ) : (
                        <span className="lp-admin-file-pdf">{file.isPdf ? "PDF" : "FILE"}</span>
                      )}
                    </button>
                    <div className="lp-admin-file-body">
                      <strong title={file.name}>{file.name}</strong>
                      <small>
                        {file.orderReference} &middot; {file.customerName}
                        {file.petNames.length > 0 ? ` (${file.petNames.join(", ")})` : ""}
                      </small>
                      <small>
                        {formatBytes(file.sizeBytes)} &middot; {formatDate(file.modifiedAt)}
                      </small>
                      <div className="lp-admin-file-actions">
                        <button type="button" onClick={() => setLightboxFile(file)}>
                          View
                        </button>
                        <a href={file.downloadUrl} download={file.name}>
                          Download
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            const ord = orders.find((o) => o.folder === file.folder);
                            if (ord) {
                              selectOrder(ord);
                              setTab("orders");
                            }
                          }}
                        >
                          Open Order
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================
            TAB 2.5: TRANSACTIONAL EMAILS (4)
           ================================================================ */}
        {tab === "emails" && (
          <div className="lp-admin-panel">
            <h2>Transactional vs commercial</h2>
            <p className="lp-admin-sub" style={{ marginBottom: 14, maxWidth: "72ch" }}>
              CAN-SPAM goes by an email&rsquo;s primary purpose. Order and shipping mail is
              transactional and needs only truthful routing information &mdash; but drop one
              promotional paragraph into it and the whole message becomes commercial, which needs
              an opt-out link and your postal address. Penalties run to $53,088 per email. The
              practical rule: keep upsells out of order mail.
            </p>

            <table className="inv-table" style={{ marginBottom: 28 }}>
              <thead>
                <tr>
                  <th>Email</th>
                  <th>When it goes</th>
                  <th>Class</th>
                  <th>Built?</th>
                </tr>
              </thead>
              <tbody>
                {EMAIL_PLAN.map((e) => {
                  const c = classifyEmail(e.id);
                  return (
                    <tr key={e.id}>
                      <td>
                        {e.name}
                        {e.required === "ftc" && (
                          <span className="lp-est" title="Required by the FTC Mail Order Rule">
                            required
                          </span>
                        )}
                      </td>
                      <td className="lp-admin-sub">{e.when}</td>
                      <td>
                        <span className={`lp-morr-pill is-${c.kind === "commercial" ? "due_soon" : "on_track"}`}>
                          {c.kind}
                        </span>
                        {c.needsUnsubscribe && (
                          <span className="lp-admin-sub"> opt-out + address</span>
                        )}
                      </td>
                      <td className={e.built ? "inv-ok" : "inv-warn"}>
                        {e.built ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEmailId(e.id as EmailTemplateId);
                              document
                                .getElementById("lp-admin-email-previews")
                                ?.scrollIntoView({ behavior: "smooth", block: "start" });
                            }}
                            style={{
                              appearance: "none",
                              background: "none",
                              border: 0,
                              padding: 0,
                              color: "inherit",
                              font: "inherit",
                              cursor: "pointer",
                              textDecoration: "underline",
                              textUnderlineOffset: 3,
                            }}
                          >
                            Yes &middot; Preview
                          </button>
                        ) : (
                          "Not yet"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <h2 id="lp-admin-email-previews">Previews</h2>
            <EmailPreviewStudio
              emails={sampleEmails}
              settings={{ ...settings, cardPayments: false }}
              embedded
              selectedId={selectedEmailId}
              onSelectId={setSelectedEmailId}
            />
          </div>
        )}

        {/* ================================================================
            TAB 3: DEPOSIT, SHIPPING & STORE CONTROLS
           ================================================================ */}
        {tab === "settings" && (
          <div className="lp-admin-settings-grid">
            {/* Deposit Settings */}
            <div className="lp-admin-panel">
              <h2>Deposit &amp; Payment Rules</h2>
              <p className="lp-admin-sub" style={{ marginBottom: 16 }}>
                These apply to the shop, the bag and checkout as soon as they are saved.
              </p>

              <label className="lp-admin-toggle-row">
                <input
                  type="checkbox"
                  checked={settings.requireDeposit}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, requireDeposit: e.target.checked }))
                  }
                />
                <span>
                  <strong>Require deposit to lock in order</strong>
                  <small>Locks in workshop spot &amp; 24-hr proof before engraving</small>
                </span>
              </label>

              <div style={{ marginTop: 16 }}>
                <div className="lp-admin-slider-head">
                  <span>Deposit Percentage</span>
                  <strong className="accent-gold">{settings.depositPercent}%</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={settings.depositPercent}
                  disabled={!settings.requireDeposit}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, depositPercent: Number(e.target.value) }))
                  }
                  className="lp-admin-range"
                />
                <div className="lp-checkout-radio-row" style={{ marginTop: 10 }}>
                  {[25, 35, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      className={`lp-choice-pill${settings.depositPercent === pct ? " is-active" : ""}`}
                      onClick={() =>
                        setSettings((s) => ({ ...s, requireDeposit: true, depositPercent: pct }))
                      }
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="lp-admin-bench-setting">
                <div className="lp-admin-slider-head">
                  <span>Collar strap thickness</span>
                  <strong className="accent-gold">{settings.strapThicknessMm} mm</strong>
                </div>
                <NumberField
                  min={1}
                  max={12}
                  step={0.1}
                  value={settings.strapThicknessMm}
                  onValue={(n) =>
                    setSettings((s) => ({ ...s, strapThicknessMm: n ?? s.strapThicknessMm }))
                  }
                  className="lp-admin-num"
                />
                <small>
                  Measured across a folded strap, not the collar&rsquo;s width. It sets how wide
                  the collar slots are cut, and it is the one figure in that slot that cannot be
                  worked out from the order — so it is wrong on every piece until it is right.
                  Cut one on scrap and thread a real collar through before trusting it.
                </small>
              </div>

              <div className="lp-deposit-ledger" style={{ marginTop: 18 }}>
                <div className="lp-deposit-ledger-row">
                  <span>Live preview on an $85 Keepsake Case</span>
                  <strong>$85</strong>
                </div>
                <div className="lp-deposit-ledger-row is-highlight">
                  <span>Deposit due at checkout</span>
                  <strong>{money(previewDepositSample.amountDueToday)}</strong>
                </div>
                <div className="lp-deposit-ledger-row is-muted">
                  <span>Balance due after proof approval</span>
                  <strong>{money(previewDepositSample.balanceDue)}</strong>
                </div>
              </div>
            </div>

            {/* Shipping & Pickup Settings */}
            <div className="lp-admin-panel">
              <h2>Shipping &amp; Schaumburg Pickup</h2>
              <div className="lp-pdp-pers-grid" style={{ marginTop: 12 }}>
                <label className="lp-field">
                  <span>Free Shipping Threshold ($)</span>
                  <NumberField
                    min={0}
                    value={settings.freeShippingThreshold}
                    onValue={(n) => setSettings((s) => ({ ...s, freeShippingThreshold: n ?? 0 }))}
                  />
                </label>
                <label className="lp-field">
                  <span>USPS Priority Rate ($)</span>
                  <NumberField
                    min={0}
                    value={settings.standardShippingCost}
                    onValue={(n) => setSettings((s) => ({ ...s, standardShippingCost: n ?? 0 }))}
                  />
                </label>
              </div>
              <div className="lp-pdp-pers-grid" style={{ marginTop: 12 }}>
                <label className="lp-field">
                  <span>USPS Priority Express ($)</span>
                  <NumberField
                    min={0}
                    value={settings.expressShippingCost}
                    onValue={(n) => setSettings((s) => ({ ...s, expressShippingCost: n ?? 0 }))}
                  />
                </label>
                <label className="lp-field">
                  <span>Workshop Pickup Location</span>
                  <input
                    type="text"
                    value={settings.pickupLocation}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, pickupLocation: e.target.value }))
                    }
                  />
                </label>
              </div>

              <label className="lp-admin-toggle-row" style={{ marginTop: 16 }}>
                <input
                  type="checkbox"
                  checked={settings.localPickupEnabled}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, localPickupEnabled: e.target.checked }))
                  }
                />
                <span>
                  <strong>Enable Free Local Pickup</strong>
                  <small>Allow northwest-suburb customers to pick up at the workshop</small>
                </span>
              </label>
            </div>

            {/* Workshop Operations & Intake */}
            <div className="lp-admin-panel">
              <h2>Workshop Operations &amp; Intake</h2>
              <label className="lp-admin-toggle-row" style={{ marginTop: 8 }}>
                <input
                  type="checkbox"
                  checked={settings.acceptingOrders}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, acceptingOrders: e.target.checked }))
                  }
                />
                <span>
                  <strong>Accepting New Orders</strong>
                  <small>Turn off to temporarily pause checkout intake</small>
                </span>
              </label>

              {!settings.acceptingOrders && (
                <label className="lp-field" style={{ marginTop: 12 }}>
                  <span>Pause message shown at checkout</span>
                  <textarea
                    rows={2}
                    value={settings.pauseMessage}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, pauseMessage: e.target.value }))
                    }
                  />
                </label>
              )}

              <div className="lp-pdp-pers-grid" style={{ marginTop: 14 }}>
                <label className="lp-field">
                  <span>Proof Turnaround</span>
                  <input
                    type="text"
                    value={settings.proofTurnaround}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, proofTurnaround: e.target.value }))
                    }
                  />
                </label>
                <label className="lp-field">
                  <span>Production Turnaround</span>
                  <input
                    type="text"
                    value={settings.productionTurnaround}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, productionTurnaround: e.target.value }))
                    }
                  />
                </label>
              </div>

              <label className="lp-field" style={{ marginTop: 12 }}>
                <span>Workshop Reply Email</span>
                <input
                  type="email"
                  value={settings.workshopEmail}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, workshopEmail: e.target.value }))
                  }
                />
              </label>
            </div>

            {/* Announcement Banner & Save */}
            <div className="lp-admin-panel">
              <h2>Storefront Announcement &amp; Save</h2>
              <label className="lp-admin-toggle-row" style={{ marginTop: 8 }}>
                <input
                  type="checkbox"
                  checked={settings.announcementEnabled}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, announcementEnabled: e.target.checked }))
                  }
                />
                <span>
                  <strong>Enable Site Announcement Banner</strong>
                  <small>Show a top-of-site workshop notice (holiday cutoffs, etc.)</small>
                </span>
              </label>

              <label className="lp-field" style={{ marginTop: 12 }}>
                <span>Announcement Text</span>
                <input
                  type="text"
                  value={settings.announcementText}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, announcementText: e.target.value }))
                  }
                />
              </label>

              <div style={{ marginTop: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSaveSettings}
                  disabled={savingSettings || !settingsDirty}
                >
                  {savingSettings ? "Saving Settings..." : settingsDirty ? "Save Store Settings" : "All Saved"}
                </button>
              </div>
              {settings.updatedAt && (
                <p className="lp-admin-sub" style={{ marginTop: 10 }}>
                  {settingsDirty ? "You have changes that are not saved. " : ""}
                  Last saved {formatDate(settings.updatedAt)}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 4: CATALOG & PRICING
           ================================================================ */}
        {tab === "catalog" && (
          <div className="lp-admin-panel">
            <div className="lp-admin-filter-row" style={{ marginBottom: 16 }}>
              <input
                type="search"
                className="lp-admin-input"
                placeholder={`Search ${CATALOG_PRODUCTS.length} products by name, wood, or category...`}
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
              />
              <select
                className="lp-admin-select"
                value={catalogCat}
                onChange={(e) => setCatalogCat(e.target.value)}
                aria-label="Filter category"
              >
                <option value="all">All categories</option>
                {CATALOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c] ?? c}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handleSaveSettings}
                disabled={savingSettings || !settingsDirty}
              >
                {savingSettings ? "Saving..." : settingsDirty ? "Save Catalog Changes" : "All Saved"}
              </button>
            </div>

            <div className="lp-admin-catalog-list">
              {filteredCatalog.map((prod) => {
                const ov = settings.productOverrides[prod.slug] ?? { enabled: true };
                const effectivePrice = ov.priceOverride ?? prod.basePrice;
                const dep = calculateDeposit(
                  effectivePrice,
                  "deposit",
                  settings.requireDeposit ? settings.depositPercent / 100 : 0,
                );
                const bom = bomDetail(prod.slug, effectivePrice);
                const isOpen = openBom === prod.slug;
                return (
                  <div key={prod.slug} className="lp-admin-catalog-wrap">
                    <div
                      className={`lp-admin-catalog-row${ov.enabled === false ? " is-disabled" : ""}`}
                    >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img decoding="async" loading="lazy" src={prod.image} alt={prod.name} className="lp-admin-item-img" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="lp-admin-item-head">
                        <strong>{prod.name}</strong>
                        <span className="lp-admin-sub">
                          {prod.variants.length} variants &middot; {prod.addons.length} add-ons
                        </span>
                      </div>
                      <small className="lp-admin-sub">{prod.materials}</small>
                      {bom ? (
                        <button
                          type="button"
                          className="lp-bom-strip"
                          onClick={() => setOpenBom(isOpen ? null : prod.slug)}
                          aria-expanded={isOpen}
                        >
                          <span>
                            Materials <strong>{money(bom.cost)}</strong>
                          </span>
                          <span>
                            Margin{" "}
                            <strong className={bom.margin <= 0 ? "lp-bom-bad" : ""}>
                              {money(bom.margin)}
                            </strong>{" "}
                            ({Math.round(bom.marginPct)}%)
                          </span>
                          <span>
                            Can build{" "}
                            <strong
                              className={
                                bom.buildable === 0
                                  ? "lp-bom-bad"
                                  : bom.buildable < 3
                                    ? "lp-bom-warn"
                                    : ""
                              }
                            >
                              {bom.buildable}
                            </strong>
                          </span>
                          <span className="lp-bom-toggle">
                            {isOpen ? "Hide" : `${bom.lines.length} materials`}
                          </span>
                        </button>
                      ) : (
                        <span className="lp-bom-strip is-empty">
                          No bill of materials yet — add one in{" "}
                          <code>src/data/materials.ts</code> to see cost, margin and stock
                        </span>
                      )}
                    </div>
                    <label className="lp-admin-inline-field">
                      <span>Base $</span>
                      <NumberField
                        min={1}
                        step="0.01"
                        allowEmpty
                        value={ov.priceOverride}
                        placeholder={String(prod.basePrice)}
                        title={`Leave empty for the catalogue price, $${prod.basePrice}`}
                        onValue={(n) =>
                          updateProductOverride(prod.slug, {
                            priceOverride: n === prod.basePrice ? undefined : n,
                          })
                        }
                      />
                    </label>
                    <div className="lp-admin-dep-col">
                      <span>Deposit</span>
                      <strong className="accent-gold">{money(dep.depositAmount)}</strong>
                    </div>
                    <button
                      type="button"
                      className={`lp-choice-pill${ov.enabled !== false ? " is-active" : ""}`}
                      onClick={() =>
                        updateProductOverride(prod.slug, { enabled: ov.enabled === false })
                      }
                    >
                      {ov.enabled !== false ? "Active" : "Hidden"}
                    </button>
                    <PawLink href={`/shop/${prod.slug}`} className="btn btn-sm btn-ghost">
                      View
                    </PawLink>
                    </div>

                    {bom && isOpen && (
                      <div className="lp-bom-panel">
                        <table className="lp-bom-table">
                          <thead>
                            <tr>
                              <th>Material</th>
                              <th>Per piece</th>
                              <th>Unit cost</th>
                              <th>Cost here</th>
                              <th>In stock</th>
                              <th>Enough for</th>
                              <th>Supplier</th>
                            </tr>
                          </thead>
                          <tbody>
                            {bom.lines.map((l) => (
                              <tr key={l.m.id} className={l.low ? "is-low" : undefined}>
                                <td>
                                  <div className="lp-bom-mat-cell">
                                    {l.m.image && (
                                      <button
                                        type="button"
                                        className="lp-bom-thumb-btn"
                                        title={`Preview ${l.m.name}`}
                                        onClick={() =>
                                          setLightboxFile({
                                            folder: "materials",
                                            orderReference: "Material",
                                            customerName: l.m.supplier,
                                            petNames: [],
                                            name: l.m.name,
                                            sizeBytes: 0,
                                            mimeType: "image/jpeg",
                                            isImage: true,
                                            isPdf: false,
                                            modifiedAt: "",
                                            url: l.m.image!,
                                            downloadUrl: l.m.image!,
                                          })
                                        }
                                      >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img decoding="async" loading="lazy" src={l.m.image} alt={l.m.name} className="lp-bom-thumb" />
                                      </button>
                                    )}
                                    <span>{l.m.name}</span>
                                  </div>
                                </td>
                                <td>
                                  {l.qty} {l.m.unit}
                                </td>
                                <td>
                                  {money(l.unit)}
                                  {l.m.estimated && <span className="lp-est" title="Estimated price — not a checked supplier quote">est</span>}
                                </td>
                                <td>
                                  <strong>{money(l.line)}</strong>
                                </td>
                                <td className={l.low ? "lp-bom-bad" : undefined}>
                                  {l.onHand} {l.low ? `(reorder at ${l.rop})` : ""}
                                </td>
                                <td
                                  className={
                                    bom.limiter && l.m.id === bom.limiter.id ? "lp-bom-warn" : undefined
                                  }
                                >
                                  {l.canMake}
                                  {bom.limiter && l.m.id === bom.limiter.id ? " ← limit" : ""}
                                </td>
                                <td>
                                  {l.m.supplierUrl ? (
                                    <a href={l.m.supplierUrl} target="_blank" rel="noreferrer">
                                      {l.m.supplier}
                                    </a>
                                  ) : (
                                    l.m.supplier
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr>
                              <td colSpan={3}>
                                Material cost per piece &middot; {bom.buildMinutes} min hands-on
                              </td>
                              <td>
                                <strong>{money(bom.cost)}</strong>
                              </td>
                              <td colSpan={3}>
                                Sells at {money(effectivePrice)} &rarr; margin{" "}
                                <strong className={bom.margin <= 0 ? "lp-bom-bad" : ""}>
                                  {money(bom.margin)}
                                </strong>{" "}
                                &middot;{" "}
                                {money(bom.margin / (bom.buildMinutes / 60))}/hour
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                        <p className="lp-admin-sub lp-bom-foot">
                          Stock counts come from the{" "}
                          <PawLink href="/admin/inventory">Inventory page</PawLink>. Prices are
                          supplier figures from December 2026 &mdash; re-check before ordering.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================
            TAB: SALES TAX
           ================================================================ */}
        {tab === "tax" && (
          <div className="lp-admin-panel">
            <h2>Sales Tax</h2>
            <p className="lp-admin-sub" style={{ marginBottom: 18, maxWidth: "72ch" }}>
              You sell from Schaumburg and ship from Schaumburg, so Illinois uses{" "}
              <strong style={{ color: "var(--on-bg)" }}>origin sourcing</strong>: you charge your
              own location&rsquo;s rate, not the buyer&rsquo;s. These are the figures that go on
              Form ST-1.
            </p>

            {(() => {
              const r = rateOn(new Date().toISOString());
              const months = summarizeByMonth(orders);
              const states = summarizeByState(orders);
              return (
                <>
                  <div className="inv-bar" style={{ marginTop: 0 }}>
                    <div className="inv-stat">
                      <span>Rate today</span>
                      <strong>{r.combined.toFixed(2)}%</strong>
                    </div>
                    <div className="inv-stat">
                      <span>State</span>
                      <strong>{r.state.toFixed(2)}%</strong>
                    </div>
                    <div className="inv-stat">
                      <span>Cook County</span>
                      <strong>{r.county.toFixed(2)}%</strong>
                    </div>
                    <div className="inv-stat">
                      <span>Schaumburg</span>
                      <strong>{r.municipal.toFixed(2)}%</strong>
                    </div>
                    <div className="inv-stat">
                      <span>NITA transit</span>
                      <strong>{r.transit.toFixed(2)}%</strong>
                    </div>
                  </div>
                  <p className="lp-admin-sub" style={{ marginTop: 10 }}>
                    In effect since {r.from} &middot; {r.note} Verify your exact address in the
                    MyTax Illinois Tax Rate Finder &mdash; the Village website still lists the old
                    10%.
                  </p>

                  <h3 style={{ marginTop: 30 }}>By filing period</h3>
                  <p className="lp-admin-sub" style={{ marginBottom: 12, maxWidth: "70ch" }}>
                    Tax follows the money, so the right-hand columns show what was actually
                    received and the tax on it. Orders still awaiting a deposit contribute
                    nothing yet.
                  </p>
                  {months.length === 0 ? (
                    <p className="lp-admin-sub">No orders to report yet.</p>
                  ) : (
                    <table className="inv-table">
                      <thead>
                        <tr>
                          <th>Period</th>
                          <th>Orders</th>
                          <th>Gross</th>
                          <th>Nontaxable shipping</th>
                          <th>Out of state</th>
                          <th>Taxable</th>
                          <th>Tax if all collected</th>
                          <th>Received</th>
                          <th>Tax on receipts</th>
                        </tr>
                      </thead>
                      <tbody>
                        {months.map((m) => (
                          <tr key={m.label}>
                            <td>{m.label}</td>
                            <td>{m.orders}</td>
                            <td>{money(m.grossReceipts)}</td>
                            <td>{money(m.nontaxableShipping)}</td>
                            <td>{money(m.outOfStateSales)}</td>
                            <td>{money(m.taxableReceipts)}</td>
                            <td>{money(m.taxDue)}</td>
                            <td>{money(m.receivedThisPeriod)}</td>
                            <td>
                              <strong>{money(m.taxOnReceipts)}</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  <h3 style={{ marginTop: 30 }}>By destination</h3>
                  <p className="lp-admin-sub" style={{ marginBottom: 12, maxWidth: "70ch" }}>
                    Deliveries outside Illinois are not subject to Illinois ROT. You will not owe
                    tax in another state until you pass its economic-nexus threshold, typically
                    $100,000 of sales into that state &mdash; but keep the totals to evidence the
                    exemption and to notice if you grow into one.
                  </p>
                  {states.length === 0 ? (
                    <p className="lp-admin-sub">No orders yet.</p>
                  ) : (
                    <table className="inv-table">
                      <thead>
                        <tr>
                          <th>Destination</th>
                          <th>Orders</th>
                          <th>Sales</th>
                          <th>Illinois ROT?</th>
                        </tr>
                      </thead>
                      <tbody>
                        {states.map((st) => (
                          <tr key={st.state}>
                            <td>{st.state}</td>
                            <td>{st.orders}</td>
                            <td>{money(st.sales)}</td>
                            <td className={st.state.startsWith("IL") ? "" : "inv-ok"}>
                              {st.state.startsWith("IL") ? "Yes" : "No — out of state"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  <h3 style={{ marginTop: 30 }}>Per order</h3>
                  {orders.length === 0 ? (
                    <p className="lp-admin-sub">No orders yet.</p>
                  ) : (
                    <table className="inv-table">
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Fulfilment</th>
                          <th>Goods</th>
                          <th>Shipping</th>
                          <th>Rate</th>
                          <th>Tax on deposit</th>
                          <th>Tax on balance</th>
                          <th>Total tax</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((o) => {
                          const t = taxForOrder(o);
                          return (
                            <tr key={o.folder}>
                              <td>{o.reference}</td>
                              <td>{o.fulfillment === "pickup" ? "Pickup" : `Ship ${t.destinationState}`}</td>
                              <td>{money(t.taxableBase)}</td>
                              <td>
                                {money(t.shippingCost)}
                                {t.shippingCost > 0 && !t.shippingTaxable && (
                                  <span className="lp-est" title={t.shippingReason}>
                                    exempt
                                  </span>
                                )}
                              </td>
                              <td>{t.taxable ? `${t.rate.toFixed(2)}%` : "—"}</td>
                              <td>{money(t.taxDueOnDeposit)}</td>
                              <td>{money(t.taxDueOnBalance)}</td>
                              <td>
                                <strong>{money(t.totalTax)}</strong>
                                {!t.taxable && (
                                  <span className="lp-admin-sub"> {t.exemptReason}</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}

                  <div className="lp-tax-note">
                    <strong>Two things to settle with a CPA.</strong>
                    <p>
                      <strong>Deposits.</strong> 86 Ill. Adm. Code 130.430 includes a payment in
                      the measure of tax when it is received, provided the buyer has made a
                      binding commitment and the goods are &ldquo;identified to the
                      contract&rdquo;. Whether a piece you have not made yet is identified is the
                      open question. This dashboard assumes tax is due on the deposit, because
                      over-collecting means refunding a customer and under-collecting means
                      penalties plus eating the tax. A Private Letter Ruling from IDOR would be
                      binding on them.
                    </p>
                    <p>
                      <strong>Shipping.</strong> Treated as nontaxable here on the basis that it
                      is separately stated, Schaumburg pickup is a real alternative, and you
                      charge no more than actual cost (86 Ill. Adm. Code 130.415). If you ever
                      mark shipping up, that breaks and it becomes taxable.
                    </p>
                    <p>
                      Keep records for <strong>3.5 years after filing</strong> &mdash; the penalty
                      is $1,000 for a first failure and $3,000 for each one after.
                    </p>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* ================================================================
            TAB: ACTIVITY LOG
           ================================================================ */}
        {tab === "activity" && (
          <div className="lp-admin-panel">
            <h2>Activity Log</h2>
            <p className="lp-admin-sub" style={{ marginBottom: 14, maxWidth: "70ch" }}>
              Written by the server and append-only &mdash; nothing here can be edited from this
              screen. This is what proves when a proof was approved, when an order shipped and
              who signed in, if a customer disputes a charge months from now.
            </p>
            <div className="lp-admin-filter-row" style={{ marginBottom: 16 }}>
              <input
                type="search"
                className="lp-admin-input"
                placeholder="Filter by order #, file name or action..."
                value={auditQuery}
                onChange={(e) => setAuditQuery(e.target.value)}
              />
              <span className="lp-admin-sub">
                {auditLoading ? "Loading…" : `${auditEntries.length} entries`}
              </span>
            </div>

            {auditEntries.length === 0 && !auditLoading ? (
              <p className="lp-admin-sub">
                Nothing logged yet. Change an order status or sign out and back in, and entries
                will appear here.
              </p>
            ) : (
              <table className="inv-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Action</th>
                    <th>Target</th>
                    <th>Change</th>
                    <th>From</th>
                  </tr>
                </thead>
                <tbody>
                  {auditEntries.map((e, i) => (
                    <tr key={`${e.at}-${i}`}>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {new Date(e.at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </td>
                      <td>
                        <code className="lp-audit-action">{e.action}</code>
                      </td>
                      <td>{e.target ?? "—"}</td>
                      <td>
                        {e.from || e.to
                          ? `${e.from ?? "?"} → ${e.to ?? "?"}`
                          : (e.detail ?? "—")}
                      </td>
                      <td className="lp-admin-sub">{e.ip || "local"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ================================================================
            TAB 5: SITE TOOLS & QUICK LAUNCH
           ================================================================ */}
        {tab === "growth" && <GrowthPlaybook />}

        {tab === "wrapping-paper" && (
          <div className="lp-admin-panel">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <h2 style={{ margin: 0 }}>Print-Ready Wrapping Paper (16 Designs)</h2>
                <p className="lp-admin-sub" style={{ marginTop: 6 }}>
                  Matched to Lasting Paws&rsquo; memorial packaging palette — filter by animal
                  (Dogs, Cats, Horses/Birds/Small Pets, or Universal), choose your print sheet size,
                  and export press-ready tiled PNGs or print direct sheets.
                </p>
              </div>
              <PawLink href="/admin/wrapping-paper" className="btn btn-sm btn-ghost">
                Open Full-Page Studio
              </PawLink>
            </div>
            <AdminWrappingPaperClient />
          </div>
        )}

        {tab === "tools" && (
          <div className="lp-admin-settings-grid">
            <div className="lp-admin-panel">
              <h2>Account &amp; Session Controls</h2>
              <div className="lp-admin-action-bar" style={{ marginTop: 0, marginBottom: 16 }}>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={async () => {
                    await fetch("/api/admin/logout", { method: "POST" });
                    window.location.href = "/admin/login";
                  }}
                >
                  Sign out of admin
                </button>
                <PawLink href="/admin/inventory" className="btn btn-sm btn-ghost">
                  Inventory &amp; reorder alerts
                </PawLink>
                <PawLink href="/admin/laser" className="btn btn-sm btn-ghost">
                  Laser Bench (Ray5)
                </PawLink>
                <PawLink href="/admin/wrapping-paper" className="btn btn-sm btn-ghost">
                  Wrapping Paper (16)
                </PawLink>
              </div>
              {DEVELOPMENT && (
                <>
                  <p className="lp-admin-sub" style={{ marginBottom: 14 }}>
                    Current session:{" "}
                    <strong style={{ color: "var(--on-bg)" }}>
                      {session?.customer
                        ? `${session.customer.name || "Customer"} (${session.customer.email})`
                        : "Signed out"}
                    </strong>
                  </p>
                  <div className="lp-admin-action-bar" style={{ marginTop: 0 }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        signIn();
                        flashToast("God Mode enabled — signed into sample profile");
                      }}
                    >
                      Enable God Mode Profile
                    </button>
                    <PawLink href="/account" className="btn btn-sm btn-ghost">
                      Open /account
                    </PawLink>
                    {session && (
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => {
                          signOut();
                          flashToast("Signed out");
                        }}
                      >
                        Sign Out
                      </button>
                    )}
                  </div>
                </>
              )}

              <h3 style={{ marginTop: 24, marginBottom: 8 }}>Shopping Bag Utilities</h3>
              <p className="lp-admin-sub" style={{ marginBottom: 12 }}>
                Current bag items: <strong>{itemCount}</strong>
              </p>
              <div className="lp-admin-action-bar" style={{ marginTop: 0 }}>
                <PawLink href="/checkout" className="btn btn-sm btn-ghost">
                  Open Checkout
                </PawLink>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => {
                    clearCart();
                    flashToast("Cleared shopping bag");
                  }}
                >
                  Empty The Bag In This Browser
                </button>
              </div>
            </div>

            <div className="lp-admin-panel">
              <h2>Data, Retention &amp; Backups</h2>
              <p className="lp-admin-sub" style={{ marginBottom: 14, maxWidth: "70ch" }}>
                Financial records are kept and personal files are purged, deliberately on
                separate clocks &mdash; so honouring a deletion request never destroys tax
                evidence.
              </p>

              <div className="lp-admin-action-bar" style={{ marginTop: 0, marginBottom: 18 }}>
                <a className="btn btn-sm btn-primary" href="/api/admin/export?kind=orders">
                  Export orders CSV
                </a>
                <a className="btn btn-sm btn-ghost" href="/api/admin/export?kind=customers">
                  Export customers CSV
                </a>
                <a className="btn btn-sm btn-ghost" href="/api/admin/export?kind=tax">
                  Export sales-tax report
                </a>
                <a className="btn btn-sm btn-ghost" href="/api/admin/backup">
                  Download full backup
                </a>
              </div>

              {photosDue.length > 0 && (
                <div className="lp-admin-callout is-urgent" id="lp-admin-photos-due">
                  <h3>
                    Photos to delete ({photosDue.length} order{photosDue.length === 1 ? "" : "s"})
                  </h3>
                  <p>
                    The privacy policy promises that customers&rsquo; photos are deleted{" "}
                    {FILE_RETENTION_DAYS} days after an order is finished. Check first that no remake
                    is pending, because a lost piece has to be made again from these files. The
                    order and its payment record are kept.
                  </p>
                  <ul>
                    {photosDue.map(({ order, state }) => (
                      <li key={order.folder}>
                        <span>
                          <strong>{order.reference}</strong> {order.customerName} &mdash;{" "}
                          {state.fileCount} file{state.fileCount === 1 ? "" : "s"},{" "}
                          {Math.abs(state.daysUntilPurge ?? 0)} day
                          {Math.abs(state.daysUntilPurge ?? 0) === 1 ? "" : "s"} late
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          disabled={purging !== null}
                          onClick={() => handlePurge(order)}
                        >
                          {purging === order.folder ? "Deleting…" : "Delete Files"}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {sysError && <p className="inv-error">{sysError}</p>}
              {sys && (
                <>
                  <div className="inv-bar" style={{ marginTop: 0 }}>
                    <div className="inv-stat">
                      <span>Next.js</span>
                      <strong>{sys.versions.next}</strong>
                    </div>
                    <div className="inv-stat">
                      <span>React</span>
                      <strong>{sys.versions.react}</strong>
                    </div>
                    <div className="inv-stat">
                      <span>Customer files</span>
                      <strong>{sys.storage.orderFiles}</strong>
                    </div>
                    <div className="inv-stat">
                      <span>Storage used</span>
                      <strong>{(sys.storage.orderBytes / 1048576).toFixed(1)} MB</strong>
                    </div>
                    <div className="inv-stat">
                      <span>Orders with photos to delete</span>
                      <strong className={photosDue.length ? "inv-warn" : "inv-ok"}>
                        {photosDue.length}
                      </strong>
                    </div>
                  </div>

                  <p className="lp-admin-sub" style={{ marginTop: 10 }}>
                    Dependencies last updated{" "}
                    {sys.dependenciesUpdatedAt
                      ? new Date(sys.dependenciesUpdatedAt).toLocaleDateString("en-US")
                      : "unknown"}
                    . Terms version <code>{sys.termsVersion}</code>. Keeping Next.js and React
                    current is the single highest-value security habit here &mdash; both had
                    actively exploited holes in 2025.
                  </p>

                  <h3 style={{ marginTop: 24, marginBottom: 8 }}>What is not automated yet</h3>
                  <p className="lp-admin-sub" style={{ maxWidth: "70ch" }}>
                    Backups need somewhere to go, so they cannot be set up from in here. Put a
                    nightly copy of <code>.orders/</code>, <code>.admin/</code> and{" "}
                    <code>.inventory/</code> somewhere that is <strong>not</strong> this server
                    and not the same cloud account &mdash; an attacker who gets in can delete
                    backups stored alongside production. Then restore one into a scratch folder
                    every few months, because a backup nobody has restored is a guess. A paw
                    print may be the only copy that exists anywhere.
                  </p>
                </>
              )}

              <h2 style={{ marginTop: 32 }}>Brand, Email &amp; Workshop Studios</h2>
              <div className="lp-admin-links-grid">
                {[
                  { href: "/depth-lab", title: "Depth & Shadow Lab", desc: "8 lighting, bevel, debossed paw & depth presets" },
                  { href: "/paw-transition", title: "Paw Swipe Studio", desc: "Tune page swipe timing, arc & shadow" },
                  { href: "/clinics", title: "Clinic Referral Cards", desc: "26 printable clay-paw clinic cards & vet pitch" },
                  { href: "/playbook", title: "Clinic Playbook", desc: "Outreach scripts & Schaumburg clinic workflow" },
                  { href: "/ideas", title: "Laser Concepts", desc: "10W diode laser product lookbook & specs" },
                  { href: "/style-guide", title: "Design Style Guide", desc: "Colors, typography, buttons & cards" },
                  { href: "/shop", title: "Live Storefront", desc: `Browse all ${CATALOG_PRODUCTS.length} keepsakes as a customer` },
                ].map((link) => (
                  <PawLink key={link.href} href={link.href} className="lp-admin-quick-card">
                    <strong>{link.title}</strong>
                    <span>{link.desc}</span>
                  </PawLink>
                ))}
              </div>
            </div>
          </div>
        )}
        {tab === "packaging" && <AdminPackagingTab />}
      </div>

      {/* Full-Size File / Image Lightbox Modal */}
      {lightboxFile && (
        <div
          ref={lightboxRef}
          className="lp-admin-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${lightboxFile.name}`}
          onClick={() => setLightboxFile(null)}
        >
          <div className="lp-admin-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="lp-admin-lightbox-head">
              <div>
                <strong>{lightboxFile.name}</strong>
                <span>
                  {lightboxFile.orderReference} &middot; {lightboxFile.customerName} &middot;{" "}
                  {formatBytes(lightboxFile.sizeBytes)}
                </span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <a
                  href={lightboxFile.downloadUrl}
                  download={lightboxFile.name}
                  className="btn btn-sm btn-primary"
                >
                  Download
                </a>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => setLightboxFile(null)}
                >
                  Close
                </button>
              </div>
            </div>
            <div className="lp-admin-lightbox-body">
              {lightboxFile.isImage && !lightboxFile.name.match(/\.hei[cf]$/i) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img decoding="async" loading="lazy" src={lightboxFile.url} alt={lightboxFile.name} />
              ) : lightboxFile.isPdf ? (
                <iframe src={lightboxFile.url} title={lightboxFile.name} />
              ) : (
                <div className="lp-admin-empty">
                  <p>Preview not available for this file format.</p>
                  <a
                    href={lightboxFile.downloadUrl}
                    download={lightboxFile.name}
                    className="btn btn-primary"
                  >
                    Download {lightboxFile.name}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
