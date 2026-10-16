# 📋 FONEZONE Mobile Repair Management Platform
## Final Project & Cybersecurity Audit Report
**Project Specialization:** Computer Science & Engineering (IoT & CSBT)  
**Date:** October 17, 2026  
**Repository:** [github.com/SohailMulla/major_project](https://github.com/SohailMulla/major_project.git)  
**Status:** ✅ Production Build Passed (0 Errors, 17 Routes Compiled)

---

## 1. Executive Summary
The **FoneZone Mobile Repair Management Platform** is a full-stack, enterprise-grade web application engineered with modern frontend, backend database (Supabase PostgreSQL), cryptographic security layers, and decentralized blockchain architecture. The system provides an end-to-end lifecycle for mobile service requests, role-based technician workbench management, real-time KPI auditing, and non-transferable proof of genuine repair.

---

## 2. Key Modules & Technical Implementation

```
                                  +-----------------------------+
                                  |     FONEZONE ECOSYSTEM      |
                                  +-----------------------------+
                                                 |
         +---------------------------------------+---------------------------------------+
         |                                       |                                       |
+------------------+                   +--------------------+                  +--------------------+
|  CYBERSECURITY   |                   |  BLOCKCHAIN (CSBT) |                  |   IOT & MESSAGING  |
|  - Brute Force   |                   |  - Polygon Anchor  |                  |  - WhatsApp Direct |
|  - 30-min Auto   |                   |  - ERC-5192 (SBT)  |                  |  - QR Code Tickets |
|  - Fingerprint   |                   |  - SHA-256 Hashes  |                  |  - Multi-interface |
+------------------+                   +--------------------+                  +--------------------+
```

### A. Cybersecurity & Identity Protection
1. **Brute-Force Attack Mitigation:**
   - Both `/admin-login` and `/technician-login` implement progressive exponential failure counters.
   - Automatically locks out malicious actors for **15 minutes after 5 consecutive failed attempts** with an active real-time countdown timer.
2. **Session Hijacking Defense (Device Fingerprinting):**
   - Synthesizes hardware & client screen parameters (UserAgent, Screen Depth, Resolution, Language, Timezone) into a deterministic `CryptoJS.SHA256` digest.
   - Any session token replayed across an altered machine/browser triggers an immediate **Critical Incident Alert** and terminates the session.
3. **Session Lifecycle Auto-Logout:**
   - Inactive management sessions auto-terminate after **30 minutes** of zero user interaction.
4. **Suspicious Activity Incident Monitor:**
   - Real-time `ShieldAlert` notification system on the Executive Admin Dashboard logging brute-force lockouts, session expirations, and unauthorized tampering attempts.

### B. Blockchain & CSBT (Cyber Security & Blockchain Technology)
1. **Deterministic Lifecycle Anchoring:**
   - Status transitions (e.g., `RECEIVED` → `DIAGNOSIS` → `REPAIR_IN_PROGRESS` → `COMPLETED`) generate immutable SHA-256 cryptographic hashes anchored to simulated Polygon Amoy testnet blocks.
2. **ERC-5192 Soulbound Token (SBT) Repair Certificate:**
   - Upon marking a repair `COMPLETED`, a non-transferable Soulbound Token certificate is minted.
   - Includes Contract Address (`0x3F91d84813E2c9069d2f2d9A282e379a29eD22b6`), Transaction Hash, IPFS Metadata URI, masked IMEI, and warranty anchor.
   - Displayed to the customer on `/track/[id]` for resale and insurance verification.

### C. Technician Workbench & IoT Customer Messaging
1. **Assignment-Based Authorization:**
   - Technicians can only edit diagnosis and submit prices for tickets specifically assigned to them by Master Admin.
2. **Technician Personal Revenue Dashboard:**
   - Separates **Service Charge / Labor Earnings** from parts cost so technicians see their exact net commission earnings.
3. **One-Click Manual WhatsApp Messaging:**
   - Technicians can notify customers via WhatsApp directly from their job card with dynamic pre-filled status, device model, cost estimate, and tracking link.
4. **Price Locking & Approval Workflow:**
   - Saving repair charges locks the inputs (`🔒`). Any further price revision requires the technician to submit a formal price change request to the Admin, triggering the animated Navbar Notification Bell.

---

## 3. End-to-End Quality Assurance (Tester Audit)

| Test Case | Scenario Tested | Result | Status |
|---|---|---|---|
| **TC-01** | Admin Portal Brute-Force lockout after 5 wrong attempts | Account locked for 15 min with countdown timer | ✅ PASS |
| **TC-02** | Technician Login & Session Security | Login authenticated; session timestamp recorded | ✅ PASS |
| **TC-03** | Auto-logout & Hijacking Detection | Validates device fingerprint and 30-min window | ✅ PASS |
| **TC-04** | Navbar Logo Click Routing | Redirects Admin to Dashboard, Tech to Workbench, Public to Form | ✅ PASS |
| **TC-05** | Original vs Copy Component Selector | Dropdown shows component prices; radio updates warranty period | ✅ PASS |
| **TC-06** | Price Lock & Revision Modal | Prices lock on save; revision request generates admin alert | ✅ PASS |
| **TC-07** | Manual WhatsApp Customer Notification | Opens pre-filled WhatsApp Web API with ticket details | ✅ PASS |
| **TC-08** | SBT Blockchain Certificate Minting | Automatically generated upon COMPLETED status on tracking page | ✅ PASS |
| **TC-09** | Hydration & SSR Consistency | Fixed mismatch in dashboard metrics; clean initial hydration | ✅ PASS |
| **TC-10** | Production Compilation (`npm run build`) | 17 routes compiled successfully in Next.js 16.3.4 Turbopack | ✅ PASS |

---

## 4. Deployment Instructions (Vercel & Supabase)

### Step 1: Database Setup
- PostgreSQL database initialized with full schema and RLS policies in Supabase project:
  - **URL:** `https://zuxpsacxqelhkalfylfk.supabase.co`

### Step 2: Vercel Deployment
1. Connect GitHub repository: `https://github.com/SohailMulla/major_project.git`
2. Configure Environment Variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://zuxpsacxqelhkalfylfk.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
3. Click **Deploy**.

---

## 5. Tomorrow's Meeting Talking Points
1. **Problem Statement:** Traditional repair shops suffer from lack of customer trust, parts fraud (fake vs genuine parts), insecure customer data handling, and lack of real-time communication.
2. **Our Solution:** FoneZone brings transparency through:
   - **Cybersecurity:** Brute-force protection, device fingerprinting against session theft, and real-time incident monitoring.
   - **Blockchain (CSBT):** Soulbound Non-Transferable Tokens (ERC-5192) proving genuine OEM parts and verifiable warranty.
   - **Operational Efficiency:** Strict technician-to-job authorization, price lock & approval workflows, and instant WhatsApp customer updates.
