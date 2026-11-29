/**
 * Typed wrapper around the public `track_shipment` RPC.
 * Framework-free: it only needs a Supabase client, so the future Expo
 * customer app can reuse it unchanged (see docs/MOBILE_APP.md).
 *
 * Status: the RPC is covered by supabase/tests (local Postgres). This wrapper
 * has not yet been exercised against a live Supabase project.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PublicTrackingResult } from "@/lib/domain/types";
import { TRACKING_PATTERN } from "@/lib/domain/tracking";

export async function trackShipment(
  supabase: SupabaseClient,
  trackingNumber: string,
  phoneLast4: string,
): Promise<PublicTrackingResult | null> {
  const tn = trackingNumber.trim().toUpperCase();
  if (!TRACKING_PATTERN.test(tn) || !/^\d{4}$/.test(phoneLast4)) return null;
  const { data, error } = await supabase.rpc("track_shipment", {
    p_tracking_number: tn,
    p_phone_last4: phoneLast4,
  });
  if (error) throw error;
  return (data as PublicTrackingResult | null) ?? null;
}
