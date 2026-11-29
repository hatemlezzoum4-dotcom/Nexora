/**
 * DEMO DATA — fictional records used only to preview the dashboard UI
 * before the Supabase data layer is connected. Every dashboard page shows
 * a banner stating that this data is not real. Remove this module once
 * pages read from the database.
 */
import type { OrderStatus } from "@/lib/domain/order-status";
import type { AgentStatus, MemberRole, VehicleType } from "@/lib/domain/types";

export interface DemoAgent {
  id: string;
  full_name: string;
  phone: string;
  vehicle_type: VehicleType;
  wilaya_codes: number[];
  status: AgentStatus;
  active_parcels: number;
  delivered_30d: number;
  failed_30d: number;
}

export interface DemoOrder {
  id: string;
  tracking_number: string;
  recipient_name: string;
  recipient_phone: string;
  destination_wilaya_code: number;
  destination_commune: string;
  address: string;
  cod_amount: number;
  delivery_fee: number;
  weight_kg: number;
  status: OrderStatus;
  agent_id: string | null;
  created_at: string;
  history: { status: OrderStatus; at: string; note?: string }[];
}

export interface DemoCustomer {
  id: string;
  full_name: string;
  phone: string;
  wilaya_code: number;
  orders: number;
  last_order_at: string;
}

export interface DemoEmployee {
  id: string;
  full_name: string;
  email: string;
  role: MemberRole;
  status: "active" | "invited" | "suspended";
  joined_at: string;
}

export const demoAgents: DemoAgent[] = [
  { id: "ag-01", full_name: "Yacine Meziane", phone: "0555 21 43 87", vehicle_type: "motorcycle", wilaya_codes: [16], status: "active", active_parcels: 14, delivered_30d: 412, failed_30d: 9 },
  { id: "ag-02", full_name: "Sofiane Kaci", phone: "0661 08 52 19", vehicle_type: "van", wilaya_codes: [16, 9, 35], status: "active", active_parcels: 22, delivered_30d: 389, failed_30d: 14 },
  { id: "ag-03", full_name: "Rachid Bouzid", phone: "0770 44 12 63", vehicle_type: "car", wilaya_codes: [31], status: "active", active_parcels: 11, delivered_30d: 301, failed_30d: 12 },
  { id: "ag-04", full_name: "Nadir Hamidi", phone: "0550 93 27 40", vehicle_type: "motorcycle", wilaya_codes: [25], status: "active", active_parcels: 9, delivered_30d: 276, failed_30d: 6 },
  { id: "ag-05", full_name: "Amine Ferhat", phone: "0697 15 66 02", vehicle_type: "truck", wilaya_codes: [19, 34], status: "on_leave", active_parcels: 0, delivered_30d: 158, failed_30d: 7 },
  { id: "ag-06", full_name: "Walid Cherif", phone: "0542 70 31 88", vehicle_type: "motorcycle", wilaya_codes: [23, 36], status: "active", active_parcels: 7, delivered_30d: 233, failed_30d: 15 },
  { id: "ag-07", full_name: "Karim Saadi", phone: "0779 62 05 14", vehicle_type: "car", wilaya_codes: [6, 15], status: "inactive", active_parcels: 0, delivered_30d: 41, failed_30d: 3 },
];

type Seed = [string, string, string, number, string, number, number, OrderStatus, string | null, string];

// tracking, name, phone, wilaya, commune, cod, fee, status, agent, created_at
const seeds: Seed[] = [
  ["NX7KQ2M9XD4P", "Amina Haddad", "0555 12 34 56", 16, "Bab Ezzouar", 6500, 400, "out_for_delivery", "ag-01", "2026-11-29T08:12:00Z"],
  ["NX3HT8V2RZ6C", "Mohamed Belkacem", "0661 98 76 54", 31, "Bir El Djir", 12800, 600, "in_transit", "ag-03", "2026-11-29T07:45:00Z"],
  ["NX9WE4N7LB2K", "Sara Boudiaf", "0770 22 11 08", 25, "El Khroub", 3200, 600, "confirmed", "ag-04", "2026-11-29T07:30:00Z"],
  ["NX5PJ6C3TF8M", "Lyes Mansouri", "0540 33 90 12", 9, "Boufarik", 0, 450, "pending", null, "2026-11-29T07:02:00Z"],
  ["NX2DX9K4QH7W", "Nesrine Amrani", "0699 45 23 71", 16, "Hydra", 18900, 400, "delivered", "ag-01", "2026-11-28T15:20:00Z"],
  ["NX8MR3F6VA5J", "Hichem Larbi", "0552 61 84 30", 23, "El Bouni", 4700, 700, "failed_attempt", "ag-06", "2026-11-28T14:10:00Z"],
  ["NX4LB7S2YC9E", "Imane Zerrouki", "0663 17 52 94", 35, "Boumerdès", 7600, 500, "picked_up", "ag-02", "2026-11-28T13:05:00Z"],
  ["NX6CZ5T8PN3R", "Djamel Rahmani", "0771 80 46 25", 19, "El Eulma", 2500, 650, "returned", "ag-05", "2026-11-27T11:42:00Z"],
  ["NX7VH2W9KE4T", "Fatima Zohra Ait", "0558 72 19 63", 16, "Kouba", 9900, 400, "delivered", "ag-02", "2026-11-27T10:15:00Z"],
  ["NX3QN8D5XM2G", "Riad Benmoussa", "0667 04 38 59", 31, "Es Senia", 15400, 600, "delivered", "ag-03", "2026-11-27T09:33:00Z"],
  ["NX9KF4A7RB6Y", "Meriem Ouali", "0775 91 27 46", 25, "Ali Mendjeli", 5300, 600, "out_for_delivery", "ag-04", "2026-11-28T16:48:00Z"],
  ["NX2TG6J3WP8D", "Bilal Guerfi", "0549 26 73 18", 16, "Draria", 0, 400, "cancelled", null, "2026-11-26T18:20:00Z"],
  ["NX5YM9E2HC4V", "Khadidja Slimani", "0696 58 41 07", 9, "Ouled Yaïch", 8200, 450, "in_transit", "ag-02", "2026-11-28T12:10:00Z"],
  ["NX8BW3L7ZQ5N", "Abdelkader Taleb", "0553 39 62 84", 23, "Annaba", 11000, 700, "delivered", "ag-06", "2026-11-26T08:55:00Z"],
  ["NX4RD6P2KT9F", "Yasmine Belhadj", "0665 83 05 92", 16, "Chéraga", 4300, 400, "confirmed", "ag-01", "2026-11-29T06:40:00Z"],
  ["NX6JC8X5MV3A", "Omar Benaissa", "0772 47 18 36", 34, "Ras El Oued", 6100, 700, "pending", null, "2026-11-29T06:15:00Z"],
];

function historyFor(status: OrderStatus, createdAt: string): DemoOrder["history"] {
  const flow: Record<OrderStatus, OrderStatus[]> = {
    pending: ["pending"],
    confirmed: ["pending", "confirmed"],
    picked_up: ["pending", "confirmed", "picked_up"],
    in_transit: ["pending", "confirmed", "picked_up", "in_transit"],
    out_for_delivery: ["pending", "confirmed", "picked_up", "in_transit", "out_for_delivery"],
    delivered: ["pending", "confirmed", "picked_up", "in_transit", "out_for_delivery", "delivered"],
    failed_attempt: ["pending", "confirmed", "picked_up", "in_transit", "out_for_delivery", "failed_attempt"],
    returned: ["pending", "confirmed", "picked_up", "in_transit", "returned"],
    cancelled: ["pending", "cancelled"],
  };
  const start = new Date(createdAt).getTime();
  return flow[status].map((s, i) => ({ status: s, at: new Date(start + i * 95 * 60_000).toISOString() }));
}

export const demoOrders: DemoOrder[] = seeds.map(
  ([tracking, name, phone, wilaya, commune, cod, fee, status, agent, created], i) => ({
    id: `ord-${String(i + 1).padStart(3, "0")}`,
    tracking_number: tracking,
    recipient_name: name,
    recipient_phone: phone,
    destination_wilaya_code: wilaya,
    destination_commune: commune,
    address: `Cité ${100 + i * 7} logements, bloc ${String.fromCharCode(65 + (i % 6))}, ${commune}`,
    cod_amount: cod,
    delivery_fee: fee,
    weight_kg: 0.5 + (i % 5) * 0.8,
    status,
    agent_id: agent,
    created_at: created,
    history: historyFor(status, created),
  }),
);

export const demoCustomers: DemoCustomer[] = [
  { id: "cu-01", full_name: "Amina Haddad", phone: "0555 12 34 56", wilaya_code: 16, orders: 12, last_order_at: "2026-11-29T08:12:00Z" },
  { id: "cu-02", full_name: "Mohamed Belkacem", phone: "0661 98 76 54", wilaya_code: 31, orders: 4, last_order_at: "2026-11-29T07:45:00Z" },
  { id: "cu-03", full_name: "Sara Boudiaf", phone: "0770 22 11 08", wilaya_code: 25, orders: 7, last_order_at: "2026-11-29T07:30:00Z" },
  { id: "cu-04", full_name: "Nesrine Amrani", phone: "0699 45 23 71", wilaya_code: 16, orders: 21, last_order_at: "2026-11-28T15:20:00Z" },
  { id: "cu-05", full_name: "Hichem Larbi", phone: "0552 61 84 30", wilaya_code: 23, orders: 2, last_order_at: "2026-11-28T14:10:00Z" },
  { id: "cu-06", full_name: "Imane Zerrouki", phone: "0663 17 52 94", wilaya_code: 35, orders: 5, last_order_at: "2026-11-28T13:05:00Z" },
  { id: "cu-07", full_name: "Fatima Zohra Ait", phone: "0558 72 19 63", wilaya_code: 16, orders: 9, last_order_at: "2026-11-27T10:15:00Z" },
  { id: "cu-08", full_name: "Riad Benmoussa", phone: "0667 04 38 59", wilaya_code: 31, orders: 3, last_order_at: "2026-11-27T09:33:00Z" },
  { id: "cu-09", full_name: "Meriem Ouali", phone: "0775 91 27 46", wilaya_code: 25, orders: 1, last_order_at: "2026-11-28T16:48:00Z" },
  { id: "cu-10", full_name: "Khadidja Slimani", phone: "0696 58 41 07", wilaya_code: 9, orders: 6, last_order_at: "2026-11-28T12:10:00Z" },
  { id: "cu-11", full_name: "Abdelkader Taleb", phone: "0553 39 62 84", wilaya_code: 23, orders: 14, last_order_at: "2026-11-26T08:55:00Z" },
  { id: "cu-12", full_name: "Yasmine Belhadj", phone: "0665 83 05 92", wilaya_code: 16, orders: 2, last_order_at: "2026-11-29T06:40:00Z" },
];

export const demoEmployees: DemoEmployee[] = [
  { id: "em-01", full_name: "Samir Bouaziz", email: "samir@demo-express.test", role: "owner", status: "active", joined_at: "2025-03-02T09:00:00Z" },
  { id: "em-02", full_name: "Leila Mebarki", email: "leila@demo-express.test", role: "admin", status: "active", joined_at: "2025-04-11T09:00:00Z" },
  { id: "em-03", full_name: "Anis Kheloufi", email: "anis@demo-express.test", role: "dispatcher", status: "active", joined_at: "2025-06-20T09:00:00Z" },
  { id: "em-04", full_name: "Hanane Toumi", email: "hanane@demo-express.test", role: "dispatcher", status: "active", joined_at: "2025-09-03T09:00:00Z" },
  { id: "em-05", full_name: "Zakaria Djebbar", email: "zakaria@demo-express.test", role: "support", status: "active", joined_at: "2026-01-15T09:00:00Z" },
  { id: "em-06", full_name: "Rym Saidi", email: "rym@demo-express.test", role: "accountant", status: "invited", joined_at: "2026-11-20T09:00:00Z" },
];

export const demoWeekly = [
  { created: 182, delivered: 161 },
  { created: 205, delivered: 188 },
  { created: 198, delivered: 179 },
  { created: 231, delivered: 204 },
  { created: 164, delivered: 152 },
  { created: 247, delivered: 219 },
  { created: 139, delivered: 121 },
];

export const demoKpis = {
  ordersToday: { value: 139, delta: 8.4 },
  inTransit: { value: 86, delta: -3.1 },
  deliveryRate: { value: 91.6, delta: 1.2 },
  codToCollect: { value: 842_300, delta: 5.7 },
};

export const demoWilayaReport = [
  { code: 16, orders: 1840, rate: 94.1, cod: 9_420_000 },
  { code: 31, orders: 920, rate: 91.3, cod: 4_870_500 },
  { code: 25, orders: 640, rate: 92.8, cod: 3_120_000 },
  { code: 9, orders: 512, rate: 89.6, cod: 2_330_400 },
  { code: 23, orders: 398, rate: 87.2, cod: 1_905_200 },
  { code: 19, orders: 344, rate: 88.9, cod: 1_602_000 },
  { code: 35, orders: 287, rate: 90.4, cod: 1_288_700 },
];

export const demoDailyTrend = [
  142, 156, 149, 171, 188, 163, 120, 158, 177, 182, 169, 195, 201, 134, 166, 190, 205, 198, 211, 176, 141, 182, 205,
  198, 231, 164, 247, 139, 215, 226,
];

export const demoSubscription = {
  plan: "business" as const,
  status: "active" as const,
  renews_at: "2026-12-15T00:00:00Z",
  usage: { orders: 3412, ordersLimit: 5000, agents: 7, agentsLimit: 50, employees: 6, employeesLimit: 15 },
};

export const demoInvoices = [
  { number: "NXF-2026-0011", period: "2026-11", amount: 12900, status: "paid" as const, date: "2026-11-15T00:00:00Z" },
  { number: "NXF-2026-0010", period: "2026-10", amount: 12900, status: "paid" as const, date: "2026-10-15T00:00:00Z" },
  { number: "NXF-2026-0009", period: "2026-09", amount: 12900, status: "paid" as const, date: "2026-09-15T00:00:00Z" },
  { number: "NXF-2026-0008", period: "2026-08", amount: 4900, status: "paid" as const, date: "2026-08-15T00:00:00Z" },
];

export function agentById(id: string | null): DemoAgent | undefined {
  return id ? demoAgents.find((a) => a.id === id) : undefined;
}
