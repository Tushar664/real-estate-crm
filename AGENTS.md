# Shared rules for Muse, Claude and any other agent working in this repo

This repo is the single source of truth for the Real Estate CRM (`crm/`) and the sales website (`website/`). Vercel deploys from here. Work on a branch and open a pull request; do not push directly to `main` unless the owner asks.

## Product positioning (owner's rules)

- This is a real-estate CRM sold to firms/brokers/teams. The owner is Super Admin.
- Multivendor is INTERNAL only, so the owner can manage multiple vendor firms. Never show or sell it to clients as multivendor. Reseller material belongs only on a separate, discreet Reseller Program page.
- Clients must never see Super Admin, other vendors, other clients' data, platform income, or listing-approval queues — including in Excel/CSV exports.
- Brand name is NOT final. "PropCRM" is a placeholder and must not be treated as the final brand.

## Who sees what (hard rules)

- Super Admin = CRM-selling company only: CRM leads (firms wanting the CRM), vendor signups, trials, subscription revenue (incl. Total Revenue), plans & billing, KYC approvals, support helpdesk, company-sales reports. Never clients' property leads, site visits or closed deals.
- Vendor = own firm's CRM only. Agent = only own assigned leads/deals/visits/calls. Seller = only own listings/enquiries/KYC. Customer = only own booking/payments/documents/possession/visits/support.
- Check sidebar, mobile bottom nav, dashboard cards, search, quick actions and direct routes for every role after any change. Hiding a menu item is not enough.

## Pricing (owner-approved, editable in Plans & billing)

- Starter ₹499, Growth ₹799 (Most Popular), Pro ₹1,299 per user/month billed annually; Enterprise custom for 50+ users. 14-day no-card trial, Chat Sync included in Growth+, free WhatsApp API setup on annual Growth/Pro, 15-day money-back, price lock for existing clients.
- The owner must be able to change plan prices from Plans & billing; new prices apply to Pricing/new subscriptions, existing clients stay price-locked.

## Design and interaction

- White/off-white background, white cards, soft grey borders, deep teal accent (#0f766e), Plus Jakarta Sans headings/KPIs, Inter body, tabular numbers, consistent line icons, no emoji UI icons.
- Fully responsive (phone/tablet/desktop). Mobile form fields must be 16px+ font so iPhone does not auto-zoom on tap; do not disable pinch zoom.
- Dashboard cards, Launch pack and New features inner items must be clickable through to their screens/filtered lists. A screen that opens while its inner items do nothing counts as broken.
- Amounts display in ₹ lakh/crore.

## Data and honesty

- `crm/api.js` is the single data layer. UI code must not touch storage directly, so connecting a real backend/database later changes only that layer.
- Current state: frontend demo, data in browser localStorage, no real logins/database yet. Live integrations (WhatsApp, telephony/call recording, Meta sync, payments, OTP, e-sign) are needs-activation until the owner's provider accounts are connected. Label them honestly; never fake a save or a live integration.
- Sample clients/metrics are samples, never present them as real. No fake ratings/reviews. No guaranteed Google/AI-search ranking claims.
- Never commit secrets, passwords, API keys or tokens. Credentials go in Vercel/hosting environment variables or the owner's secure settings, never in chat or code.

## Workflow

- Sales website demo/trial request -> CRM Lead -> Contacted -> Demo -> 14-day Trial -> Negotiation -> Converted -> Vendor ID + plan + subscription + invoice -> KYC -> Active client -> Renewal/Payment -> Renew or Churn. Referral conversion creates a reseller commission record.
- New property leads: 2-hour first-response timer, auto-reassign + urgent task + escalation if unanswered; never reassign after first response.
- Verify before reporting done: open the exact deployed preview, check phone/tablet/desktop widths, switch through every role, click cards/menu items, tap form fields. Report what was actually checked.
