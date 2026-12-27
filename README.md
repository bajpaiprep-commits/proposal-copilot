# Pitchloom — AI B2B Proposal & Deal Room Copilot

An editorial-grade B2B proposal builder, deal room tracker, reusable clause library, and revenue pipeline analytics studio built for consultancies, SaaS teams, agencies, and enterprise IT vendors.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbajpaiprep-commits%2Fproposal-copilot)

## Commercial Model

| Stage | Offering | Pricing | Scope |
| --- | --- | --- | --- |
| **01 · Initial Sales Model** | Paid Proposal Trial | **₹15,000 / trial** | Up to 3 live tailored proposals with deal room, view telemetry, AI summary drafting & PDF export |
| **02 · Recurring Model** | Monthly Team Subscription | **₹18,000 / month** | 5 seats included, unlimited proposals, full reusable block library & analytics |
| **03 · Expansion Opportunity** | Contract & Sales Management | **Modular add-ons** | E-signature suite, redlines & CLM repository, and revenue pipeline analytics |

## Key Features

1. **Deal Room** — Active proposal ledger with real-time Win Rate, Open Pipeline Value, Avg Time to Sign, Total Won Revenue, and **Viewed-Not-Signed nudges** with one-click follow-up notes. Search, status tabs, industry filters, sorting, and actions to open, duplicate, mark sent/signed, delete, or create new proposals.
2. **Proposal Studio (Split-Pane Live Builder)** — Left-hand editor for client details, deliverables & pricing line items (quantity, unit price, discount %, GST 18% toggle), payment schedule, toggleable Block Library clauses, and **"Draft with AI"** executive summary generator (with selectable tone). Right-hand live client-facing proposal paper updates keystroke-by-keystroke and prints cleanly to PDF via `@media print`. Includes **Save**, **Copy Share Link Summary**, **Print / Export PDF**, and **Simulate Client Accept**.
3. **Block Library** — Browse, search, filter, create, edit, and delete reusable content blocks across Executive Intros, Case Studies, Security & DPDP Compliance, Payment Terms, and SLAs. Insert or remove any block directly into the active proposal.
4. **Pipeline Analytics** — Hand-crafted interactive SVG charts for **Conversion by Stage**, **Revenue Won vs. Open by Quarter**, and **Fastest-Closing Proposal Types**, plus a full deal breakdown table and **Export CSV** download.
5. **Trial & Pricing** — Clear 3-stage commercial roadmap, **INR (`₹`) / USD (`$`)** currency switch, interactive seat & proposal volume calculator, annual billing toggle, expansion add-on toggles (`CLM & Redlines`, `E-Signature Suite`, `Sales Analytics`), and a **"Start Paid Proposal Trial"** signup modal persisted to `localStorage`.
6. **Full Persistence & Reset** — All proposals, blocks, currency preferences, and trial enrollments persist automatically in `localStorage`, with a one-click **Reset Demo Data** control.

## Design System

- **Canvas & Surfaces**: Warm ivory `#FBF9F5`, pure white paper `#FFFFFF`, hairline rules `#E7E1D8`
- **Ink & Accents**: Espresso charcoal `#1E1B18`, warm stone `#635B53`, muted vermilion `#C2410C`, deep burnt sienna `#9A3412`, sage `#166534` (Signed)
- **Typography**: `Fraunces` (editorial display serif), `Plus Jakarta Sans` (UI sans), `DM Mono` (pricing figures, deal IDs, version tags)
- **Responsive & Print-Ready**: Fluid layout down to 390px with a dedicated mobile Edit/Preview switcher in the studio and clean A4/Letter print styles.

## Project Structure

```text
proposal-copilot/
├── index.html    # Semantic HTML5 shell, SEO meta, typography links
├── styles.css    # Editorial design tokens, responsive layout & @media print
├── data.js       # Realistic B2B proposals, telemetry & reusable block library
├── app.js        # Client-side state, AI summary drafter, SVG charts & localStorage
├── vercel.json   # Clean URLs, security headers & cache directives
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
