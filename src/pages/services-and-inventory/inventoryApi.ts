import { TABLE_PAGE_SIZE } from "../../components/tablePagination";
import { useRef } from "react";
import { moduleRequests } from "../../moduleApi";
import type { ApiRecord, EmptyInput, NumericInput, Page, Query } from "../../apiClient";

interface ProductInput { name: string; unit: string; minimum_stock_level: NumericInput; sale_price: NumericInput; opening_stock?: NumericInput; opening_purchase_cost?: NumericInput }
interface ServiceInput { name: string; category: string; base_price: NumericInput }
interface ServiceCategory { id: number; name: string; service_count: number }
interface ServiceFormOptions {
  service: (Omit<ServiceInput, "category"> & { id: number; category: string | null }) | null;
  categories: string[];
  inventory_options: ApiRecord[];
  currency: string;
  today: string;
}
interface Product extends ProductInput { id: number; on_hand_quantity?: NumericInput; weighted_avg_unit_cost?: NumericInput }
interface StockMovement {
  id: number; product_id: number; product_name: string; sku?: string;
  kind: "receipt" | "correction" | "add_quantity" | "checkout";
  created_at: string; quantity: NumericInput; on_hand_quantity: NumericInput; grn_reference?: string; actor?: string; reason?: string;
}

interface Reads {
  "/products": Page<Product>;
  [path: `/products/${number}`]: Product;
  [path: `/products/${number}/stock-history`]: Page<StockMovement>;
  "/stock-history": Page<StockMovement>;
  "/stock-corrections": Page<StockMovement>;
  "/inventory/overview": { metrics: ApiRecord; alert_page: Page<Product> };
  "/services": Page<ApiRecord>;
  "/services/create": ServiceFormOptions;
  "/services/categories": ServiceCategory[];
  [path: `/services/${number}`]: ServiceFormOptions;
}

interface Writes {
  "/services": ServiceInput;
  "/services/categories": { name: string };
  [path: `/services/categories/${number}`]: { name: string } | null;
  [path: `/services/${number}`]: ServiceInput;
  [path: `/services/${number}/activate`]: EmptyInput;
  [path: `/services/${number}/deactivate`]: EmptyInput;
  "/products": ProductInput;
  [path: `/products/${number}`]: ProductInput;
  [path: `/products/${number}/receive`]: { quantity: NumericInput; minimum_stock_level?: NumericInput; purchase_cost: NumericInput; receipt_date: string };
  [path: `/products/${number}/adjust`]: { direction: "increase" | "decrease"; quantity: NumericInput; reason: string };
  [path: `/products/${number}/add-quantity`]: { quantity: NumericInput };
}

export const { useData: useInventoryData, useSave: useInventorySave } = moduleRequests<Reads, Writes>();

type StockWrite = `/products/${number}/${"receive" | "adjust" | "add-quantity"}`;

export function productRow<Row extends Product>(row: Row) {
  return {
    ...row, quantity: Number(row.on_hand_quantity ?? 0),
    minStock: Number(row.minimum_stock_level), purchaseCost: row.weighted_avg_unit_cost,
    salePrice: row.sale_price,
  };
}

export function movementRow(row: StockMovement) {
  return {
    id: row.id, productId: row.product_id, productName: row.product_name, sku: row.sku,
    type: { receipt: "Receipt", correction: "Correction", add_quantity: "Add quantity", checkout: "Sale" }[row.kind],
    date: row.created_at, change: Number(row.quantity), balance: Number(row.on_hand_quantity),
    reference: row.grn_reference || `#${row.id}`, recordedBy: row.actor, reason: row.reason,
  };
}

export function useInventoryPage<Path extends keyof Reads & string>(path: Path, search: string, page: number, filters: Query = {}) {
  const result = useInventoryData(path, { search: search.trim(), page, per_page: TABLE_PAGE_SIZE, ...filters });
  return result;
}

export function useStockSave() {
  const request = useRef<{ fingerprint: string; key: string } | null>(null);
  const { save, pending } = useInventorySave();
  function saveStock<Path extends StockWrite>(path: Path, fields: Writes[Path], message: string, onSuccess?: (data: unknown) => void) {
    if (pending) return;
    const fingerprint = JSON.stringify([path, fields]);
    if (request.current?.fingerprint !== fingerprint) {
      request.current = { fingerprint, key: crypto.randomUUID() };
    }
    const key = request.current.key;
    return save("post", path, fields, message, (data) => {
      request.current = null;
      onSuccess?.(data);
    }, { "Idempotency-Key": key });
  }
  return { saveStock, pending };
}

export function formatPrice(value: NumericInput | null | undefined, currency = "PKR") {
  if (value == null) return "—";
  return new Intl.NumberFormat("en-PK", { style: "currency", currency, currencyDisplay: "code" }).format(Number(value));
}

