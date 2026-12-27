/* ==========================================================================
   Pitchloom — Seed Data: IT Services Deal Desk Proposals & Block Library
   ========================================================================== */

window.PITCHLOOM_SEED = {
  studioProfile: {
    name: 'Pitchloom Advisory Studio',
    tagline: 'IT Services Delivery, Cloud Modernization & Revenue Operations',
    address: 'Level 9, One Horizon Centre, Golf Course Road, Gurugram 122002',
    email: 'deals@pitchloom.studio',
    phone: '+91 124 489 2210',
    gstin: '06AABCP4821M1Z5',
    website: 'pitchloom.studio',
    preparedByDefault: 'Ananya Deshmukh, Principal Partner'
  },

  commercialModel: {
    productName: 'IT Services Deal Desk',
    fxRateUsdToInr: 84,
    gstRate: 0.18,
    trial: {
      name: 'Paid Proposal Trial',
      priceInr: 15000,
      maxProposals: 3,
      badge: 'Stage 01 · Initial Sales Model'
    },
    team: {
      name: 'Monthly Team Subscription',
      priceInr: 18000,
      includedSeats: 5,
      extraSeatInr: 2500,
      annualDiscountPct: 15,
      badge: 'Stage 02 · Recurring Model'
    },
    addons: [
      {
        id: 'clm-redlines',
        name: 'CLM & Redlines',
        priceInr: 9000,
        description: 'Versioned clause repository, redline comparison, approval routing & renewal alerts.'
      },
      {
        id: 'e-signature',
        name: 'E-Signature Suite',
        priceInr: 6000,
        description: 'Aadhaar eSign & global ESIGN-compliant signing ceremonies with tamper-evident audit trails.'
      },
      {
        id: 'sales-analytics',
        name: 'Sales Analytics',
        priceInr: 5000,
        description: 'Deal velocity cohorts, rep-level win attribution, CRM sync & board-ready revenue forecasts.'
      }
    ]
  },

  blocks: [
    {
      id: 'blk-intro-strategy',
      category: 'Executive Intros',
      title: 'Boutique Strategy Partnership Intro',
      metricTag: 'Senior-led delivery',
      content: 'We approach every engagement as an embedded partner rather than an external vendor. A dedicated Principal leads discovery, architecture, and executive alignment from day one—ensuring recommendations translate cleanly into measurable operating outcomes without hand-off friction.'
    },
    {
      id: 'blk-intro-velocity',
      category: 'Executive Intros',
      title: 'Time-to-Value Acceleration Note',
      metricTag: 'First value in 21 days',
      content: 'Rather than locking your stakeholders into a multi-month discovery cycle before anything ships, our programme is structured into crisp two-week increments. By Day 21, core teams will have live artifacts, baseline instrumentation, and a prioritized roadmap validated against real usage data.'
    },
    {
      id: 'blk-case-fintech-saas',
      category: 'Case Studies',
      title: 'KaveriPay — Enterprise Onboarding Revamp',
      metricTag: '−38% cycle time',
      content: 'For KaveriPay (Series B B2B payments platform serving 4,200 merchants), we redesigned their enterprise onboarding, proposal-to-contract workflow, and billing hand-off over 8 weeks. Average deal-to-live cycle time dropped from 34 days to 21 days (−38%), while first-year net revenue retention climbed by 11 percentage points.'
    },
    {
      id: 'blk-case-consulting-mfg',
      category: 'Case Studies',
      title: 'Vindhya Industrials — GTM & Pricing Reset',
      metricTag: '+₹14.6 Cr ARR impact',
      content: 'Partnering with Vindhya Industrials across six regional sales pods, we unified their tiered service packaging, built a modular pricing matrix, and trained 28 account executives. Within two quarters, win rates on competitive RFPs improved from 22% to 37%, unlocking ₹14.6 Cr in incremental annualized revenue.'
    },
    {
      id: 'blk-case-marketing-b2b',
      category: 'Case Studies',
      title: 'Northstar Cloud — Demand Engine Retainer',
      metricTag: '3.4× pipeline ROI',
      content: 'Over a 6-month demand generation retainer, we rebuilt Northstar Cloud’s ABM playbooks, technical content hub, and CFO-facing ROI narratives for mid-market DevOps buyers. Qualified SQL volume rose 2.6× quarter-on-quarter with a blended pipeline-to-spend return of 3.4×.'
    },
    {
      id: 'blk-security-dpdp',
      category: 'Security & DPDP Compliance',
      title: 'DPDP Act 2023 & Data Residency Clause',
      metricTag: 'India-region hosted',
      content: 'All personal and commercial data processed under this engagement complies with India’s Digital Personal Data Protection (DPDP) Act, 2023. Client datasets remain logically isolated, encrypted in transit (TLS 1.3) and at rest (AES-256), and hosted exclusively in SOC 2 Type II certified India data regions (ap-south-1). Zero client data is ever retained for external AI model training.'
    },
    {
      id: 'blk-security-infosec',
      category: 'Security & DPDP Compliance',
      title: 'ISO 27001 Controls & Confidentiality',
      metricTag: 'ISO 27001 / SOC 2',
      content: 'Team access follows least-privilege role controls with mandatory SSO and hardware-backed MFA. Both parties remain bound by mutual confidentiality obligations for three (3) years following agreement completion. Upon written request at offboarding, all project artifacts and temporary credentials are permanently purged within 10 business days.'
    },
    {
      id: 'blk-sla-enterprise',
      category: 'SLAs',
      title: '99.9% Uptime & Priority Response SLA',
      metricTag: '99.9% uptime · 2h P1',
      content: 'Production deliverables and client deal rooms are backed by a 99.9% monthly availability commitment. Priority-1 (critical outage) tickets receive an engineer response within 2 hours (24×7), Priority-2 within 4 business hours, and standard advisory requests within 1 business day. Monthly SLA credit remedies apply automatically below threshold.'
    },
    {
      id: 'blk-sla-delivery',
      category: 'SLAs',
      title: 'Review Cadence & Acceptance Window',
      metricTag: '5-day review loop',
      content: 'Weekly executive checkpoints are conducted every Thursday with written progress notes shared 24 hours prior. Each milestone deliverable enters a 5-business-day client review window; consolidated written feedback is incorporated within 3 business days before sign-off.'
    },
    {
      id: 'blk-pay-milestone',
      category: 'Payment Terms',
      title: 'Milestone Payment Schedule (40 / 40 / 20)',
      metricTag: 'Net 15 · GST compliant',
      content: 'Invoices are raised electronically with valid GSTIN and HSN/SAC codes: 40% upon proposal acceptance & kick-off, 40% upon completion of Phase 2 core delivery, and 20% upon final sign-off and handover. All invoices are payable within 15 calendar days via NEFT/RTGS or corporate card.'
    },
    {
      id: 'blk-pay-retainer',
      category: 'Payment Terms',
      title: 'Quarterly / Monthly Retainer Terms',
      metricTag: '30-day flexibility',
      content: 'Retainer fees are billed on the 1st business day of each billing cycle in advance, payable Net 15. Unused advisory hours may roll over up to 15% into the following month. Either party may adjust scope or pause with 30 days’ written notice following the initial minimum commitment period.'
    }
  ],

  proposals: [
    {
      id: 'PL-2026-041',
      title: 'Enterprise RevOps & Deal Room Rollout',
      clientName: 'Sankalp Cloud Technologies',
      contactName: 'Rohan Malhotra',
      contactTitle: 'VP of Revenue Operations',
      contactEmail: 'rohan.malhotra@sankalpcloud.in',
      clientGstin: '29AABCS9012K1Z3',
      industry: 'SaaS',
      status: 'Viewed',
      version: 'v2.1',
      quarter: 'Q4 2026',
      issuedDate: '2026-12-12',
      validUntil: '2027-01-15',
      preparedBy: 'Ananya Deshmukh, Principal Partner',
      paymentSchedule: '40% Kick-off / 40% Phase 2 / 20% Go-Live',
      applyGst: true,
      gstRate: 18,
      deliveryHours: 310,
      blendedCostPerHour: 2100,
      executiveSummary: 'Sankalp Cloud is scaling from 18 to 45 account executives across Bengaluru, Mumbai, and Singapore, yet proposal turnaround currently averages 6.5 days due to fragmented Google Docs and manual pricing checks. This engagement deploys a structured B2B proposal operating system—integrating reusable value blocks, automated GST/discount guardrails, and live deal room telemetry—so Sankalp reps issue tailored, CFO-ready proposals in under 20 minutes and lift enterprise win rates across Q1–Q2 2027.',
      lineItems: [
        {
          id: 'li-41-1',
          name: 'Proposal Architecture & Deal Room Setup',
          description: 'End-to-end taxonomy of SaaS pricing tiers, approval rules, and executive deal room templates.',
          qty: 1,
          unitPrice: 480000,
          discountPct: 0
        },
        {
          id: 'li-41-2',
          name: 'Reusable Block Library Migration (40+ Blocks)',
          description: 'Case studies, DPDP compliance clauses, SLA schedules, and security FAQs curated with Legal.',
          qty: 1,
          unitPrice: 260000,
          discountPct: 10
        },
        {
          id: 'li-41-3',
          name: 'CRM Integration & Rep Enablement Workshops',
          description: 'Bi-directional HubSpot sync plus two live hands-on cohorts for 45 AEs and Solutions Engineers.',
          qty: 2,
          unitPrice: 145000,
          discountPct: 0
        },
        {
          id: 'li-41-4',
          name: 'Dedicated Hypercare & Telemetry Calibration',
          description: '60-day post-launch tuning of buyer dwell alerts, win/loss tags, and executive forecast dashboards.',
          qty: 2,
          unitPrice: 95000,
          discountPct: 0
        }
      ],
      blockIds: ['blk-intro-velocity', 'blk-case-fintech-saas', 'blk-security-dpdp', 'blk-sla-enterprise', 'blk-pay-milestone'],
      telemetry: {
        views: 11,
        uniqueViewers: 4,
        avgReadMinutes: 9.4,
        lastViewedAt: '2026-12-26T16:40:00Z',
        lastViewer: 'Meera Iyer (CFO Office)',
        topSection: 'Investment Summary',
        sentAt: '2026-12-13',
        signedAt: null,
        daysToSign: null,
        viewHistory: [
          { viewer: 'Rohan Malhotra', role: 'VP RevOps', time: '2h ago', section: 'Investment Summary (4m 10s)' },
          { viewer: 'Meera Iyer', role: 'CFO Office', time: 'Yesterday', section: 'Security & DPDP Compliance (3m 05s)' },
          { viewer: 'Vikram Sethi', role: 'Head of Sales', time: '3d ago', section: 'Case Studies (2m 25s)' }
        ]
      }
    },
    {
      id: 'PL-2026-039',
      title: 'Commercial Pricing & GTM Diagnostic',
      clientName: 'Bharath MedTech Systems',
      contactName: 'Dr. Kavita Rao',
      contactTitle: 'Chief Commercial Officer',
      contactEmail: 'kavita.rao@bharathmedtech.com',
      clientGstin: '27AAACB4419Q1Z8',
      industry: 'Consulting',
      status: 'Signed',
      version: 'v1.4',
      quarter: 'Q4 2026',
      issuedDate: '2026-11-18',
      validUntil: '2026-12-18',
      preparedBy: 'Siddharth Nair, Partner — Pricing Strategy',
      paymentSchedule: '50% Upfront / 50% Final Readout',
      applyGst: true,
      gstRate: 18,
      deliveryHours: 280,
      blendedCostPerHour: 2400,
      executiveSummary: 'Following rapid adoption of its diagnostic imaging suite across 110 hospital groups, Bharath MedTech requires disciplined commercial packaging before its Series C expansion. Our six-week advisory sprint benchmarks willingness-to-pay across Tier-1 and Tier-2 hospital networks, eliminates ad-hoc discounting, and equips field sales leaders with margin-protected annual subscription bundles.',
      lineItems: [
        {
          id: 'li-39-1',
          name: 'Win/Loss & Discount Leakage Audit',
          description: 'Analysis of 180 historical hospital tenders, discount bands, and renewal terms.',
          qty: 1,
          unitPrice: 520000,
          discountPct: 0
        },
        {
          id: 'li-39-2',
          name: 'Tiered Packaging & Pricing Architecture',
          description: 'Design of Good/Better/Best institutional tiers, consumables add-ons, and AMC guardrails.',
          qty: 1,
          unitPrice: 640000,
          discountPct: 5
        },
        {
          id: 'li-39-3',
          name: 'Board Readout & Sales Negotiation Playbook',
          description: 'Executive deck for investors plus objection-handling guides for 22 regional directors.',
          qty: 1,
          unitPrice: 280000,
          discountPct: 0
        }
      ],
      blockIds: ['blk-intro-strategy', 'blk-case-consulting-mfg', 'blk-security-infosec', 'blk-sla-delivery', 'blk-pay-milestone'],
      telemetry: {
        views: 14,
        uniqueViewers: 5,
        avgReadMinutes: 11.2,
        lastViewedAt: '2026-11-29T10:15:00Z',
        lastViewer: 'Dr. Kavita Rao',
        topSection: 'Tiered Packaging & Pricing',
        sentAt: '2026-11-19',
        signedAt: '2026-11-30',
        daysToSign: 11,
        signatureMeta: {
          signerName: 'Dr. Kavita Rao',
          signerTitle: 'Chief Commercial Officer',
          auditHash: 'SHA256:8F3C…A91E',
          timestamp: '2026-11-30 14:22 IST'
        },
        viewHistory: [
          { viewer: 'Dr. Kavita Rao', role: 'CCO', time: 'Nov 30', section: 'Signed Agreement' },
          { viewer: 'Arvind Kulkarni', role: 'Legal Counsel', time: 'Nov 28', section: 'ISO 27001 & Confidentiality (3m 40s)' }
        ]
      }
    },
    {
      id: 'PL-2026-044',
      title: 'Q1–Q2 Full-Funnel ABM & Content Retainer',
      clientName: 'PayGrid FinServe',
      contactName: 'Nisha Verma',
      contactTitle: 'Head of Demand Generation',
      contactEmail: 'nisha.verma@paygrid.io',
      clientGstin: '07AABCP7781F1Z1',
      industry: 'Marketing Retainer',
      status: 'Viewed',
      version: 'v1.2',
      quarter: 'Q4 2026',
      issuedDate: '2026-12-18',
      validUntil: '2027-01-10',
      preparedBy: 'Priya Menon, Director — B2B Growth',
      paymentSchedule: 'Monthly Retainer (Net 15)',
      applyGst: true,
      gstRate: 18,
      deliveryHours: 520,
      blendedCostPerHour: 1850,
      executiveSummary: 'PayGrid FinServe is targeting 150 mid-market treasury and finance leaders across India in H1 2027. This six-month retained programme combines executive ABM storytelling, SEO-led technical playbooks, paid LinkedIn orchestration, and bespoke CFO buyer kits—directly connecting content investment to qualified pipeline velocity.',
      lineItems: [
        {
          id: 'li-44-1',
          name: 'ABM Strategy & Target Account Playbooks',
          description: 'ICP scoring, persona messaging matrices, and tailored landing experiences for 150 target accounts.',
          qty: 6,
          unitPrice: 120000,
          discountPct: 5
        },
        {
          id: 'li-44-2',
          name: 'Editorial & Thought Leadership Engine',
          description: '4 long-form research articles, 2 customer case studies, and executive LinkedIn ghostwriting/month.',
          qty: 6,
          unitPrice: 95000,
          discountPct: 0
        },
        {
          id: 'li-44-3',
          name: 'Paid Social & Pipeline Attribution Ops',
          description: 'Campaign creative testing, retargeting loops, and monthly revenue-attribution reporting.',
          qty: 6,
          unitPrice: 65000,
          discountPct: 0
        }
      ],
      blockIds: ['blk-intro-velocity', 'blk-case-marketing-b2b', 'blk-sla-delivery', 'blk-pay-retainer'],
      telemetry: {
        views: 7,
        uniqueViewers: 3,
        avgReadMinutes: 6.8,
        lastViewedAt: '2026-12-27T04:15:00Z',
        lastViewer: 'Nisha Verma',
        topSection: 'Editorial & Thought Leadership',
        sentAt: '2026-12-19',
        signedAt: null,
        daysToSign: null,
        viewHistory: [
          { viewer: 'Nisha Verma', role: 'Head of Demand Gen', time: '5h ago', section: 'Investment Summary (2m 50s)' },
          { viewer: 'Devansh Kapoor', role: 'CMO', time: '2d ago', section: 'Northstar Case Study (3m 12s)' }
        ]
      }
    },
    {
      id: 'PL-2026-047',
      title: 'Zero-Trust IAM & Cloud Migration Programme',
      clientName: 'Deccan Logistics Corp',
      contactName: 'Rajesh Sundaram',
      contactTitle: 'Chief Information Security Officer',
      contactEmail: 'rajesh.s@deccanlogistics.in',
      clientGstin: '36AAACD5530H1Z2',
      industry: 'Enterprise IT',
      status: 'Sent',
      version: 'v1.0',
      quarter: 'Q4 2026',
      issuedDate: '2026-12-22',
      validUntil: '2027-01-31',
      preparedBy: 'Ananya Deshmukh, Principal Partner',
      paymentSchedule: '40% Kick-off / 40% Phase 2 / 20% Handover',
      applyGst: true,
      gstRate: 18,
      deliveryHours: 540,
      blendedCostPerHour: 2350,
      executiveSummary: 'Deccan Logistics operates 38 regional hubs and a legacy on-prem identity directory facing upcoming ISO 27001 surveillance audits. We will execute a zero-downtime migration to federated Zero-Trust IAM with automated SSO, role-based access reviews, and DPDP-aligned audit logging across 1,400 endpoints.',
      lineItems: [
        {
          id: 'li-47-1',
          name: 'Identity Architecture & Risk Assessment',
          description: 'Gap audit across Active Directory, ERP apps, and hub Wi-Fi authentication controls.',
          qty: 1,
          unitPrice: 750000,
          discountPct: 0
        },
        {
          id: 'li-47-2',
          name: 'Zero-Trust SSO & MFA Deployment',
          description: 'Federated rollout across 24 core SaaS/ERP applications and 1,400 field and corporate users.',
          qty: 1,
          unitPrice: 1280000,
          discountPct: 8
        },
        {
          id: 'li-47-3',
          name: 'DPDP Audit Logging & SOC Runbooks',
          description: 'Automated SIEM ingestion, quarterly access certification flows, and incident drills.',
          qty: 1,
          unitPrice: 440000,
          discountPct: 0
        }
      ],
      blockIds: ['blk-intro-strategy', 'blk-security-dpdp', 'blk-security-infosec', 'blk-sla-enterprise', 'blk-pay-milestone'],
      telemetry: {
        views: 1,
        uniqueViewers: 1,
        avgReadMinutes: 1.5,
        lastViewedAt: '2026-12-23T09:10:00Z',
        lastViewer: 'Rajesh Sundaram',
        topSection: 'Executive Summary',
        sentAt: '2026-12-22',
        signedAt: null,
        daysToSign: null,
        viewHistory: [
          { viewer: 'Rajesh Sundaram', role: 'CISO', time: '4d ago', section: 'Executive Summary (1m 30s)' }
        ]
      }
    },
    {
      id: 'PL-2026-036',
      title: 'Annual SaaS Customer Expansion Playbook',
      clientName: 'MetricLeaf Analytics',
      contactName: 'Tanvi Joshi',
      contactTitle: 'VP of Customer Success',
      contactEmail: 'tanvi@metricleaf.com',
      clientGstin: '24AABCM6621R1Z9',
      industry: 'SaaS',
      status: 'Signed',
      version: 'v1.1',
      quarter: 'Q3 2026',
      issuedDate: '2026-09-02',
      validUntil: '2026-09-30',
      preparedBy: 'Priya Menon, Director — B2B Growth',
      paymentSchedule: '50% Upfront / 50% Delivery',
      applyGst: true,
      gstRate: 18,
      deliveryHours: 160,
      blendedCostPerHour: 2000,
      executiveSummary: 'MetricLeaf sought to lift expansion revenue from existing mid-market accounts from 18% to 32% of new ARR. We delivered health-score playbooks, executive QBR templates, and multi-year renewal proposal packs ready for immediate CSM deployment.',
      lineItems: [
        {
          id: 'li-36-1',
          name: 'Expansion Signals & Health-Score Model',
          description: 'Product usage triggers mapped to upsell motions across 180 enterprise logos.',
          qty: 1,
          unitPrice: 390000,
          discountPct: 0
        },
        {
          id: 'li-36-2',
          name: 'Executive QBR & Renewal Proposal Kit',
          description: 'Modular ROI decks and automated renewal quote sheets for 12 CSMs.',
          qty: 1,
          unitPrice: 270000,
          discountPct: 0
        }
      ],
      blockIds: ['blk-intro-velocity', 'blk-case-fintech-saas', 'blk-pay-milestone'],
      telemetry: {
        views: 9,
        uniqueViewers: 3,
        avgReadMinutes: 7.4,
        lastViewedAt: '2026-09-09T11:30:00Z',
        lastViewer: 'Tanvi Joshi',
        topSection: 'Executive QBR Kit',
        sentAt: '2026-09-03',
        signedAt: '2026-09-10',
        daysToSign: 7,
        signatureMeta: {
          signerName: 'Tanvi Joshi',
          signerTitle: 'VP of Customer Success',
          auditHash: 'SHA256:4B12…F77C',
          timestamp: '2026-09-10 17:04 IST'
        },
        viewHistory: [
          { viewer: 'Tanvi Joshi', role: 'VP CS', time: 'Sep 10', section: 'Signed Agreement' }
        ]
      }
    },
    {
      id: 'PL-2026-031',
      title: 'Brand Narrative & Performance Retainer',
      clientName: 'HarbourWorks HR Tech',
      contactName: 'Sameer Khurana',
      contactTitle: 'Co-Founder & CEO',
      contactEmail: 'sameer@harbourworks.co',
      clientGstin: '27AAACH2209D1Z4',
      industry: 'Marketing Retainer',
      status: 'Signed',
      version: 'v1.0',
      quarter: 'Q2 2026',
      issuedDate: '2026-05-11',
      validUntil: '2026-06-05',
      preparedBy: 'Priya Menon, Director — B2B Growth',
      paymentSchedule: 'Quarterly Advance (Net 15)',
      applyGst: true,
      gstRate: 18,
      deliveryHours: 240,
      blendedCostPerHour: 1950,
      executiveSummary: 'Ahead of its product launch into enterprise manufacturing payroll, HarbourWorks retained our studio to sharpen category positioning, overhaul high-intent conversion pages, and run targeted outbound demand programmes across Mumbai and Pune.',
      lineItems: [
        {
          id: 'li-31-1',
          name: 'Category Positioning & Messaging Architecture',
          description: 'Founder narrative, battlecards, and website copy overhaul.',
          qty: 1,
          unitPrice: 310000,
          discountPct: 0
        },
        {
          id: 'li-31-2',
          name: 'Demand Gen Retainer (3 Months)',
          description: 'Paid acquisition, technical webinars, and SDR email/LinkedIn sequences.',
          qty: 3,
          unitPrice: 185000,
          discountPct: 5
        }
      ],
      blockIds: ['blk-case-marketing-b2b', 'blk-pay-retainer'],
      telemetry: {
        views: 8,
        uniqueViewers: 2,
        avgReadMinutes: 8.1,
        lastViewedAt: '2026-05-19T12:00:00Z',
        lastViewer: 'Sameer Khurana',
        topSection: 'Demand Gen Retainer',
        sentAt: '2026-05-12',
        signedAt: '2026-05-21',
        daysToSign: 9,
        signatureMeta: {
          signerName: 'Sameer Khurana',
          signerTitle: 'Co-Founder & CEO',
          auditHash: 'SHA256:9D2E…C40A',
          timestamp: '2026-05-21 11:48 IST'
        },
        viewHistory: [
          { viewer: 'Sameer Khurana', role: 'CEO', time: 'May 21', section: 'Signed Agreement' }
        ]
      }
    },
    {
      id: 'PL-2026-024',
      title: 'SAP S/4HANA Integration Advisory',
      clientName: 'Coromandel Agro Exports',
      contactName: 'Harishankar Nair',
      contactTitle: 'Group CIO',
      contactEmail: 'h.nair@coromandelagro.in',
      clientGstin: '33AAACC1982L1Z7',
      industry: 'Enterprise IT',
      status: 'Signed',
      version: 'v2.3',
      quarter: 'Q1 2026',
      issuedDate: '2026-02-04',
      validUntil: '2026-03-04',
      preparedBy: 'Siddharth Nair, Partner — Pricing Strategy',
      paymentSchedule: '40% Kick-off / 40% Phase 2 / 20% Go-Live',
      applyGst: true,
      gstRate: 18,
      deliveryHours: 320,
      blendedCostPerHour: 2500,
      executiveSummary: 'Comprehensive integration blueprint connecting Coromandel’s 14 warehouse management nodes to SAP S/4HANA with real-time customs documentation, automated invoice reconciliation, and executive margin visibility.',
      lineItems: [
        {
          id: 'li-24-1',
          name: 'ERP Middleware Blueprint & API Spec',
          description: 'Canonical data model, retry orchestration, and security review across 14 depots.',
          qty: 1,
          unitPrice: 890000,
          discountPct: 0
        },
        {
          id: 'li-24-2',
          name: 'Cutover Governance & UAT Management',
          description: 'Dedicated program lead for 10 weeks overseeing SI vendor SLAs and defect triage.',
          qty: 1,
          unitPrice: 680000,
          discountPct: 5
        }
      ],
      blockIds: ['blk-intro-strategy', 'blk-security-dpdp', 'blk-sla-enterprise', 'blk-pay-milestone'],
      telemetry: {
        views: 19,
        uniqueViewers: 6,
        avgReadMinutes: 12.6,
        lastViewedAt: '2026-02-26T15:20:00Z',
        lastViewer: 'Harishankar Nair',
        topSection: 'SLA & Governance',
        sentAt: '2026-02-05',
        signedAt: '2026-02-28',
        daysToSign: 23,
        signatureMeta: {
          signerName: 'Harishankar Nair',
          signerTitle: 'Group CIO',
          auditHash: 'SHA256:2A77…E19B',
          timestamp: '2026-02-28 16:02 IST'
        },
        viewHistory: [
          { viewer: 'Harishankar Nair', role: 'Group CIO', time: 'Feb 28', section: 'Signed Agreement' }
        ]
      }
    },
    {
      id: 'PL-2026-049',
      title: 'Post-Merger Operating Model Blueprint',
      clientName: 'Aarohan Capital Partners',
      contactName: 'Aditya Rao',
      contactTitle: 'Operating Partner',
      contactEmail: 'aditya@aarohancap.in',
      clientGstin: '27AAACA8873E1Z6',
      industry: 'Consulting',
      status: 'Draft',
      version: 'v0.4',
      quarter: 'Q4 2026',
      issuedDate: '2026-12-26',
      validUntil: '2027-01-25',
      preparedBy: 'Siddharth Nair, Partner — Pricing Strategy',
      paymentSchedule: '50% Upfront / 50% Final Readout',
      applyGst: true,
      gstRate: 18,
      deliveryHours: 290,
      blendedCostPerHour: 2450,
      executiveSummary: 'Draft advisory scope to harmonize commercial sales operations, pricing authority, and finance reporting across two recently acquired B2B industrial distribution portfolio companies within 100 days post-close.',
      lineItems: [
        {
          id: 'li-49-1',
          name: '100-Day Integration PMO & Synergy Map',
          description: 'Cross-entity revenue leakage diagnostics, org design, and KPI scorecard.',
          qty: 1,
          unitPrice: 920000,
          discountPct: 0
        },
        {
          id: 'li-49-2',
          name: 'Unified Sales & Contract Playbook',
          description: 'Consolidated SKU master, discount delegation matrix, and board reporting pack.',
          qty: 1,
          unitPrice: 460000,
          discountPct: 0
        }
      ],
      blockIds: ['blk-intro-strategy', 'blk-case-consulting-mfg', 'blk-pay-milestone'],
      telemetry: {
        views: 0,
        uniqueViewers: 0,
        avgReadMinutes: 0,
        lastViewedAt: null,
        lastViewer: null,
        topSection: '—',
        sentAt: null,
        signedAt: null,
        daysToSign: null,
        viewHistory: []
      }
    }
  ]
};
