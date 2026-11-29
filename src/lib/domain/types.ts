/**
 * Domain types mirroring `supabase/migrations/*`.
 * Every tenant-owned record carries `company_id`.
 */
import type { OrderStatus } from "./order-status";

export type UUID = string;

export type MemberRole = "owner" | "admin" | "dispatcher" | "support" | "accountant";
export type AgentStatus = "active" | "on_leave" | "inactive";
export type VehicleType = "motorcycle" | "car" | "van" | "truck";
export type PlanId = "starter" | "business" | "enterprise";
export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled";

export interface Company {
  id: UUID;
  name: string;
  slug: string;
  email: string | null;
  phone: string | null;
  wilaya_code: number | null;
  address: string | null;
  default_locale: "fr" | "ar";
  created_at: string;
}

export interface CompanyMember {
  id: UUID;
  company_id: UUID;
  user_id: UUID;
  full_name: string;
  email: string;
  phone: string | null;
  role: MemberRole;
  status: "active" | "invited" | "suspended";
  created_at: string;
}

export interface DeliveryAgent {
  id: UUID;
  company_id: UUID;
  user_id: UUID | null;
  full_name: string;
  phone: string;
  vehicle_type: VehicleType;
  wilaya_codes: number[];
  status: AgentStatus;
  created_at: string;
}

export interface Customer {
  id: UUID;
  company_id: UUID;
  full_name: string;
  phone: string;
  email: string | null;
  wilaya_code: number | null;
  commune: string | null;
  address: string | null;
  created_at: string;
}

export interface Order {
  id: UUID;
  company_id: UUID;
  tracking_number: string;
  customer_id: UUID | null;
  recipient_name: string;
  recipient_phone: string;
  destination_wilaya_code: number;
  destination_commune: string;
  address: string;
  cod_amount: number;
  delivery_fee: number;
  weight_kg: number | null;
  notes: string | null;
  status: OrderStatus;
  agent_id: UUID | null;
  created_at: string;
  updated_at: string;
  delivered_at: string | null;
}

export interface OrderStatusEvent {
  id: UUID;
  company_id: UUID;
  order_id: UUID;
  status: OrderStatus;
  note: string | null;
  created_at: string;
}

/** Shape returned by the public `track_shipment` RPC (customer app). */
export interface PublicTrackingResult {
  tracking_number: string;
  status: OrderStatus;
  company_name: string;
  destination_wilaya_code: number;
  updated_at: string;
  events: { status: OrderStatus; created_at: string }[];
}
