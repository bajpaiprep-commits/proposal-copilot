# Pitchloom — AI Revenue Proposal & Deal Desk for IT Service Companies

An editorial-grade revenue proposal builder, deal room tracker, reusable clause & case-study library, and margin-aware deal desk built for **IT service companies**, systems integrators, and delivery-led consulting teams.

**Live Demo:** [https://proposal-copilot-eta.vercel.app](https://proposal-copilot-eta.vercel.app)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbajpaiprep-commits%2Fproposal-copilot)

## Repositioning & Demo Status

- **Vertical Focus:** Repositioned from a generic AI proposal writer into an **AI Revenue Proposal & Deal Desk for IT Service Companies**—covering the discovery-to-proposal workflow, approved case studies, scope & deliverables, internal effort/margin awareness, tiered pricing packages, and CRM/contract handoff.
- **Interactive Demo Status:** This deployment is a **simulated client-side prototype** using sample IT services & B2B data. Proposals, view telemetry, AI summary drafts, acceptance stamps, and trial enrollments persist locally in browser `localStorage` with zero backend required.
- **Optional BidLedger Bundling:** Can operate standalone for outbound/commercial deals or be bundled directly into **BidLedger** as the private-sector proposal & deal desk module alongside RFP/tender workflows.

## Commercial Model

| Stage | Offering | Pricing | Scope |
| --- | --- | --- | --- |
| **01 · Initial Sales Model** | Paid Proposal Trial | **₹15,000 / trial** | Up to 3 live discovery-to-proposal deals with effort/margin checks, Deal Room preview, AI summary drafting & PDF export |
| **02 · Recurring Model** | Monthly Team Subscription | **₹18,000 / month** | 5 seats included, unlimited proposals, pricing packages, approved case-study & DPDP block library, CSV export |
| **03 · Expansion & Bundling** | Contract & CRM Handoff | **Modular add-ons** | E-signature suite, redlines & CLM repository, sales analytics, approval workflows, and optional BidLedger bundling |

## Key Features

1. **Deal Room** — Active proposal ledger with real-time Win Rate, Open Pipeline Value, Avg Time to Sign, Won Revenue, and **Viewed-Not-Signed nudges** with one-click follow-up notes. Search, status tabs, industry filters, sorting, and actions to open, duplicate, mark sent/signed, delete, or create new proposals.
2. **Proposal Studio (Split-Pane Live Builder)** — Left-hand editor for client details, deliverables & pricing line items (quantity, unit price, discount %, GST 18% toggle), payment schedule, toggleable Block Library clauses, **"Draft with AI"** executive summary generator (with selectable tone), and an internal-only **Margin & Effort Quick Estimate** strip (estimated delivery hours + blended delivery cost/hr → live **Delivery Cost**, **Gross Profit**, and **Estimated Gross Margin %** calculated from the pre-GST proposal subtotal, excluded from client paper & PDF). Right-hand live client-facing proposal paper updates keystroke-by-keystroke and prints cleanly to A4 PDF via `@media print`.
3. **Block Library** — Browse, search, filter, create, edit, and delete approved case studies, executive intros, DPDP compliance clauses, SLAs, and payment terms. Insert or remove any block directly into the active proposal.
4. **Pipeline Analytics** — Hand-crafted interactive SVG charts for **Conversion by Stage**, **Revenue Won vs. Open by Quarter**, and **Fastest-Closing Proposal Types**, plus a full deal breakdown table and **Export CSV** download.
5. **Trial & Pricing** — Clear 3-stage commercial roadmap, **INR (`₹`) / USD (`$`)** currency switch, interactive seat & proposal volume calculator, annual billing toggle, expansion add-on toggles (`CLM & Redlines`, `E-Signature Suite`, `Sales Analytics`), and a simulated **"Start Paid Proposal Trial"** modal persisted to `localStorage`.
6. **Full Persistence & Reset** — All proposals, effort/margin inputs, blocks, currency preferences, and trial enrollments persist automatically in `localStorage`, with a one-click **Reset Demo Data** control.

## Production Roadmap

- **Discovery-Call Transcript Ingestion:** Parse call recordings/notes into structured scope, deliverables, assumptions, and matching approved case studies.
- **CRM & E-Signature Sync:** Bi-directional sync with HubSpot/Salesforce and production e-signature providers (Aadhaar eSign / DocuSign) with tamper-evident webhooks.
- **Approval Workflows:** Margin-threshold and discount-band routing across Sales, Pre-Sales, Delivery, Finance, and Legal before sending externally.
- **Win/Loss Analytics:** Structured loss-reason capture, pricing-sensitivity cohorts, and section-level buyer engagement attribution across teams.
- **Backend Auth & Tenant Isolation:** Multi-tenant workspaces, SSO/RBAC, encrypted server-side persistence, audit logs, and DPDP-compliant India-region hosting.

## Design System

- **Canvas & Surfaces**: Warm ivory `#FBF9F5`, pure white paper `#FFFFFF`, hairline rules `#E7E1D8`
- **Ink & Accents**: Espresso charcoal `#1E1B18`, warm stone `#635B53`, muted vermilion `#C2410C`, deep burnt sienna `#9A3412`, sage `#166534` (Signed / healthy margin)
- **Typography**: `Fraunces` (editorial display serif), `Plus Jakarta Sans` (UI sans), `DM Mono` (pricing figures, margins, deal IDs, version tags)
- **Responsive & Print-Ready**: Fluid layout down to 390px with a dedicated mobile Edit/Preview switcher in the studio and clean A4/Letter print styles (internal margin strip excluded).

## Project Structure

```text
proposal-copilot/
├── index.html    # Semantic HTML5 shell, SEO/OG/Twitter meta, inline SVG favicon
├── styles.css    # Editorial design tokens, margin strip, responsive & @media print
├── data.js       # Seed IT services proposals, effort/cost baselines & block library
├── app.js        # Client-side state, margin calculator, AI drafter, SVG charts
├── vercel.json   # Clean URLs, CSP & security headers, cache directives
├── .gitignore
└── README.md
```

## Run Locally

No build step required — pure static HTML, CSS, and vanilla JavaScript.

```bash
# Using Python
python3 -m http.server 8080

# Or Node
npx serve .
```

Open `http://localhost:8080` in your browser.
