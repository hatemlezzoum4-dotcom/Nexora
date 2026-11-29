# Future customer mobile app (Expo + React Native)

Not built yet. This document records the decisions already taken so the app
can be added without reworking the web platform.

## Target layout (monorepo)

```
apps/
  web/        ← this Next.js project (moved here when the app is added)
  customer/   ← Expo (expo-router), end customers tracking their parcels
  agent/      ← Expo, delivery agents (optional, later)
packages/
  shared/     ← today's src/lib/domain + src/lib/api + i18n dictionaries
supabase/     ← migrations and tests (unchanged)
```

Use npm workspaces (or pnpm). Moving `src/lib/domain` and `src/lib/api` into
`packages/shared` is a file move: those modules have no Next.js or DOM imports
on purpose.

## What the mobile app can already rely on

| Need | Provided by |
| --- | --- |
| Status list, labels' keys, transitions, tones | `src/lib/domain/order-status.ts` |
| Types (`Order`, `PublicTrackingResult`, …) | `src/lib/domain/types.ts` |
| Wilaya names FR/AR | `src/lib/domain/wilayas.ts` |
| Tracking number format / validation | `src/lib/domain/tracking.ts` |
| Public tracking call | `src/lib/api/tracking.ts` → RPC `public.track_shipment(tracking, phone_last4)` |
| Translations FR / AR | `src/i18n/dictionaries/*` (add a `mobile` section) |

`track_shipment` is callable with the **anon key**, requires the tracking
number *and* the last 4 digits of the recipient's phone, and returns no
personal data (status, company name, destination wilaya, event timeline).

## Supabase client in Expo

```ts
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false } },
);
```

Only the public URL and anon key ship in the app, exactly as on the web.

## Planned additions (not implemented)

* **Customer accounts** via phone OTP (`signInWithOtp({ phone })`), a
  `customer_profiles` table keyed by `auth.uid()`, and an RLS policy letting a
  customer read only orders whose normalised `recipient_phone` equals their
  verified phone — still filtered per company.
* **Rate limiting** of `track_shipment` (Edge Function or API gateway) to
  prevent enumeration.
* **Push notifications** on status change (Expo push tokens table +
  Database Webhook / Edge Function on `order_status_events` insert).
* **RTL**: `I18nManager.forceRTL(true)` when the Arabic locale is selected.
