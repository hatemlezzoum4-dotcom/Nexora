/**
 * Shipment lifecycle shared by the web dashboard, the database enum
 * (`public.order_status`) and the future customer mobile app.
 * Keep this file framework-free so it can move to a shared package.
 */
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "picked_up",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "failed_attempt",
  "returned",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const TERMINAL_STATUSES: readonly OrderStatus[] = ["delivered", "returned", "cancelled"];

/** Allowed manual transitions from a given status (mirrors the DB trigger). */
export const STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["picked_up", "cancelled"],
  picked_up: ["in_transit", "returned"],
  in_transit: ["out_for_delivery", "returned"],
  out_for_delivery: ["delivered", "failed_attempt"],
  failed_attempt: ["out_for_delivery", "returned"],
  delivered: [],
  returned: [],
  cancelled: [],
};

export type StatusTone = "neutral" | "blue" | "indigo" | "orange" | "green" | "red" | "gray";

export const STATUS_TONE: Record<OrderStatus, StatusTone> = {
  pending: "neutral",
  confirmed: "blue",
  picked_up: "indigo",
  in_transit: "indigo",
  out_for_delivery: "orange",
  delivered: "green",
  failed_attempt: "red",
  returned: "gray",
  cancelled: "gray",
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return STATUS_TRANSITIONS[from].includes(to);
}
