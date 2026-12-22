# Real Estate CRM + Sales Website

Single source of truth for Muse, Claude and Vercel. Placeholder branding (PropCRM) — final brand name not chosen yet.

## Structure

- `crm/` — CRM frontend (modular: `index.html`, `styles.css`, `api.js` data layer, `app*.js` screens). Currently a preview/demo: data in browser localStorage, no real logins/database yet. Connecting a backend later should only change `api.js` (`API_CONFIG.mode='http'` + `baseUrl`).
- `website/` — public sales website (static), plus `robots.txt`, `sitemap.xml`, `llms.txt`.
- `AGENTS.md` — shared product/design/role rules every agent must follow. Claude Code also reads `CLAUDE.md`, which points here.

## Live previews (Vercel)

- CRM: https://real-estate-crm-tusharbarta.vercel.app/
- Sales website: https://crm-sales-website-tusharbarta.vercel.app/

## Deployment

Connect each Vercel project to this repo with its root directory set to `crm/` and `website/` respectively. Pushes to `main` deploy production; pull requests get preview deployments.

## Honest status

- No shared live database yet — previews do not share data with each other or with the Muse preview.
- Live integrations (WhatsApp, telephony/call recording, Meta Lead Ads, payments, OTP, e-sign, AI) need the owner's provider accounts and are labelled needs-activation.
- Demo/trial forms do not yet deliver leads to the owner; connect them before public sharing.
