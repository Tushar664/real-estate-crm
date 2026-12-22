# PropCRM frontend (Vercel)

Reusable frontend matching the Muse Real Estate CRM preview design.
Built so it never needs rebuilding when the backend arrives.

## Structure
- `index.html` — shell: sidebar, topbar (search, Hindi toggle, dark toggle, bell, + Add), mobile bottom nav
- `styles.css` — design system: white/off-white `#f7f8f7`, teal `#0f766e`, Plus Jakarta Sans headings/KPIs, Inter + Noto Sans Devanagari body, 16px radius, Lucide-style line icons, dark theme, responsive 360/768/1280
- `api.js` — **single data layer**. UI never touches storage directly.
- `app.js` — core: navigation (Super Admin vs Vendor), dashboard, leads, pipeline, 2-hour escalation
- `app2.js` — properties, visits, tasks, calls/recordings, reports, pricing, Admin/settings, forms/modals, sample data
- `app3.js` — module screens: vendors, sellers, plans, marketplace, projects, bookings, lead capture, dialer, leaderboard, WhatsApp, automations, notifications, Launch pack, New features

## Data / backend connection (no UI rewrite)
Today `api.js` uses a localStorage adapter (preview/demo; data stays in the browser, database remains with Muse).

To connect a real backend later (Vercel API routes or cPanel PHP API):
1. Implement two endpoints returning/accepting JSON state:
   - `GET  {baseUrl}/state` → `{leads, properties, visits, tasks, calls}`
   - `PUT  {baseUrl}/state` ← same shape
   (Later this can split into per-entity REST endpoints inside `api.js` only.)
2. In `api.js` set `API_CONFIG = {mode:'http', baseUrl:'https://your-domain/api', ...}`.
3. Redeploy the same static files. No UI/design code changes.

Real logins, tenant isolation, payments and live integrations (Meta, WhatsApp, telephony) are backend work; screens already label them "Needs activation".

## Deploy
Static files, each <60KB. Upload via Vercel connector `upload_file` + `create_deployment`
(project `real-estate-crm`, target production, framework null, SSO protection off).
Live: https://real-estate-crm-tusharbarta.vercel.app/

## Super Admin = CRM-selling company workflow
Super Admin manages the CRM business only. Client (vendor firm) operational
data — their property leads, site visits, bookings — lives only in
Vendor/Agent dashboards and never appears in Super Admin.

Stage flow:
1. Sales website demo/trial request, Meta/Google ad, WhatsApp or
   referral/reseller -> **CRM Lead (New)** with firm, contact, city,
   team size, plan interested, source, assigned sales person.
   2-hour response timer applies to new CRM leads.
2. New -> Contacted -> Demo Scheduled -> Demo Done ->
   **Trial Active (14 days)** -> Negotiation.
3. **Converted/Won** -> vendor firm created with Vendor ID (VND-xxxx),
   plan + subscription + invoice generated, status **KYC pending**.
   Referral/reseller leads also create a commission record (20% of
   first-month MRR, pending payout).
4. KYC verified (Approve KYC in Vendor firms) -> **Active client**.
5. Renewal due (30 days) -> Renew / Mark paid -> renewed;
   unpaid -> payment pending; cancelled -> churned.
6. Support: client ticket -> Super Admin helpdesk -> In progress ->
   Resolved. Internal notes are Super Admin only.
7. Marketplace/sellers: listing seller approval + listing approval,
   internal only.

Super Admin nav: Dashboard, CRM Leads, Vendor firms, Sellers,
Plans & billing, Marketplace approvals, Notifications, Support helpdesk,
Reports (company sales), Pricing, Launch pack, New features, Admin.
Dashboard/report counts are computed from the same CRM leads / vendor /
subscription lists, so status changes update KPIs.

Files: `app4.js` CRM sales leads, `app5.js` platform screens
(vendors/sellers/plans/marketplace/reports/notifications/settings),
`app6.js` workflow (conversion, helpdesk, renewal/payment/churn actions).
State shape adds `crmLeads` and `platform` (vendors, invoices,
commissions, tickets, sellers, listings); old localStorage v1 data
migrates to v2 automatically.

## Clickable cards (app7.js)
Launch pack (14 modules) and New features (12) cards each open a working
detail screen (form + records list + status/delete, stored in DB.modules
via api.js). Special panels: website enquiry -> CRM lead, GST/TDS and
valuation/EMI calculators, CSV migration import, API key/webhook test,
offline sync queue, calendar .ics, chatbot simulator, AI summary preview,
GPS check-in, OTP preview, brochure generator, lead-marketplace credits.
Dashboard KPI/overview/funnel/plan cards and workflow-strip stages are
clickable to related/filtered screens, keyboard accessible (Enter/Space).

## Total Revenue + editable plan pricing
Super Admin dashboard has a prominent Total Revenue card (all-time
subscription revenue collected, computed from Paid invoices in
`platform.invoices`; collected vs pending split shown; click opens
Plans & billing invoices). Mark paid updates it. Older saved data
without invoice records derives current-cycle invoices from vendor firms.

Plan prices are editable in Super Admin > Plans & billing (Edit price per
plan: annual/quarterly price, min users, features, Most Popular; trial &
offers settings; Reset to standard pricing). Saved in `DB.pricing` via
api.js. Edited prices reflect on the Pricing screen, CRM-lead plan
selection/potential MRR, and new conversion subscription/invoice amounts.
Existing active subscriptions keep their locked MRR (price lock).

## Role-wise visibility (app8.js)
Each role sees only its own menu/data (sidebar, bottom nav, dashboard cards,
search, quick actions, +Add, bell; direct go() to other roles' pages blocked):
- Super Admin: Dashboard, CRM Leads, Vendor firms, Sellers, Plans & billing,
  Marketplace approvals, Notifications, Support helpdesk, Reports, Pricing,
  Launch pack, New features, Admin.
- Vendor: Dashboard, Leads, Deals, Properties, Site Visits, Follow-ups,
  Lead capture, Dialer queue, Calls & recordings, Projects, Bookings,
  Leaderboard, WhatsApp, Automations, Notifications, Support helpdesk,
  Reports, Pricing, Launch pack, New features, Admin.
- Agent: Dashboard, My Leads, My Deals, Site Visits, Follow-ups, Dialer queue,
  Calls & recordings, Properties (view-only), My Leaderboard, My Profile.
  Data scoped to assigned agent (preview: Aarav Sharma).
- Seller: Dashboard, My Listings, Enquiries, Approval & KYC, My Profile.
  Own listings only (preview: Rajesh Gupta).
- Customer: My Home, My Booking, Payments, Documents, Possession,
  Site Visits, Support, My Profile. Own booking portal only, no CRM features.

## Image upload & galleries (app9.js)
Prominent dashed "+ Add Images" upload box (tap or drag/drop, multiple) in
Add/Edit Property, Projects cards, Seller listing form/cards. Preview
thumbnails with cover select, delete, reorder (←/→), before→after size,
small-image warning. Browser-side auto-compress: resize max 1920px,
WebP/JPG quality 0.85 via canvas (EXIF stripped). Recommended sizes shown:
Cover 1920×1080, Gallery 1600×1200, Floor plan 2000px wide, Logo 512×512.
Cards show cover + thumbnail strip; click cover for gallery viewer.
Customer sees booked-property photos view-only. Stored via api.js data layer
(localStorage demo — many/large images can hit browser quota; hosted version
uploads to server storage).
