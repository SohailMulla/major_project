<div align="center">
  <img src="assets/banner.png" alt="FoneZone" width="100%" />
</div>

# FoneZone

Repair management for a phone repair shop. A customer files a repair and tracks it, the counter assigns it to a technician, and the technician prices it and pushes status updates until it is collected.

![FoneZone](assets/screenshot.png)

Public side is at `/` (file a repair, or track one by ticket), plus `/track`, `/login`, `/admin`, `/technician`.

## What it does

- **Customer intake.** Pick brand and model, choose a hardware or software problem, pick the part quality (original or after-market), and the price matrix recalculates per brand and quality. Submission returns a ticket number and a QR code.
- **Live tracking.** `/track/[id]` follows the repair through RECEIVED, DIAGNOSIS, REPAIR_IN_PROGRESS and COMPLETED, with realtime updates over Supabase.
- **Admin dashboard.** Tickets, customers, inventory, technicians, revenue reports and audit logs, with a notification bell for technician price change requests.
- **Technician workbench.** Only sees tickets assigned to them, enters diagnosis and charges, and sees their own labour earnings separate from parts cost. Saved prices lock; a revision has to be requested from the admin.
- **WhatsApp handoff.** One click sends the customer a pre-filled status message with the model, estimate and tracking link.
- **Repair certificate.** Completing a ticket mints a non-transferable ERC-5192 style certificate with the ticket hash, contract address and masked IMEI, shown on the customer's tracking page.
- **Access hardening.** Progressive lockout after five failed logins on both login routes, a device fingerprint hashed into the session so a replayed token is rejected, and a 30 minute idle logout.

## Stack

`Next.js 16` (App Router) · `TypeScript` · `Tailwind CSS 4` · `Supabase` (Postgres, auth, realtime) · `recharts` · `qrcode.react` · `crypto-js` · `zod`

## Run it

```bash
npm install
```

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your project url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your anon key
```

Then:

```bash
npm run dev     # http://localhost:3000
```

The schema and seed live in `supabase/`. Apply them to your own project before the dashboards have data to show.

## Where things live

| Path | What |
| --- | --- |
| `app/page.tsx` | Public home: repair request form and tracking search |
| `app/track/[id]` | Customer tracking page and repair certificate |
| `app/admin/*` | Admin dashboard: tickets, customers, inventory, technicians, reports, audit logs, blockchain |
| `app/technician/*` | Technician workbench |
| `lib/supabase/store.ts` | All data access |
| `lib/` | Auth, fingerprinting, pricing, hashing helpers |
| `supabase/` | SQL schema and seed |

## Note on the demo

The Vercel deployment linked from my portfolio is currently serving the default Next.js starter page, not this app, so there is no working live demo. Run it locally with the steps above.

Built as my final year project, B.E. Computer Science and Engineering (IoT, Cybersecurity and Blockchain), Lokmanya Tilak College of Engineering.
