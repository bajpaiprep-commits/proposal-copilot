/* ==========================================================================
   Pitchloom — AI Revenue Proposal & Deal Desk for IT Service Companies
   Interactive SPA with localStorage persistence, Split-Pane Live Builder,
   Margin & Effort Estimator, AI Summary Drafter, SVG Analytics & Pricing
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'pitchloom_workspace_v1';
  const SEED = window.PITCHLOOM_SEED;
  const INDUSTRIES = ['SaaS', 'Consulting', 'Marketing Retainer', 'Enterprise IT'];
  const BLOCK_CATEGORIES = [
    'Executive Intros',
    'Case Studies',
    'Security & DPDP Compliance',
    'Payment Terms',
    'SLAs'
  ];
  const STATUS_LIST = ['Draft', 'Sent', 'Viewed', 'Signed'];

  /* ---------- Utilities ---------- */

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function shortRelativeTime(iso) {
    if (!iso) return 'Never viewed';
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.max(1, Math.round(diffMs / 60000));
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 48) return `${hrs}h ago`;
    const days = Math.round(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return formatDate(iso);
  }

  function generateAuditHash() {
    const chars = '0123456789ABCDEF';
    let a = '';
    let b = '';
    for (let i = 0; i < 4; i++) {
      a += chars[Math.floor(Math.random() * 16)];
      b += chars[Math.floor(Math.random() * 16)];
    }
    return `SHA256:${a}…${b}`;
  }

  function formatMoney(amountInr, currency = state.currency) {
    const safe = Number.isFinite(Number(amountInr)) ? Number(amountInr) : 0;
    if (currency === 'USD') {
      const usd = Math.round(safe / SEED.commercialModel.fxRateUsdToInr);
      return '$' + usd.toLocaleString('en-US', { maximumFractionDigits: 0 });
    }
    return '₹' + Math.round(safe).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }

  function formatCompactMoney(amountInr, currency = state.currency) {
    const safe = Number(amountInr) || 0;
    if (currency === 'USD') {
      const usd = safe / SEED.commercialModel.fxRateUsdToInr;
      if (usd >= 1000000) return `$${(usd / 1000000).toFixed(1)}M`;
      if (usd >= 1000) return `$${Math.round(usd / 1000)}k`;
      return `$${Math.round(usd)}`;
    }
    if (safe >= 10000000) return `₹${(safe / 10000000).toFixed(2)} Cr`;
    if (safe >= 100000) return `₹${(safe / 100000).toFixed(1)} L`;
    if (safe >= 1000) return `₹${Math.round(safe / 1000)}k`;
    return `₹${Math.round(safe)}`;
  }

  function calcLineSubtotal(item) {
    const qty = Math.max(0, Number(item.qty) || 0);
    const price = Math.max(0, Number(item.unitPrice) || 0);
    const disc = Math.min(100, Math.max(0, Number(item.discountPct) || 0));
    const gross = qty * price;
    const discountAmount = gross * (disc / 100);
    return {
      gross,
      discountAmount,
      net: gross - discountAmount
    };
  }

  function calcProposalTotals(proposal) {
    let grossSubtotal = 0;
    let totalDiscount = 0;
    let netSubtotal = 0;
    (proposal.lineItems || []).forEach(item => {
      const res = calcLineSubtotal(item);
      grossSubtotal += res.gross;
      totalDiscount += res.discountAmount;
      netSubtotal += res.net;
    });
    const gstRate = proposal.applyGst ? (Number(proposal.gstRate) || 18) : 0;
    const gstAmount = Math.round(netSubtotal * (gstRate / 100));
    const grandTotal = Math.round(netSubtotal + gstAmount);
    return {
      grossSubtotal: Math.round(grossSubtotal),
      totalDiscount: Math.round(totalDiscount),
      netSubtotal: Math.round(netSubtotal),
      gstRate,
      gstAmount,
      grandTotal
    };
  }

  function calcProposalMargin(proposal) {
    const totals = calcProposalTotals(proposal);
    const seedMatch = SEED.proposals.find(sp => sp.id === proposal.id);
    const hours = Math.max(0, Number(
      proposal.deliveryHours !== undefined
        ? proposal.deliveryHours
        : (seedMatch ? seedMatch.deliveryHours : 160)
    ) || 0);
    const costPerHour = Math.max(0, Number(
      proposal.blendedCostPerHour !== undefined
        ? proposal.blendedCostPerHour
        : (seedMatch ? seedMatch.blendedCostPerHour : 2200)
    ) || 0);
    const deliveryCost = Math.round(hours * costPerHour);
    const netRevenue = totals.netSubtotal;
    const grossProfit = Math.round(netRevenue - deliveryCost);
    const marginPct = netRevenue > 0 ? (grossProfit / netRevenue) * 100 : 0;
    const statusClass = marginPct >= 40 ? 'is-healthy' : (marginPct >= 25 ? 'is-watch' : 'is-risk');
    return {
      hours,
      costPerHour,
      deliveryCost,
      netRevenue,
      grossProfit,
      marginPct,
      statusClass
    };
  }

  /* ---------- State & Persistence ---------- */

  function buildInitialState() {
    return {
      activeView: 'deal-room',
      currency: 'INR',
      activeProposalId: SEED.proposals[0].id,
      proposals: deepClone(SEED.proposals),
      blocks: deepClone(SEED.blocks),
      dealFilters: {
        search: '',
        status: 'All',
        industry: 'All',
        sort: 'recent'
      },
      blockFilters: {
        search: '',
        category: 'All'
      },
      studioMobileMode: 'edit',
      studioDirty: false,
      aiTone: 'Consultative',
      pricing: {
        seats: 5,
        monthlyProposals: 12,
        billingCycle: 'monthly',
        addons: {
          'clm-redlines': false,
          'e-signature': false,
          'sales-analytics': false
        }
      },
      trialEnrollment: null,
      lastSavedAt: new Date().toISOString()
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildInitialState();
      const parsed = JSON.parse(raw);
      const base = buildInitialState();
      const rawProposals = Array.isArray(parsed.proposals) && parsed.proposals.length ? parsed.proposals : base.proposals;
      const hydratedProposals = rawProposals.map(p => {
        const seedMatch = SEED.proposals.find(sp => sp.id === p.id);
        return {
          ...p,
          deliveryHours: p.deliveryHours !== undefined ? p.deliveryHours : (seedMatch ? seedMatch.deliveryHours : 160),
          blendedCostPerHour: p.blendedCostPerHour !== undefined ? p.blendedCostPerHour : (seedMatch ? seedMatch.blendedCostPerHour : 2200)
        };
      });
      return {
        ...base,
        ...parsed,
        dealFilters: { ...base.dealFilters, ...(parsed.dealFilters || {}) },
        blockFilters: { ...base.blockFilters, ...(parsed.blockFilters || {}) },
        pricing: {
          ...base.pricing,
          ...(parsed.pricing || {}),
          addons: { ...base.pricing.addons, ...((parsed.pricing && parsed.pricing.addons) || {}) }
        },
        proposals: hydratedProposals,
        blocks: Array.isArray(parsed.blocks) && parsed.blocks.length ? parsed.blocks : base.blocks
      };
    } catch (e) {
      return buildInitialState();
    }
  }

  let state = loadState();

  function saveState(silent = false) {
    state.lastSavedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Storage quota ignored gracefully
    }
    const statusEl = document.getElementById('footer-storage-status');
    if (statusEl) {
      const t = new Date(state.lastSavedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
      statusEl.textContent = `Saved locally · ${t}`;
    }
    if (!silent) {
      updateHeaderControls();
    }
  }

  function getActiveProposal() {
    let found = state.proposals.find(p => p.id === state.activeProposalId);
    if (!found && state.proposals.length > 0) {
      found = state.proposals[0];
      state.activeProposalId = found.id;
    }
    return found || null;
  }

  function showToast(message, variant = 'default') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const toast = document.createElement('div');
    toast.className = `toast${variant === 'sage' ? ' is-sage' : ''}`;
    toast.textContent = message;
    root.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg, 'sage'),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg, 'sage');
    } catch (e) {
      showToast('Copy failed — please copy manually');
    }
    ta.remove();
  }

  /* ---------- Header & Navigation ---------- */

  function updateHeaderControls() {
    document.querySelectorAll('[data-view]').forEach(btn => {
      const isActive = btn.getAttribute('data-view') === state.activeView;
      btn.classList.toggle('is-active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    const inrBtn = document.getElementById('btn-global-inr');
    const usdBtn = document.getElementById('btn-global-usd');
    if (inrBtn && usdBtn) {
      inrBtn.classList.toggle('is-active', state.currency === 'INR');
      usdBtn.classList.toggle('is-active', state.currency === 'USD');
    }

    const trialBtn = document.getElementById('btn-header-trial');
    if (trialBtn) {
      if (state.trialEnrollment) {
        trialBtn.textContent = 'Trial Active';
        trialBtn.classList.remove('btn-primary');
        trialBtn.classList.add('btn-sage');
      } else {
        trialBtn.textContent = state.currency === 'USD'
          ? `Start ${formatMoney(SEED.commercialModel.trial.priceInr, 'USD')} Trial`
          : 'Start ₹15k Trial';
        trialBtn.classList.add('btn-primary');
        trialBtn.classList.remove('btn-sage');
      }
    }
  }

  function navigateTo(viewName, options = {}) {
    state.activeView = viewName;
    if (options.proposalId) {
      state.activeProposalId = options.proposalId;
      state.studioDirty = false;
    }
    saveState(true);
    updateHeaderControls();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---------- Modal System ---------- */

  function openModal(title, bodyHtml, footerHtml, onMount) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop"></div>
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="active-modal-title">
        <div class="modal-header">
          <h2 class="modal-title" id="active-modal-title">${escapeHtml(title)}</h2>
          <button type="button" class="modal-close" id="modal-close-btn" aria-label="Close modal">&times;</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    `;
    root.hidden = false;
    document.body.style.overflow = 'hidden';

    const closeBtn = document.getElementById('modal-close-btn');
    const backdrop = document.getElementById('modal-backdrop');
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    if (typeof onMount === 'function') {
      onMount(root);
    }

    const firstInput = root.querySelector('input, select, textarea');
    if (firstInput) setTimeout(() => firstInput.focus(), 40);
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.hidden = true;
    root.innerHTML = '';
    document.body.style.overflow = '';
  }

  function openConfirmModal(title, message, confirmLabel, onConfirm, isDanger = false) {
    openModal(
      title,
      `<p style="color:var(--ink-secondary);line-height:1.6;">${escapeHtml(message)}</p>`,
      `
        <button type="button" class="btn btn-secondary" id="confirm-cancel-btn">Cancel</button>
        <button type="button" class="btn ${isDanger ? 'btn-primary' : 'btn-dark'}" id="confirm-ok-btn">${escapeHtml(confirmLabel)}</button>
      `,
      () => {
        document.getElementById('confirm-cancel-btn').addEventListener('click', closeModal);
        document.getElementById('confirm-ok-btn').addEventListener('click', () => {
          closeModal();
          onConfirm();
        });
      }
    );
  }

  /* ---------- AI Summary Generator ---------- */

  function synthesizeExecutiveSummary(proposal, tone) {
    const client = proposal.clientName || 'the client';
    const title = proposal.title || 'this strategic programme';
    const industry = proposal.industry || 'B2B';
    const totals = calcProposalTotals(proposal);
    const totalStr = formatMoney(totals.grandTotal, 'INR');
    const itemNames = (proposal.lineItems || [])
      .map(i => i.name.trim())
      .filter(Boolean)
      .slice(0, 3);
    const scopeList = itemNames.length
      ? itemNames.join(', ')
      : 'discovery architecture, tailored implementation, and executive handover';

    const industryHooks = {
      'SaaS': `as ${client} scales enterprise pipeline velocity and standardizes commercial hand-offs across sales pods`,
      'Consulting': `as ${client} sharpens commercial discipline, margin protection, and repeatable executive positioning`,
      'Marketing Retainer': `as ${client} converts brand authority into measurable SQL velocity and CFO-ready pipeline attribution`,
      'Enterprise IT': `as ${client} modernizes mission-critical infrastructure with zero operational downtime and strict audit readiness`
    };
    const hook = industryHooks[industry] || `as ${client} accelerates revenue execution`;

    if (tone === 'ROI-Focused') {
      return `To protect margin and accelerate time-to-value ${hook}, this proposal outlines a ${title} engagement totaling ${totalStr}${proposal.applyGst ? ' (inclusive of 18% GST)' : ''}. Execution centers on ${scopeList}. Teams using Pitchloom's structured deal room approach routinely reduce proposal turnaround by 60–70%, shorten sign-off cycles, and eliminate ad-hoc discounting—creating a clear payback horizon within the first two closed cycles following launch.`;
    }

    if (tone === 'Executive Brief') {
      return `${client} engaged our studio to deliver ${title}. Total investment is ${totalStr}${proposal.applyGst ? ' (incl. GST)' : ''}, structured under ${proposal.paymentSchedule || 'agreed milestone terms'}. Core workstreams cover ${scopeList}. Deliverables are senior-led, backed by clear SLA governance and DPDP-compliant data controls, with full readiness targeted within the agreed validity window ending ${formatDate(proposal.validUntil)}.`;
    }

    return `This tailored brief outlines our recommended approach for ${title} with ${client}—designed ${hook}. Rather than prescribing generic playbooks, we combine senior advisory rigor with modular execution across ${scopeList}. Every deliverable is formatted for stakeholder clarity, pricing transparency (${totalStr}${proposal.applyGst ? ' incl. 18% GST' : ''}), and measurable adoption—enabling ${client}'s leadership to move smoothly from commercial alignment to measurable outcomes.`;
  }

  /* ---------- View 1: Deal Room ---------- */

  function computeDealMetrics() {
    const proposals = state.proposals;
    const signed = proposals.filter(p => p.status === 'Signed');
    const open = proposals.filter(p => p.status !== 'Signed');
    const decidedOrSent = proposals.filter(p => p.status === 'Sent' || p.status === 'Viewed' || p.status === 'Signed');

    const winRate = decidedOrSent.length ? Math.round((signed.length / decidedOrSent.length) * 100) : 0;
    const openPipeline = open.reduce((sum, p) => sum + calcProposalTotals(p).grandTotal, 0);
    const wonRevenue = signed.reduce((sum, p) => sum + calcProposalTotals(p).grandTotal, 0);
    const signedWithDays = signed.filter(p => Number(p.telemetry && p.telemetry.daysToSign) > 0);
    const avgDays = signedWithDays.length
      ? Math.round(signedWithDays.reduce((sum, p) => sum + Number(p.telemetry.daysToSign), 0) / signedWithDays.length)
      : 0;
    const viewedNotSigned = proposals
      .filter(p => p.status === 'Viewed')
      .sort((a, b) => (b.telemetry.views || 0) - (a.telemetry.views || 0));

    return {
      totalCount: proposals.length,
      signedCount: signed.length,
      openCount: open.length,
      winRate,
      openPipeline,
      wonRevenue,
      avgDays,
      viewedNotSigned
    };
  }

  function getFilteredProposals() {
    const { search, status, industry, sort } = state.dealFilters;
    const q = search.trim().toLowerCase();

    let list = state.proposals.filter(p => {
      if (status !== 'All' && p.status !== status) return false;
      if (industry !== 'All' && p.industry !== industry) return false;
      if (q) {
        const hay = `${p.id} ${p.title} ${p.clientName} ${p.contactName} ${p.industry}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = [...list];
    if (sort === 'value-desc') {
      list.sort((a, b) => calcProposalTotals(b).grandTotal - calcProposalTotals(a).grandTotal);
    } else if (sort === 'views-desc') {
      list.sort((a, b) => ((b.telemetry && b.telemetry.views) || 0) - ((a.telemetry && a.telemetry.views) || 0));
    } else if (sort === 'valid-asc') {
      list.sort((a, b) => String(a.validUntil || '9999').localeCompare(String(b.validUntil || '9999')));
    } else {
      list.sort((a, b) => String(b.issuedDate || '').localeCompare(String(a.issuedDate || '')));
    }
    return list;
  }

  function renderDealRoom(main) {
    const metrics = computeDealMetrics();
    const filtered = getFilteredProposals();
    const counts = { All: state.proposals.length };
    STATUS_LIST.forEach(s => {
      counts[s] = state.proposals.filter(p => p.status === s).length;
    });

    const trialBanner = state.trialEnrollment
      ? `
        <div class="trial-enrolled-bar" id="trial-active-banner">
          <div>
            <strong>Paid Proposal Trial Active</strong> — ${escapeHtml(state.trialEnrollment.companyName)} ·
            <span class="mono">${Math.min(3, counts.Sent + counts.Viewed + counts.Signed)} / 3</span> live proposals sent · Kickoff ${escapeHtml(formatDate(state.trialEnrollment.startDate))}
          </div>
          <button type="button" class="btn btn-secondary btn-xs" id="btn-banner-pricing">Manage Plan</button>
        </div>
      `
      : '';

    const nudgesHtml = metrics.viewedNotSigned.length
      ? `
        <section class="nudge-band" aria-label="Viewed not signed follow-up nudges">
          <div class="nudge-header">
            <h2 class="nudge-title">Viewed, not yet signed — follow-up cues</h2>
            <span class="nudge-count">${metrics.viewedNotSigned.length} high-intent ${metrics.viewedNotSigned.length === 1 ? 'deal' : 'deals'}</span>
          </div>
          <div class="nudge-list">
            ${metrics.viewedNotSigned.map(p => {
              const t = p.telemetry || {};
              return `
                <div class="nudge-row">
                  <div class="nudge-info">
                    <div class="nudge-deal">${escapeHtml(p.clientName)} — ${escapeHtml(p.title)}</div>
                    <div class="nudge-detail">
                      <span class="mono">${escapeHtml(p.id)}</span> · ${t.views || 0} opens across ${t.uniqueViewers || 1} viewers · Last seen ${escapeHtml(shortRelativeTime(t.lastViewedAt))} by ${escapeHtml(t.lastViewer || p.contactName)} (focused on <strong>${escapeHtml(t.topSection || 'Pricing')}</strong>)
                    </div>
                  </div>
                  <div class="nudge-actions">
                    <button type="button" class="btn btn-secondary btn-xs" data-nudge-copy="${escapeHtml(p.id)}">Copy Follow-Up</button>
                    <button type="button" class="btn btn-dark btn-xs" data-open-studio="${escapeHtml(p.id)}">Open Studio</button>
                    <button type="button" class="btn btn-sage btn-xs" data-mark-signed="${escapeHtml(p.id)}">Mark Signed</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `
      : '';

    main.innerHTML = `
      <div class="view-header">
        <div>
          <div class="view-eyebrow">Active Workspace · IT Services Deal Desk</div>
          <h1 class="view-title">Deal Room</h1>
          <p class="view-subtitle">Turn discovery into scoped, margin-aware proposals—with approved case studies, pricing packages, buyer reading telemetry, and CRM-to-contract handoff.</p>
          <span class="demo-note-inline">Interactive demo · Sample data, telemetry &amp; acceptance stamps are simulated locally in your browser (localStorage).</span>
        </div>
        <div class="view-header-actions">
          <button type="button" class="btn btn-secondary" id="btn-dealroom-analytics">Pipeline Analytics</button>
          <button type="button" class="btn btn-primary" id="btn-new-proposal">+ New Proposal</button>
        </div>
      </div>

      <div class="commercial-strip" aria-label="Pitchloom commercial model overview">
        <div class="commercial-strip-item">
          <span class="strip-label">Initial Sales Model</span>
          <span class="strip-value">Paid proposal trial · <span class="mono">${formatMoney(15000)}</span> / trial</span>
          <span class="strip-desc">3 live discovery-to-proposal deals with effort &amp; margin checks</span>
        </div>
        <div class="commercial-strip-item">
          <span class="strip-label">Recurring Model</span>
          <span class="strip-value">Monthly team plan · <span class="mono">${formatMoney(18000)}</span> / mo</span>
          <span class="strip-desc">5 seats, approved case studies, pricing tiers &amp; scope blocks</span>
        </div>
        <div class="commercial-strip-item">
          <span class="strip-label">Expansion &amp; Bundling</span>
          <span class="strip-value">CRM, contract &amp; BidLedger handoff</span>
          <span class="strip-desc">E-signatures, redlines, approvals &amp; deal velocity analytics</span>
        </div>
      </div>

      ${trialBanner}

      <section class="kpi-strip" aria-label="Key deal metrics">
        <div class="kpi-cell">
          <div class="kpi-label">Win Rate</div>
          <div class="kpi-value is-sage">${metrics.winRate}%</div>
          <div class="kpi-meta">${metrics.signedCount} won of ${state.proposals.filter(p => p.status !== 'Draft').length} sent</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Open Pipeline Value</div>
          <div class="kpi-value">${formatCompactMoney(metrics.openPipeline)}</div>
          <div class="kpi-meta">${metrics.openCount} active proposals (incl. GST)</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Avg Time to Sign</div>
          <div class="kpi-value">${metrics.avgDays || '—'}<span style="font-size:18px;font-family:var(--font-sans);color:var(--ink-secondary);margin-left:4px;">days</span></div>
          <div class="kpi-meta">From sent to executed seal</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Won Revenue (FY 2026)</div>
          <div class="kpi-value">${formatCompactMoney(metrics.wonRevenue)}</div>
          <div class="kpi-meta">${metrics.signedCount} signed engagements</div>
        </div>
      </section>

      ${nudgesHtml}

      <section aria-label="Proposals ledger">
        <div class="toolbar">
          <div class="filter-tabs" role="tablist" aria-label="Filter proposals by status">
            ${['All', ...STATUS_LIST].map(st => `
              <button type="button" role="tab" aria-selected="${state.dealFilters.status === st}" class="filter-tab${state.dealFilters.status === st ? ' is-active' : ''}" data-status-tab="${st}" id="tab-status-${st.toLowerCase()}">
                ${st} <span class="tab-count">${counts[st] || 0}</span>
              </button>
            `).join('')}
          </div>

          <div class="toolbar-controls">
            <div class="search-wrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7"></circle><line x1="20" y1="20" x2="16.2" y2="16.2"></line>
              </svg>
              <input type="search" id="deal-search-input" class="search-input" placeholder="Search client, title, deal ID…" value="${escapeHtml(state.dealFilters.search)}" aria-label="Search proposals" />
            </div>

            <select id="deal-industry-filter" class="select-input" aria-label="Filter by industry">
              <option value="All">All Industries</option>
              ${INDUSTRIES.map(ind => `<option value="${ind}"${state.dealFilters.industry === ind ? ' selected' : ''}>${ind}</option>`).join('')}
            </select>

            <select id="deal-sort-select" class="select-input" aria-label="Sort proposals">
              <option value="recent"${state.dealFilters.sort === 'recent' ? ' selected' : ''}>Newest Issued</option>
              <option value="value-desc"${state.dealFilters.sort === 'value-desc' ? ' selected' : ''}>Highest Value</option>
              <option value="views-desc"${state.dealFilters.sort === 'views-desc' ? ' selected' : ''}>Most Viewed</option>
              <option value="valid-asc"${state.dealFilters.sort === 'valid-asc' ? ' selected' : ''}>Expiring Soonest</option>
            </select>
          </div>
        </div>

        <div class="ledger-wrap">
          ${filtered.length === 0 ? `
            <div class="empty-state">
              <h3>No matching proposals</h3>
              <p>Try clearing your filters or create a fresh tailored proposal in the studio.</p>
              <button type="button" class="btn btn-primary btn-sm" style="margin-top:14px;" id="btn-empty-new-prop">+ Create Proposal</button>
            </div>
          ` : `
            <table class="ledger-table">
              <thead>
                <tr>
                  <th>Deal ID</th>
                  <th>Client &amp; Proposal</th>
                  <th>Industry</th>
                  <th>Status</th>
                  <th class="text-right">Value</th>
                  <th>Telemetry</th>
                  <th>Valid Until</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(p => {
                  const totals = calcProposalTotals(p);
                  const t = p.telemetry || {};
                  const statusClass = `status-${p.status.toLowerCase()}`;
                  return `
                    <tr>
                      <td class="deal-id-cell">
                        <div>${escapeHtml(p.id)}</div>
                        <div class="deal-sub-mono">${escapeHtml(p.version)}</div>
                      </td>
                      <td>
                        <button type="button" class="deal-title-btn" data-open-studio="${escapeHtml(p.id)}">${escapeHtml(p.title)}</button>
                        <div class="deal-client">${escapeHtml(p.clientName)} · ${escapeHtml(p.contactName)}</div>
                      </td>
                      <td style="font-size:13px;color:var(--ink-secondary);white-space:nowrap;">${escapeHtml(p.industry)}</td>
                      <td><span class="status-badge ${statusClass}">${escapeHtml(p.status)}</span></td>
                      <td class="text-right">
                        <div class="deal-value">${formatMoney(totals.grandTotal)}</div>
                        <div class="deal-sub-mono">${p.applyGst ? 'incl. GST' : 'no GST'}</div>
                      </td>
                      <td class="telemetry-cell">
                        ${p.status === 'Draft' ? '<span style="color:var(--ink-muted);">Not sent</span>' : `
                          <div><strong class="mono">${t.views || 0}</strong> views · ${t.avgReadMinutes || 0}m read</div>
                          <div class="deal-sub-mono">${escapeHtml(shortRelativeTime(t.lastViewedAt))}</div>
                        `}
                      </td>
                      <td class="deal-id-cell">${escapeHtml(formatDate(p.validUntil))}</td>
                      <td>
                        <div class="row-actions">
                          <button type="button" class="btn btn-secondary btn-xs" data-open-studio="${escapeHtml(p.id)}">Open</button>
                          <button type="button" class="btn btn-ghost btn-xs" data-duplicate-prop="${escapeHtml(p.id)}" title="Duplicate proposal">Copy</button>
                          ${p.status === 'Draft' ? `<button type="button" class="btn btn-ghost btn-xs" data-mark-sent="${escapeHtml(p.id)}">Mark Sent</button>` : ''}
                          ${p.status === 'Sent' || p.status === 'Viewed' ? `<button type="button" class="btn btn-ghost btn-xs" style="color:var(--sage);" data-mark-signed="${escapeHtml(p.id)}">Mark Signed</button>` : ''}
                          <button type="button" class="btn btn-danger-ghost btn-xs" data-delete-prop="${escapeHtml(p.id)}" aria-label="Delete ${escapeHtml(p.title)}">Delete</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          `}
        </div>
      </section>
    `;

    // Bind Deal Room listeners
    const btnNew = document.getElementById('btn-new-proposal');
    if (btnNew) btnNew.addEventListener('click', openNewProposalModal);
    const btnEmptyNew = document.getElementById('btn-empty-new-prop');
    if (btnEmptyNew) btnEmptyNew.addEventListener('click', openNewProposalModal);
    const btnAnalytics = document.getElementById('btn-dealroom-analytics');
    if (btnAnalytics) btnAnalytics.addEventListener('click', () => navigateTo('analytics'));
    const btnBannerPricing = document.getElementById('btn-banner-pricing');
    if (btnBannerPricing) btnBannerPricing.addEventListener('click', () => navigateTo('pricing'));

    main.querySelectorAll('[data-status-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.dealFilters.status = btn.getAttribute('data-status-tab');
        saveState(true);
        renderDealRoom(main);
      });
    });

    const searchInput = document.getElementById('deal-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', e => {
        state.dealFilters.search = e.target.value;
        const caret = e.target.selectionStart;
        renderDealRoom(main);
        const refocused = document.getElementById('deal-search-input');
        if (refocused) {
          refocused.focus();
          refocused.setSelectionRange(caret, caret);
        }
      });
    }

    const indSelect = document.getElementById('deal-industry-filter');
    if (indSelect) {
      indSelect.addEventListener('change', e => {
        state.dealFilters.industry = e.target.value;
        saveState(true);
        renderDealRoom(main);
      });
    }

    const sortSelect = document.getElementById('deal-sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', e => {
        state.dealFilters.sort = e.target.value;
        saveState(true);
        renderDealRoom(main);
      });
    }

    bindDealActionButtons(main);
  }

  function bindDealActionButtons(container) {
    container.querySelectorAll('[data-open-studio]').forEach(btn => {
      btn.addEventListener('click', () => {
        navigateTo('studio', { proposalId: btn.getAttribute('data-open-studio') });
      });
    });

    container.querySelectorAll('[data-duplicate-prop]').forEach(btn => {
      btn.addEventListener('click', () => duplicateProposal(btn.getAttribute('data-duplicate-prop')));
    });

    container.querySelectorAll('[data-mark-sent]').forEach(btn => {
      btn.addEventListener('click', () => markProposalSent(btn.getAttribute('data-mark-sent')));
    });

    container.querySelectorAll('[data-mark-signed]').forEach(btn => {
      btn.addEventListener('click', () => markProposalSigned(btn.getAttribute('data-mark-signed')));
    });

    container.querySelectorAll('[data-delete-prop]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete-prop');
        const prop = state.proposals.find(p => p.id === id);
        if (!prop) return;
        openConfirmModal(
          'Delete Proposal',
          `Remove "${prop.title}" for ${prop.clientName} (${prop.id}) from the Deal Room? This updates local workspace storage immediately.`,
          'Delete Proposal',
          () => {
            state.proposals = state.proposals.filter(p => p.id !== id);
            if (state.activeProposalId === id) {
              state.activeProposalId = state.proposals[0] ? state.proposals[0].id : null;
            }
            saveState();
            showToast(`Deleted ${prop.id}`);
            renderCurrentView();
          },
          true
        );
      });
    });

    container.querySelectorAll('[data-nudge-copy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = state.proposals.find(item => item.id === btn.getAttribute('data-nudge-copy'));
        if (!p) return;
        const totals = calcProposalTotals(p);
        const note = `Hi ${p.contactName.split(' ')[0]},\n\nFollowing up briefly on the ${p.title} proposal (${p.id}, ${formatMoney(totals.grandTotal)}${p.applyGst ? ' incl. GST' : ''}). I noticed your team spent time reviewing ${p.telemetry.topSection || 'the investment summary'}—happy to walk through any questions on scope, DPDP compliance, or payment milestones on a quick 15-minute call this week.\n\nWarm regards,\n${p.preparedBy.split(',')[0]}`;
        copyToClipboard(note, `Copied follow-up note for ${p.clientName}`);
      });
    });
  }

  function duplicateProposal(id) {
    const src = state.proposals.find(p => p.id === id);
    if (!src) return;
    const copy = deepClone(src);
    const nextNum = 50 + state.proposals.length + Math.floor(Math.random() * 9);
    copy.id = `PL-2026-0${nextNum}`;
    copy.title = `${src.title} (Copy)`;
    copy.status = 'Draft';
    copy.version = 'v1.0';
    copy.issuedDate = new Date().toISOString().slice(0, 10);
    copy.telemetry = {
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
    };
    copy.lineItems = copy.lineItems.map(li => ({ ...li, id: uid('li') }));
    state.proposals.unshift(copy);
    state.activeProposalId = copy.id;
    saveState();
    showToast(`Duplicated as ${copy.id}`, 'sage');
    renderCurrentView();
  }

  function markProposalSent(id) {
    const p = state.proposals.find(item => item.id === id);
    if (!p) return;
    p.status = 'Sent';
    p.telemetry = p.telemetry || {};
    p.telemetry.sentAt = new Date().toISOString().slice(0, 10);
    saveState();
    showToast(`${p.id} marked as Sent`, 'sage');
    renderCurrentView();
  }

  function markProposalSigned(id) {
    const p = state.proposals.find(item => item.id === id);
    if (!p) return;
    const today = new Date().toISOString().slice(0, 10);
    p.status = 'Signed';
    p.telemetry = p.telemetry || {};
    const sentDate = p.telemetry.sentAt || p.issuedDate || today;
    const diffDays = Math.max(1, Math.round((new Date(today) - new Date(sentDate)) / 86400000));
    p.telemetry.signedAt = today;
    p.telemetry.daysToSign = p.telemetry.daysToSign || diffDays;
    p.telemetry.views = Math.max(p.telemetry.views || 0, 1);
    p.telemetry.lastViewedAt = new Date().toISOString();
    p.telemetry.lastViewer = p.contactName;
    p.telemetry.signatureMeta = {
      signerName: p.contactName || 'Authorized Signatory',
      signerTitle: p.contactTitle || 'Executive Sponsor',
      auditHash: generateAuditHash(),
      timestamp: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' IST'
    };
    saveState();
    showToast(`${p.clientName} proposal signed!`, 'sage');
    renderCurrentView();
  }

  function openNewProposalModal() {
    const defaultValid = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    openModal(
      'Create New Proposal',
      `
        <form id="new-proposal-form" class="field-grid">
          <div class="field field-full">
            <label for="np-title">Project Title</label>
            <input type="text" id="np-title" class="text-input" placeholder="e.g. Enterprise RevOps & Deal Room Deployment" required />
          </div>
          <div class="field">
            <label for="np-client">Client Name</label>
            <input type="text" id="np-client" class="text-input" placeholder="e.g. Kaveri Logistics Pvt Ltd" required />
          </div>
          <div class="field">
            <label for="np-industry">Industry</label>
            <select id="np-industry" class="select-input">
              ${INDUSTRIES.map(i => `<option value="${i}">${i}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="np-contact">Primary Contact</label>
            <input type="text" id="np-contact" class="text-input" placeholder="e.g. Arjun Mehta" required />
          </div>
          <div class="field">
            <label for="np-email">Contact Email</label>
            <input type="email" id="np-email" class="text-input" placeholder="arjun@company.in" />
          </div>
          <div class="field">
            <label for="np-valid">Valid Until</label>
            <input type="date" id="np-valid" class="text-input" value="${defaultValid}" />
          </div>
          <div class="field">
            <label for="np-template">Starter Scope</label>
            <select id="np-template" class="select-input">
              <option value="standard">Tailored B2B Starter (3 line items)</option>
              <option value="trial">Paid Proposal Trial (₹15,000)</option>
              <option value="blank">Blank Canvas</option>
            </select>
          </div>
        </form>
      `,
      `
        <button type="button" class="btn btn-secondary" id="np-cancel">Cancel</button>
        <button type="button" class="btn btn-primary" id="np-create">Create &amp; Open in Studio</button>
      `,
      () => {
        document.getElementById('np-cancel').addEventListener('click', closeModal);
        document.getElementById('np-create').addEventListener('click', () => {
          const title = document.getElementById('np-title').value.trim();
          const client = document.getElementById('np-client').value.trim();
          const industry = document.getElementById('np-industry').value;
          const contact = document.getElementById('np-contact').value.trim() || 'Executive Sponsor';
          const email = document.getElementById('np-email').value.trim() || 'sponsor@client.in';
          const validUntil = document.getElementById('np-valid').value || defaultValid;
          const tpl = document.getElementById('np-template').value;

          if (!title || !client) {
            showToast('Please enter both Project Title and Client Name.');
            return;
          }

          let lineItems = [];
          let blockIds = ['blk-intro-velocity', 'blk-security-dpdp', 'blk-pay-milestone'];
          if (tpl === 'standard') {
            lineItems = [
              { id: uid('li'), name: 'Discovery & Architecture Blueprint', description: 'Stakeholder workshops, workflow audit, and executive success metrics.', qty: 1, unitPrice: 280000, discountPct: 0 },
              { id: uid('li'), name: 'Core Implementation & Tailored Assets', description: 'Design, build, and QA of modular deliverables ready for deployment.', qty: 1, unitPrice: 420000, discountPct: 5 },
              { id: uid('li'), name: 'Team Enablement & Handover', description: 'Live training workshops, documentation, and 30-day hypercare.', qty: 1, unitPrice: 120000, discountPct: 0 }
            ];
          } else if (tpl === 'trial') {
            lineItems = [
              { id: uid('li'), name: 'Pitchloom Paid Proposal Trial', description: 'Up to 3 live tailored proposals with deal room hosting, view telemetry, and AI drafting.', qty: 1, unitPrice: 15000, discountPct: 0 }
            ];
          } else {
            lineItems = [
              { id: uid('li'), name: 'Engagement Workstream 01', description: 'Add deliverable scope and pricing.', qty: 1, unitPrice: 100000, discountPct: 0 }
            ];
          }

          const newId = `PL-2026-0${50 + state.proposals.length + Math.floor(Math.random() * 8)}`;
          const newProp = {
            id: newId,
            title,
            clientName: client,
            contactName: contact,
            contactTitle: 'Decision Maker',
            contactEmail: email,
            clientGstin: '',
            industry,
            status: 'Draft',
            version: 'v1.0',
            quarter: 'Q4 2026',
            issuedDate: new Date().toISOString().slice(0, 10),
            validUntil,
            preparedBy: SEED.studioProfile.preparedByDefault,
            paymentSchedule: tpl === 'trial' ? '100% Upfront upon Activation' : '40% Kick-off / 40% Phase 2 / 20% Handover',
            applyGst: true,
            gstRate: 18,
            deliveryHours: tpl === 'standard' ? 210 : (tpl === 'trial' ? 8 : 40),
            blendedCostPerHour: tpl === 'trial' ? 1200 : 2100,
            executiveSummary: '',
            lineItems,
            blockIds: blockIds.filter(id => state.blocks.some(b => b.id === id)),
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
          };
          newProp.executiveSummary = synthesizeExecutiveSummary(newProp, 'Consultative');

          state.proposals.unshift(newProp);
          closeModal();
          showToast(`Created ${newId} — opened in Studio`, 'sage');
          navigateTo('studio', { proposalId: newId });
        });
      }
    );
  }

  /* ---------- View 2: Proposal Studio (Split-Pane Live Builder) ---------- */

  function buildProposalPaperHtml(p) {
    const totals = calcProposalTotals(p);
    const includedBlocks = (p.blockIds || [])
      .map(id => state.blocks.find(b => b.id === id))
      .filter(Boolean);
    const statusClass = `status-${(p.status || 'Draft').toLowerCase()}`;
    const isSigned = p.status === 'Signed';
    const sig = (p.telemetry && p.telemetry.signatureMeta) || null;

    return `
      <div class="paper-masthead">
        <div>
          <div class="paper-brand">Pitchloom<span>.</span></div>
          <div class="paper-brand-sub">${escapeHtml(SEED.studioProfile.tagline)}</div>
          <div class="paper-brand-sub mono" style="font-size:10px;margin-top:4px;">GSTIN: ${escapeHtml(SEED.studioProfile.gstin)}</div>
        </div>
        <div class="paper-doc-meta">
          <div class="paper-doc-label">Proposal Brief</div>
          <div class="paper-deal-id">${escapeHtml(p.id)} · ${escapeHtml(p.version || 'v1.0')}</div>
          <div style="margin-top:8px;">
            <span class="status-badge ${statusClass}">${escapeHtml(p.status || 'Draft')}</span>
          </div>
        </div>
      </div>

      <div class="paper-title-block">
        <div class="paper-industry-tag">${escapeHtml(p.industry || 'B2B Advisory')} · Confidential</div>
        <h2 class="paper-title">${escapeHtml(p.title || 'Untitled Proposal')}</h2>

        <div class="paper-parties">
          <div>
            <div class="paper-party-label">Prepared For</div>
            <div class="paper-party-name">${escapeHtml(p.clientName || 'Client Organization')}</div>
            <div class="paper-party-detail">${escapeHtml(p.contactName || '—')}${p.contactTitle ? `, ${escapeHtml(p.contactTitle)}` : ''}</div>
            <div class="paper-party-detail">${escapeHtml(p.contactEmail || '')}</div>
            ${p.clientGstin ? `<div class="paper-party-detail mono" style="font-size:10.5px;">GSTIN: ${escapeHtml(p.clientGstin)}</div>` : ''}
          </div>
          <div>
            <div class="paper-party-label">Prepared By</div>
            <div class="paper-party-name">${escapeHtml(SEED.studioProfile.name)}</div>
            <div class="paper-party-detail">${escapeHtml(p.preparedBy || SEED.studioProfile.preparedByDefault)}</div>
            <div class="paper-party-detail">${escapeHtml(SEED.studioProfile.email)}</div>
          </div>
          <div>
            <div class="paper-party-label">Schedule</div>
            <div class="paper-party-detail"><strong style="color:var(--ink-primary);">Issued:</strong> ${escapeHtml(formatDate(p.issuedDate))}</div>
            <div class="paper-party-detail"><strong style="color:var(--ink-primary);">Valid Until:</strong> ${escapeHtml(formatDate(p.validUntil))}</div>
            <div class="paper-party-detail"><strong style="color:var(--ink-primary);">Quarter:</strong> <span class="mono">${escapeHtml(p.quarter || 'Q4 2026')}</span></div>
          </div>
        </div>
      </div>

      <div class="paper-section">
        <div class="paper-section-num">Section 01</div>
        <h3 class="paper-section-heading">Executive Summary</h3>
        <p class="paper-prose">${escapeHtml(p.executiveSummary || 'Add an executive summary or click “Draft with AI” in the editor to generate a tailored narrative.')}</p>
      </div>

      <div class="paper-section">
        <div class="paper-section-num">Section 02</div>
        <h3 class="paper-section-heading">Scope of Work &amp; Investment Summary</h3>

        <table class="paper-table">
          <thead>
            <tr>
              <th>Deliverable / Workstream</th>
              <th class="num">Qty</th>
              <th class="num">Unit Rate</th>
              <th class="num">Disc.</th>
              <th class="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${(p.lineItems || []).length === 0 ? `
              <tr><td colspan="5" style="color:var(--ink-muted);text-align:center;padding:20px 0;">No deliverables added yet.</td></tr>
            ` : (p.lineItems || []).map(item => {
              const calc = calcLineSubtotal(item);
              return `
                <tr>
                  <td>
                    <div class="paper-item-name">${escapeHtml(item.name || 'Line item')}</div>
                    ${item.description ? `<div class="paper-item-desc">${escapeHtml(item.description)}</div>` : ''}
                  </td>
                  <td class="num">${Number(item.qty) || 0}</td>
                  <td class="num">${formatMoney(item.unitPrice)}</td>
                  <td class="num">${Number(item.discountPct) ? `${Number(item.discountPct)}%` : '—'}</td>
                  <td class="num" style="font-weight:500;">${formatMoney(calc.net)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div class="paper-totals">
          <div class="paper-total-row">
            <span>Gross Subtotal</span>
            <span class="mono">${formatMoney(totals.grossSubtotal)}</span>
          </div>
          ${totals.totalDiscount > 0 ? `
            <div class="paper-total-row">
              <span>Discount Savings</span>
              <span class="mono" style="color:var(--sage);">−${formatMoney(totals.totalDiscount)}</span>
            </div>
          ` : ''}
          <div class="paper-total-row">
            <span>Net Taxable Value</span>
            <span class="mono">${formatMoney(totals.netSubtotal)}</span>
          </div>
          <div class="paper-total-row">
            <span>${p.applyGst ? `GST (${totals.gstRate}% · CGST 9% + SGST 9%)` : 'GST (Exempt / Excluded)'}</span>
            <span class="mono">${p.applyGst ? formatMoney(totals.gstAmount) : '—'}</span>
          </div>
          <div class="paper-total-row is-grand">
            <span>Total Investment</span>
            <span class="mono">${formatMoney(totals.grandTotal)}</span>
          </div>
        </div>

        <div class="paper-schedule-note">
          <strong>Payment Schedule:</strong> ${escapeHtml(p.paymentSchedule || 'Net 15 upon invoice')} · Currency display: ${state.currency}${state.currency === 'USD' ? ` (illustrative FX ₹${SEED.commercialModel.fxRateUsdToInr}/USD)` : ' (INR)'}.
        </div>
      </div>

      ${includedBlocks.length ? `
        <div class="paper-section">
          <div class="paper-section-num">Section 03</div>
          <h3 class="paper-section-heading">Credentials, Governance &amp; Terms</h3>
          <div class="paper-clauses">
            ${includedBlocks.map(b => `
              <div class="paper-clause-block">
                <div class="paper-clause-top">
                  <span class="paper-clause-cat">${escapeHtml(b.category)}</span>
                  ${b.metricTag ? `<span class="paper-clause-metric">${escapeHtml(b.metricTag)}</span>` : ''}
                </div>
                <div class="paper-clause-title">${escapeHtml(b.title)}</div>
                <div class="paper-clause-body">${escapeHtml(b.content)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="paper-section">
        <div class="paper-section-num">${includedBlocks.length ? 'Section 04' : 'Section 03'}</div>
        <h3 class="paper-section-heading">Acceptance &amp; Authorization</h3>
        <div class="paper-signature-box${isSigned ? ' is-signed' : ''}">
          ${isSigned ? `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <span class="status-badge status-signed">Accepted &amp; Verified</span>
              <span class="mono" style="font-size:11px;color:var(--sage);">${escapeHtml((sig && sig.auditHash) || 'SHA256:8F3C…A91E')}</span>
            </div>
            <div class="sig-grid">
              <div>
                <div class="sig-signed-script">${escapeHtml((sig && sig.signerName) || p.contactName)}</div>
                <div class="sig-label">${escapeHtml((sig && sig.signerName) || p.contactName)} · ${escapeHtml((sig && sig.signerTitle) || p.contactTitle || 'Client')}</div>
                <div class="sig-meta">Signed electronically · ${escapeHtml((sig && sig.timestamp) || formatDate(p.telemetry && p.telemetry.signedAt))}</div>
              </div>
              <div>
                <div class="sig-signed-script" style="font-size:21px;">Ananya Deshmukh</div>
                <div class="sig-label">${escapeHtml(SEED.studioProfile.name)}</div>
                <div class="sig-meta">Countersigned &amp; archived to Deal Room</div>
              </div>
            </div>
          ` : `
            <p style="font-size:12.5px;color:var(--ink-secondary);">By signing below, <strong>${escapeHtml(p.clientName || 'Client')}</strong> confirms acceptance of the scope, investment schedule (${formatMoney(totals.grandTotal)}), and incorporated governance clauses valid until ${escapeHtml(formatDate(p.validUntil))}.</p>
            <div class="sig-grid">
              <div>
                <div class="sig-line"></div>
                <div class="sig-label">For ${escapeHtml(p.clientName || 'Client')}</div>
                <div class="sig-meta">${escapeHtml(p.contactName || 'Authorized Signatory')} · Date</div>
              </div>
              <div>
                <div class="sig-line"></div>
                <div class="sig-label">For ${escapeHtml(SEED.studioProfile.name)}</div>
                <div class="sig-meta">${escapeHtml(p.preparedBy || SEED.studioProfile.preparedByDefault)} · Date</div>
              </div>
            </div>
          `}
        </div>
      </div>

      <div class="paper-footer-note">
        <span>${escapeHtml(SEED.studioProfile.name)} · ${escapeHtml(SEED.studioProfile.address)}</span>
        <span>${escapeHtml(p.id)} · ${escapeHtml(p.version || 'v1.0')}</span>
      </div>
    `;
  }

  function updateMarginEstimateDom() {
    const p = getActiveProposal();
    if (!p) return;
    const m = calcProposalMargin(p);
    const costEl = document.getElementById('margin-delivery-cost');
    const profitEl = document.getElementById('margin-gross-profit');
    const pctEl = document.getElementById('margin-gross-pct');
    if (costEl) costEl.textContent = formatMoney(m.deliveryCost);
    if (profitEl) profitEl.textContent = formatMoney(m.grossProfit);
    if (pctEl) {
      pctEl.textContent = m.netRevenue > 0 ? `${m.marginPct.toFixed(1)}%` : '—';
      pctEl.className = `margin-metric-val ${m.netRevenue > 0 ? m.statusClass : ''}`;
    }
  }

  function updatePaperPreview() {
    const p = getActiveProposal();
    const paper = document.getElementById('proposal-paper');
    if (paper && p) {
      paper.innerHTML = buildProposalPaperHtml(p);
    }
    const saveState = document.getElementById('studio-save-state');
    if (saveState) {
      saveState.textContent = state.studioDirty ? 'Unsaved changes' : 'All changes saved';
      saveState.classList.toggle('is-dirty', state.studioDirty);
    }
    updateMarginEstimateDom();
  }

  function renderStudio(main) {
    const p = getActiveProposal();
    if (!p) {
      main.innerHTML = `
        <div class="view-header">
          <div>
            <div class="view-eyebrow">Proposal Studio</div>
            <h1 class="view-title">No active proposal</h1>
          </div>
          <button type="button" class="btn btn-primary" id="btn-studio-first-prop">+ Create Proposal</button>
        </div>
      `;
      document.getElementById('btn-studio-first-prop').addEventListener('click', openNewProposalModal);
      return;
    }

    const t = p.telemetry || {};
    const margin = calcProposalMargin(p);

    main.innerHTML = `
      <div class="view-header no-print" style="margin-bottom:18px;padding-bottom:16px;">
        <div>
          <div class="view-eyebrow">Split-Pane Live Builder · <span class="mono">${escapeHtml(p.id)}</span></div>
          <h1 class="view-title">Proposal Studio</h1>
        </div>
        <div class="view-header-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-studio-new">+ New Proposal</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-studio-copy-link">Copy Share Link Summary</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-studio-print">Print / Export PDF</button>
          <button type="button" class="btn btn-sage btn-sm" id="btn-studio-accept">${p.status === 'Signed' ? 'Signed ✓' : 'Simulate Client Accept'}</button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-studio-save">Save</button>
        </div>
      </div>

      <div class="studio-topbar no-print">
        <div class="studio-selector-group">
          <label for="studio-prop-select" class="strip-label" style="margin:0;">Editing</label>
          <select id="studio-prop-select" class="select-input studio-select" aria-label="Switch active proposal">
            ${state.proposals.map(item => `
              <option value="${escapeHtml(item.id)}"${item.id === p.id ? ' selected' : ''}>${escapeHtml(item.id)} — ${escapeHtml(item.clientName)}</option>
            `).join('')}
          </select>
          <span class="status-badge status-${p.status.toLowerCase()}" id="studio-status-badge">${escapeHtml(p.status)}</span>
        </div>
        <div class="studio-actions-group">
          <span class="studio-save-state${state.studioDirty ? ' is-dirty' : ''}" id="studio-save-state">${state.studioDirty ? 'Unsaved changes' : 'All changes saved'}</span>
        </div>
      </div>

      <div class="studio-mobile-switch no-print" role="group" aria-label="Toggle studio panel on mobile">
        <button type="button" id="btn-mob-edit" class="${state.studioMobileMode === 'edit' ? 'is-active' : ''}">Edit Proposal</button>
        <button type="button" id="btn-mob-preview" class="${state.studioMobileMode === 'preview' ? 'is-active' : ''}">Live Preview</button>
      </div>

      <div class="studio-grid mobile-mode-${state.studioMobileMode}" id="studio-grid">
        <!-- Left Editor Panel -->
        <aside class="studio-editor no-print" aria-label="Proposal editor controls">
          <section class="editor-section">
            <div class="editor-section-head">
              <h2 class="editor-section-title">Engagement Details</h2>
              <span class="mono" style="font-size:11px;color:var(--ink-muted);">${escapeHtml(p.version)}</span>
            </div>
            <div class="field-grid">
              <div class="field field-full">
                <label for="ed-title">Project Title</label>
                <input type="text" id="ed-title" class="text-input" value="${escapeHtml(p.title)}" />
              </div>
              <div class="field">
                <label for="ed-client">Client Name</label>
                <input type="text" id="ed-client" class="text-input" value="${escapeHtml(p.clientName)}" />
              </div>
              <div class="field">
                <label for="ed-industry">Industry</label>
                <select id="ed-industry" class="select-input">
                  ${INDUSTRIES.map(ind => `<option value="${ind}"${p.industry === ind ? ' selected' : ''}>${ind}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="ed-contact-name">Contact Name</label>
                <input type="text" id="ed-contact-name" class="text-input" value="${escapeHtml(p.contactName)}" />
              </div>
              <div class="field">
                <label for="ed-contact-title">Contact Title</label>
                <input type="text" id="ed-contact-title" class="text-input" value="${escapeHtml(p.contactTitle || '')}" />
              </div>
              <div class="field">
                <label for="ed-contact-email">Contact Email</label>
                <input type="email" id="ed-contact-email" class="text-input" value="${escapeHtml(p.contactEmail || '')}" />
              </div>
              <div class="field">
                <label for="ed-gstin">Client GSTIN</label>
                <input type="text" id="ed-gstin" class="text-input mono" value="${escapeHtml(p.clientGstin || '')}" placeholder="Optional" />
              </div>
              <div class="field">
                <label for="ed-valid">Valid Until</label>
                <input type="date" id="ed-valid" class="text-input" value="${escapeHtml(p.validUntil || '')}" />
              </div>
              <div class="field">
                <label for="ed-version">Version Tag</label>
                <input type="text" id="ed-version" class="text-input mono" value="${escapeHtml(p.version || 'v1.0')}" />
              </div>
              <div class="field field-full">
                <label for="ed-payment-schedule">Payment Schedule</label>
                <select id="ed-payment-schedule" class="select-input">
                  ${[
                    '40% Kick-off / 40% Phase 2 / 20% Go-Live',
                    '50% Upfront / 50% Final Readout',
                    'Monthly Retainer (Net 15)',
                    'Quarterly Advance (Net 15)',
                    '100% Upfront upon Activation',
                    'Net 30 Annual'
                  ].map(opt => `<option value="${opt}"${p.paymentSchedule === opt ? ' selected' : ''}>${opt}</option>`).join('')}
                </select>
              </div>
            </div>
          </section>

          <section class="editor-section">
            <div class="editor-section-head">
              <h2 class="editor-section-title">Executive Summary</h2>
            </div>
            <div class="field">
              <textarea id="ed-summary" class="textarea-input" rows="5" aria-label="Executive Summary" placeholder="Write a sharp, client-specific executive brief…">${escapeHtml(p.executiveSummary || '')}</textarea>
            </div>
            <div class="ai-bar">
              <select id="ed-ai-tone" class="select-input ai-tone-select" aria-label="AI drafting tone">
                ${['Consultative', 'ROI-Focused', 'Executive Brief'].map(tone => `<option value="${tone}"${state.aiTone === tone ? ' selected' : ''}>Tone: ${tone}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-ai btn-sm" id="btn-draft-ai">Draft with AI</button>
            </div>
          </section>

          <section class="editor-section">
            <div class="editor-section-head">
              <h2 class="editor-section-title">Deliverables &amp; Pricing</h2>
              <button type="button" class="btn btn-secondary btn-xs" id="btn-add-line-item">+ Add Row</button>
            </div>
            <div class="line-items-editor" id="line-items-editor">
              ${(p.lineItems || []).map((li, idx) => {
                const sub = calcLineSubtotal(li);
                return `
                  <div class="line-item-editor-row" data-li-id="${escapeHtml(li.id)}">
                    <div class="li-row-top">
                      <input type="text" class="text-input" data-li-field="name" data-li-id="${escapeHtml(li.id)}" value="${escapeHtml(li.name)}" placeholder="Deliverable name" style="flex:1;" aria-label="Line item ${idx + 1} name" />
                      <button type="button" class="btn btn-danger-ghost btn-xs" data-remove-li="${escapeHtml(li.id)}" aria-label="Remove item">&times;</button>
                    </div>
                    <input type="text" class="text-input" data-li-field="description" data-li-id="${escapeHtml(li.id)}" value="${escapeHtml(li.description || '')}" placeholder="Scope note (optional)" style="font-size:12px;padding:5px 8px;" aria-label="Line item ${idx + 1} description" />
                    <div class="li-numbers-grid">
                      <div class="li-mini-field">
                        <label>Qty</label>
                        <input type="number" min="0" step="1" class="text-input" data-li-field="qty" data-li-id="${escapeHtml(li.id)}" value="${Number(li.qty) || 0}" aria-label="Line item ${idx + 1} quantity" />
                      </div>
                      <div class="li-mini-field">
                        <label>Unit Price (₹)</label>
                        <input type="number" min="0" step="1000" class="text-input" data-li-field="unitPrice" data-li-id="${escapeHtml(li.id)}" value="${Number(li.unitPrice) || 0}" aria-label="Line item ${idx + 1} unit price" />
                      </div>
                      <div class="li-mini-field">
                        <label>Disc %</label>
                        <input type="number" min="0" max="100" step="1" class="text-input" data-li-field="discountPct" data-li-id="${escapeHtml(li.id)}" value="${Number(li.discountPct) || 0}" aria-label="Line item ${idx + 1} discount" />
                      </div>
                      <div class="li-row-total" id="li-total-${escapeHtml(li.id)}">${formatMoney(sub.net)}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="toggle-row">
              <div>
                <div class="toggle-label">Apply GST (18%)</div>
                <div class="toggle-sub">Displays CGST 9% + SGST 9% breakdown on invoice paper</div>
              </div>
              <label class="switch" aria-label="Toggle 18 percent GST">
                <input type="checkbox" id="ed-gst-toggle"${p.applyGst ? ' checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>

            <div class="margin-strip" id="margin-estimate-strip" aria-label="Internal margin and effort quick estimate">
              <div class="margin-strip-head">
                <span class="margin-strip-title">Margin &amp; Effort Quick Estimate</span>
                <span class="margin-strip-tag">Internal only · Not printed</span>
              </div>
              <div class="margin-inputs-grid">
                <div class="li-mini-field">
                  <label for="ed-delivery-hours">Est. Delivery Hours</label>
                  <input type="number" id="ed-delivery-hours" min="0" step="10" class="text-input" value="${margin.hours}" aria-label="Estimated delivery hours" />
                </div>
                <div class="li-mini-field">
                  <label for="ed-blended-cost">Blended Cost (₹/hr)</label>
                  <input type="number" id="ed-blended-cost" min="0" step="100" class="text-input" value="${margin.costPerHour}" aria-label="Blended delivery cost per hour in INR" />
                </div>
              </div>
              <div class="margin-summary-grid">
                <div class="margin-metric">
                  <span class="margin-metric-label">Delivery Cost</span>
                  <span class="margin-metric-val" id="margin-delivery-cost">${formatMoney(margin.deliveryCost)}</span>
                </div>
                <div class="margin-metric">
                  <span class="margin-metric-label">Gross Profit</span>
                  <span class="margin-metric-val" id="margin-gross-profit">${formatMoney(margin.grossProfit)}</span>
                </div>
                <div class="margin-metric">
                  <span class="margin-metric-label">Est. Gross Margin</span>
                  <span class="margin-metric-val ${margin.netRevenue > 0 ? margin.statusClass : ''}" id="margin-gross-pct">${margin.netRevenue > 0 ? `${margin.marginPct.toFixed(1)}%` : '—'}</span>
                </div>
              </div>
            </div>
          </section>

          <section class="editor-section">
            <div class="editor-section-head">
              <h2 class="editor-section-title">Included Clauses &amp; Blocks</h2>
              <button type="button" class="btn-link" id="btn-jump-blocks">Manage Library</button>
            </div>
            <div class="clause-group-list">
              ${state.blocks.map(b => {
                const checked = (p.blockIds || []).includes(b.id);
                return `
                  <label class="clause-check-item${checked ? ' is-selected' : ''}">
                    <input type="checkbox" data-toggle-block="${escapeHtml(b.id)}"${checked ? ' checked' : ''} />
                    <div class="clause-check-meta">
                      <div class="clause-check-cat">${escapeHtml(b.category)}</div>
                      <div class="clause-check-title">${escapeHtml(b.title)}</div>
                    </div>
                  </label>
                `;
              }).join('')}
            </div>
          </section>
        </aside>

        <!-- Right Live Preview Paper -->
        <section class="studio-preview-wrap" aria-label="Live formatted client proposal preview">
          <div class="preview-caption-bar no-print">
            <span>Client-Facing Deal Room Paper · Live Sync</span>
            <span>A4 Print Ready</span>
          </div>
          <article class="proposal-paper" id="proposal-paper">
            ${buildProposalPaperHtml(p)}
          </article>
          <div class="studio-telemetry-bar no-print">
            <div>
              <strong>Deal Room Telemetry:</strong>
              <span class="mono">${t.views || 0}</span> views ·
              <span class="mono">${t.uniqueViewers || 0}</span> viewers ·
              <span class="mono">${t.avgReadMinutes || 0}m</span> avg dwell
            </div>
            <div>Last opened: <span class="mono">${escapeHtml(shortRelativeTime(t.lastViewedAt))}</span></div>
          </div>
        </section>
      </div>
    `;

    // Listeners: Top actions
    document.getElementById('studio-prop-select').addEventListener('change', e => {
      state.activeProposalId = e.target.value;
      state.studioDirty = false;
      saveState(true);
      renderStudio(main);
    });

    document.getElementById('btn-studio-new').addEventListener('click', openNewProposalModal);
    document.getElementById('btn-jump-blocks').addEventListener('click', () => navigateTo('blocks'));

    document.getElementById('btn-studio-save').addEventListener('click', () => {
      state.studioDirty = false;
      saveState();
      updatePaperPreview();
      showToast(`Saved ${p.id} (${p.clientName})`, 'sage');
    });

    document.getElementById('btn-studio-print').addEventListener('click', () => {
      window.print();
    });

    document.getElementById('btn-studio-copy-link').addEventListener('click', () => {
      const totals = calcProposalTotals(p);
      const urlSlug = `${p.id.toLowerCase()}-${(p.clientName || 'client').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`;
      const summary = [
        `Pitchloom Deal Room — ${p.title}`,
        `Client: ${p.clientName} (${p.contactName})`,
        `Proposal ID: ${p.id} · Version ${p.version}`,
        `Investment: ${formatMoney(totals.grandTotal)}${p.applyGst ? ' (incl. 18% GST)' : ' (excl. GST)'}`,
        `Valid Until: ${formatDate(p.validUntil)}`,
        `Share Link: https://dealroom.pitchloom.studio/p/${urlSlug}`
      ].join('\n');
      copyToClipboard(summary, 'Copied Deal Room share link summary');
    });

    document.getElementById('btn-studio-accept').addEventListener('click', () => {
      if (p.status === 'Signed') {
        showToast(`${p.id} is already signed.`);
        return;
      }
      markProposalSigned(p.id);
    });

    // Mobile view switch
    const mobEdit = document.getElementById('btn-mob-edit');
    const mobPrev = document.getElementById('btn-mob-preview');
    const grid = document.getElementById('studio-grid');
    mobEdit.addEventListener('click', () => {
      state.studioMobileMode = 'edit';
      grid.className = 'studio-grid mobile-mode-edit';
      mobEdit.classList.add('is-active');
      mobPrev.classList.remove('is-active');
    });
    mobPrev.addEventListener('click', () => {
      state.studioMobileMode = 'preview';
      grid.className = 'studio-grid mobile-mode-preview';
      mobPrev.classList.add('is-active');
      mobEdit.classList.remove('is-active');
    });

    // Live keystroke bindings (do NOT re-render left panel)
    const fieldBindings = [
      ['ed-title', 'title'],
      ['ed-client', 'clientName'],
      ['ed-industry', 'industry'],
      ['ed-contact-name', 'contactName'],
      ['ed-contact-title', 'contactTitle'],
      ['ed-contact-email', 'contactEmail'],
      ['ed-gstin', 'clientGstin'],
      ['ed-valid', 'validUntil'],
      ['ed-version', 'version'],
      ['ed-payment-schedule', 'paymentSchedule'],
      ['ed-summary', 'executiveSummary']
    ];

    fieldBindings.forEach(([elId, key]) => {
      const el = document.getElementById(elId);
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, e => {
        p[key] = e.target.value;
        state.studioDirty = true;
        saveState(true);
        updatePaperPreview();
      });
    });

    // AI Tone + Draft with AI
    document.getElementById('ed-ai-tone').addEventListener('change', e => {
      state.aiTone = e.target.value;
      saveState(true);
    });

    document.getElementById('btn-draft-ai').addEventListener('click', () => {
      const btn = document.getElementById('btn-draft-ai');
      const ta = document.getElementById('ed-summary');
      btn.classList.add('is-loading');
      btn.textContent = 'Drafting…';
      btn.disabled = true;
      setTimeout(() => {
        const draft = synthesizeExecutiveSummary(p, state.aiTone);
        p.executiveSummary = draft;
        if (ta) ta.value = draft;
        state.studioDirty = true;
        saveState(true);
        updatePaperPreview();
        btn.classList.remove('is-loading');
        btn.textContent = 'Draft with AI';
        btn.disabled = false;
        showToast(`Generated ${state.aiTone} executive summary`, 'sage');
      }, 360);
    });

    // GST toggle
    document.getElementById('ed-gst-toggle').addEventListener('change', e => {
      p.applyGst = e.target.checked;
      state.studioDirty = true;
      saveState(true);
      updatePaperPreview();
    });

    // Margin & Effort quick estimate (internal only)
    const edHours = document.getElementById('ed-delivery-hours');
    const edCost = document.getElementById('ed-blended-cost');
    if (edHours) {
      edHours.addEventListener('input', e => {
        p.deliveryHours = Math.max(0, Number(e.target.value) || 0);
        state.studioDirty = true;
        saveState(true);
        updateMarginEstimateDom();
        const saveStateEl = document.getElementById('studio-save-state');
        if (saveStateEl) {
          saveStateEl.textContent = 'Unsaved changes';
          saveStateEl.classList.add('is-dirty');
        }
      });
    }
    if (edCost) {
      edCost.addEventListener('input', e => {
        p.blendedCostPerHour = Math.max(0, Number(e.target.value) || 0);
        state.studioDirty = true;
        saveState(true);
        updateMarginEstimateDom();
        const saveStateEl = document.getElementById('studio-save-state');
        if (saveStateEl) {
          saveStateEl.textContent = 'Unsaved changes';
          saveStateEl.classList.add('is-dirty');
        }
      });
    }

    // Add Line Item
    document.getElementById('btn-add-line-item').addEventListener('click', () => {
      p.lineItems = p.lineItems || [];
      p.lineItems.push({
        id: uid('li'),
        name: 'New Deliverable Workstream',
        description: 'Key milestones and acceptance output.',
        qty: 1,
        unitPrice: 125000,
        discountPct: 0
      });
      state.studioDirty = true;
      saveState(true);
      renderStudio(main);
    });

    // Edit Line Items live without losing input focus
    main.querySelectorAll('[data-li-field]').forEach(input => {
      input.addEventListener('input', e => {
        const id = input.getAttribute('data-li-id');
        const field = input.getAttribute('data-li-field');
        const item = (p.lineItems || []).find(i => i.id === id);
        if (!item) return;
        if (field === 'qty' || field === 'unitPrice' || field === 'discountPct') {
          item[field] = Number(e.target.value) || 0;
        } else {
          item[field] = e.target.value;
        }
        const totalEl = document.getElementById(`li-total-${id}`);
        if (totalEl) totalEl.textContent = formatMoney(calcLineSubtotal(item).net);
        state.studioDirty = true;
        saveState(true);
        updatePaperPreview();
      });
    });

    // Remove Line Item
    main.querySelectorAll('[data-remove-li]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-remove-li');
        p.lineItems = (p.lineItems || []).filter(i => i.id !== id);
        state.studioDirty = true;
        saveState(true);
        renderStudio(main);
      });
    });

    // Toggle Blocks
    main.querySelectorAll('[data-toggle-block]').forEach(cb => {
      cb.addEventListener('change', e => {
        const blkId = cb.getAttribute('data-toggle-block');
        p.blockIds = p.blockIds || [];
        if (e.target.checked) {
          if (!p.blockIds.includes(blkId)) p.blockIds.push(blkId);
        } else {
          p.blockIds = p.blockIds.filter(id => id !== blkId);
        }
        cb.closest('.clause-check-item').classList.toggle('is-selected', e.target.checked);
        state.studioDirty = true;
        saveState(true);
        updatePaperPreview();
      });
    });
  }

  /* ---------- View 3: Block Library ---------- */

  function renderBlockLibrary(main) {
    const activeProp = getActiveProposal();
    const { search, category } = state.blockFilters;
    const q = search.trim().toLowerCase();

    const filteredBlocks = state.blocks.filter(b => {
      if (category !== 'All' && b.category !== category) return false;
      if (q) {
        const hay = `${b.title} ${b.category} ${b.content} ${b.metricTag || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const catCounts = { All: state.blocks.length };
    BLOCK_CATEGORIES.forEach(cat => {
      catCounts[cat] = state.blocks.filter(b => b.category === cat).length;
    });

    main.innerHTML = `
      <div class="view-header">
        <div>
          <div class="view-eyebrow">Reusable Content &amp; Legal Guardrails</div>
          <h1 class="view-title">Block Library</h1>
          <p class="view-subtitle">Maintain approved case studies, executive intros, DPDP compliance clauses, SLAs, and payment terms. Insert directly into any live proposal.</p>
        </div>
        <div class="view-header-actions">
          <button type="button" class="btn btn-primary" id="btn-new-block">+ New Block</button>
        </div>
      </div>

      ${activeProp ? `
        <div class="library-target-banner">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <span class="strip-label" style="margin:0;">Target Proposal</span>
            <select id="lib-target-prop" class="select-input" style="font-weight:600;" aria-label="Target proposal for block insertion">
              ${state.proposals.map(item => `
                <option value="${escapeHtml(item.id)}"${item.id === activeProp.id ? ' selected' : ''}>${escapeHtml(item.id)} — ${escapeHtml(item.clientName)} (${escapeHtml(item.title)})</option>
              `).join('')}
            </select>
            <span class="mono" style="font-size:12px;color:var(--ink-secondary);">${(activeProp.blockIds || []).length} blocks active</span>
          </div>
          <button type="button" class="btn btn-dark btn-sm" id="btn-lib-open-studio">View in Studio →</button>
        </div>
      ` : ''}

      <div class="toolbar">
        <div class="filter-tabs" role="tablist" aria-label="Filter blocks by category">
          ${['All', ...BLOCK_CATEGORIES].map(cat => `
            <button type="button" role="tab" aria-selected="${category === cat}" class="filter-tab${category === cat ? ' is-active' : ''}" data-block-cat="${escapeHtml(cat)}">
              ${escapeHtml(cat)} <span class="tab-count">${catCounts[cat] || 0}</span>
            </button>
          `).join('')}
        </div>

        <div class="toolbar-controls">
          <div class="search-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7"></circle><line x1="20" y1="20" x2="16.2" y2="16.2"></line>
            </svg>
            <input type="search" id="block-search-input" class="search-input" placeholder="Search clauses, metrics…" value="${escapeHtml(search)}" aria-label="Search blocks" />
          </div>
        </div>
      </div>

      <div class="library-grid">
        ${filteredBlocks.length === 0 ? `
          <div class="empty-state" style="grid-column:1/-1;background:var(--bg-paper);border:1px solid var(--rule);border-radius:var(--radius-sm);">
            <h3>No blocks match your search</h3>
            <p>Create a reusable clause or adjust the active category filter.</p>
          </div>
        ` : filteredBlocks.map(b => {
          const isIncluded = activeProp && (activeProp.blockIds || []).includes(b.id);
          const usageCount = state.proposals.filter(pr => (pr.blockIds || []).includes(b.id)).length;
          return `
            <article class="block-card${isIncluded ? ' is-included' : ''}">
              <div>
                <div class="block-card-top">
                  <span class="block-cat-tag">${escapeHtml(b.category)}</span>
                  ${b.metricTag ? `<span class="block-metric">${escapeHtml(b.metricTag)}</span>` : ''}
                </div>
                <h2 class="block-title">${escapeHtml(b.title)}</h2>
                <p class="block-body">${escapeHtml(b.content)}</p>
              </div>
              <div class="block-card-footer">
                <span class="block-usage">Used in ${usageCount} ${usageCount === 1 ? 'proposal' : 'proposals'}</span>
                <div class="block-actions">
                  ${activeProp ? `
                    <button type="button" class="btn ${isIncluded ? 'btn-sage' : 'btn-dark'} btn-xs" data-insert-block="${escapeHtml(b.id)}">
                      ${isIncluded ? 'Included ✓' : 'Insert into Proposal'}
                    </button>
                  ` : ''}
                  <button type="button" class="btn btn-secondary btn-xs" data-edit-block="${escapeHtml(b.id)}">Edit</button>
                  <button type="button" class="btn btn-danger-ghost btn-xs" data-delete-block="${escapeHtml(b.id)}">Delete</button>
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('btn-new-block').addEventListener('click', () => openBlockModal(null));
    const targetSel = document.getElementById('lib-target-prop');
    if (targetSel) {
      targetSel.addEventListener('change', e => {
        state.activeProposalId = e.target.value;
        saveState(true);
        renderBlockLibrary(main);
      });
    }
    const openStudioBtn = document.getElementById('btn-lib-open-studio');
    if (openStudioBtn) openStudioBtn.addEventListener('click', () => navigateTo('studio'));

    main.querySelectorAll('[data-block-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.blockFilters.category = btn.getAttribute('data-block-cat');
        saveState(true);
        renderBlockLibrary(main);
      });
    });

    const bSearch = document.getElementById('block-search-input');
    if (bSearch) {
      bSearch.addEventListener('input', e => {
        state.blockFilters.search = e.target.value;
        const caret = e.target.selectionStart;
        renderBlockLibrary(main);
        const refocused = document.getElementById('block-search-input');
        if (refocused) {
          refocused.focus();
          refocused.setSelectionRange(caret, caret);
        }
      });
    }

    main.querySelectorAll('[data-insert-block]').forEach(btn => {
      btn.addEventListener('click', () => {
        const blkId = btn.getAttribute('data-insert-block');
        const prop = getActiveProposal();
        const blk = state.blocks.find(b => b.id === blkId);
        if (!prop || !blk) return;
        prop.blockIds = prop.blockIds || [];
        if (prop.blockIds.includes(blkId)) {
          prop.blockIds = prop.blockIds.filter(id => id !== blkId);
          showToast(`Removed “${blk.title}” from ${prop.id}`);
        } else {
          prop.blockIds.push(blkId);
          showToast(`Inserted “${blk.title}” into ${prop.id}`, 'sage');
        }
        saveState();
        renderBlockLibrary(main);
      });
    });

    main.querySelectorAll('[data-edit-block]').forEach(btn => {
      btn.addEventListener('click', () => {
        const blk = state.blocks.find(b => b.id === btn.getAttribute('data-edit-block'));
        if (blk) openBlockModal(blk);
      });
    });

    main.querySelectorAll('[data-delete-block]').forEach(btn => {
      btn.addEventListener('click', () => {
        const blkId = btn.getAttribute('data-delete-block');
        const blk = state.blocks.find(b => b.id === blkId);
        if (!blk) return;
        openConfirmModal(
          'Delete Content Block',
          `Delete “${blk.title}” from the Block Library? It will also be removed from any proposals referencing it.`,
          'Delete Block',
          () => {
            state.blocks = state.blocks.filter(b => b.id !== blkId);
            state.proposals.forEach(pr => {
              pr.blockIds = (pr.blockIds || []).filter(id => id !== blkId);
            });
            saveState();
            showToast('Block deleted');
            renderBlockLibrary(main);
          },
          true
        );
      });
    });
  }

  function openBlockModal(existingBlock) {
    const isEdit = Boolean(existingBlock);
    openModal(
      isEdit ? 'Edit Content Block' : 'Add Reusable Block',
      `
        <form id="block-form" class="field-grid">
          <div class="field field-full">
            <label for="blk-title">Block Title</label>
            <input type="text" id="blk-title" class="text-input" value="${escapeHtml(isEdit ? existingBlock.title : '')}" placeholder="e.g. DPDP Act Data Residency Addendum" required />
          </div>
          <div class="field">
            <label for="blk-cat">Category</label>
            <select id="blk-cat" class="select-input">
              ${BLOCK_CATEGORIES.map(c => `<option value="${escapeHtml(c)}"${isEdit && existingBlock.category === c ? ' selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="blk-metric">Highlight Tag (optional)</label>
            <input type="text" id="blk-metric" class="text-input" value="${escapeHtml(isEdit ? existingBlock.metricTag || '' : '')}" placeholder="e.g. −35% cycle time" />
          </div>
          <div class="field field-full">
            <label for="blk-content">Block Copy</label>
            <textarea id="blk-content" class="textarea-input" rows="5" placeholder="Write polished client-facing copy ready to drop into any proposal…">${escapeHtml(isEdit ? existingBlock.content : '')}</textarea>
          </div>
        </form>
      `,
      `
        <button type="button" class="btn btn-secondary" id="blk-cancel">Cancel</button>
        <button type="button" class="btn btn-primary" id="blk-save">${isEdit ? 'Save Changes' : 'Add to Library'}</button>
      `,
      () => {
        document.getElementById('blk-cancel').addEventListener('click', closeModal);
        document.getElementById('blk-save').addEventListener('click', () => {
          const title = document.getElementById('blk-title').value.trim();
          const category = document.getElementById('blk-cat').value;
          const metricTag = document.getElementById('blk-metric').value.trim();
          const content = document.getElementById('blk-content').value.trim();
          if (!title || !content) {
            showToast('Please fill in both Block Title and Block Copy.');
            return;
          }
          if (isEdit) {
            existingBlock.title = title;
            existingBlock.category = category;
            existingBlock.metricTag = metricTag;
            existingBlock.content = content;
            showToast(`Updated “${title}”`, 'sage');
          } else {
            state.blocks.unshift({
              id: uid('blk'),
              title,
              category,
              metricTag,
              content
            });
            showToast(`Added “${title}” to library`, 'sage');
          }
          saveState();
          closeModal();
          renderCurrentView();
        });
      }
    );
  }

  /* ---------- View 4: Pipeline Analytics (Hand-Crafted SVG Charts) ---------- */

  function buildFunnelSvg() {
    const proposals = state.proposals;
    const rank = { Draft: 0, Sent: 1, Viewed: 2, Signed: 3 };
    const stages = STATUS_LIST.map((stage, idx) => {
      const reached = proposals.filter(p => (rank[p.status] ?? 0) >= idx);
      const value = reached.reduce((s, p) => s + calcProposalTotals(p).grandTotal, 0);
      return { stage, count: reached.length, value };
    });
    const maxCount = Math.max(1, stages[0].count);
    const barColors = ['#847B72', '#4B5563', '#C2410C', '#166534'];

    const rows = stages.map((st, i) => {
      const y = 18 + i * 56;
      const pct = Math.round((st.count / maxCount) * 100);
      const barMaxW = 300;
      const barW = Math.max(18, Math.round((st.count / maxCount) * barMaxW));
      const convNote = i === 0 ? '100%' : `${stages[i - 1].count ? Math.round((st.count / stages[i - 1].count) * 100) : 0}% step`;
      return `
        <g>
          <text x="0" y="${y + 18}" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" fill="#1E1B18">${escapeHtml(st.stage)}</text>
          <rect x="86" y="${y}" width="${barMaxW}" height="28" rx="4" fill="#F4F0E8" />
          <rect x="86" y="${y}" width="${barW}" height="28" rx="4" fill="${barColors[i]}" />
          <text x="${86 + barW + 10}" y="${y + 18}" font-family="DM Mono, monospace" font-size="11.5" fill="#1E1B18">${st.count} deals (${pct}%)</text>
          <text x="530" y="${y + 18}" text-anchor="end" font-family="DM Mono, monospace" font-size="11.5" fill="#635B53">${escapeHtml(formatCompactMoney(st.value))} · ${convNote}</text>
        </g>
      `;
    }).join('');

    return `
      <svg class="svg-chart" viewBox="0 0 540 242" role="img" aria-label="Proposal conversion funnel chart by stage">
        ${rows}
      </svg>
    `;
  }

  function buildQuarterBarsSvg() {
    const quarters = ['Q1 2026', 'Q2 2026', 'Q3 2026', 'Q4 2026'];
    const data = quarters.map(q => {
      const qProps = state.proposals.filter(p => (p.quarter || 'Q4 2026') === q);
      const won = qProps.filter(p => p.status === 'Signed').reduce((s, p) => s + calcProposalTotals(p).grandTotal, 0);
      const open = qProps.filter(p => p.status !== 'Signed').reduce((s, p) => s + calcProposalTotals(p).grandTotal, 0);
      return { q, won, open };
    });

    const maxVal = Math.max(1000000, ...data.map(d => Math.max(d.won, d.open)));
    const chartTop = 20;
    const chartBottom = 210;
    const chartH = chartBottom - chartTop;

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map(frac => {
      const y = chartBottom - chartH * frac;
      const val = maxVal * frac;
      return `
        <line x1="68" y1="${y}" x2="520" y2="${y}" stroke="${frac === 0 ? '#1E1B18' : '#E7E1D8'}" stroke-width="1" />
        <text x="60" y="${y + 4}" text-anchor="end" font-family="DM Mono, monospace" font-size="10.5" fill="#847B72">${escapeHtml(formatCompactMoney(val))}</text>
      `;
    }).join('');

    const groups = data.map((d, i) => {
      const cx = 128 + i * 112;
      const wonH = Math.max(d.won > 0 ? 4 : 0, Math.round((d.won / maxVal) * chartH));
      const openH = Math.max(d.open > 0 ? 4 : 0, Math.round((d.open / maxVal) * chartH));
      return `
        <g>
          <rect x="${cx - 32}" y="${chartBottom - wonH}" width="28" height="${wonH}" rx="2" fill="#166534">
            <title>${d.q} Won: ${formatMoney(d.won)}</title>
          </rect>
          ${d.won > 0 ? `<text x="${cx - 18}" y="${chartBottom - wonH - 6}" text-anchor="middle" font-family="DM Mono, monospace" font-size="9.5" fill="#166534">${escapeHtml(formatCompactMoney(d.won))}</text>` : ''}
          <rect x="${cx + 4}" y="${chartBottom - openH}" width="28" height="${openH}" rx="2" fill="#C2410C">
            <title>${d.q} Open: ${formatMoney(d.open)}</title>
          </rect>
          ${d.open > 0 ? `<text x="${cx + 18}" y="${chartBottom - openH - 6}" text-anchor="middle" font-family="DM Mono, monospace" font-size="9.5" fill="#9A3412">${escapeHtml(formatCompactMoney(d.open))}</text>` : ''}
          <text x="${cx}" y="${chartBottom + 20}" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="600" fill="#1E1B18">${d.q}</text>
        </g>
      `;
    }).join('');

    return `
      <svg class="svg-chart" viewBox="0 0 540 242" role="img" aria-label="Revenue Won versus Open pipeline by quarter">
        ${gridLines}
        ${groups}
      </svg>
    `;
  }

  function buildVelocitySvg() {
    const rowsData = INDUSTRIES.map(ind => {
      const indProps = state.proposals.filter(p => p.industry === ind);
      const signed = indProps.filter(p => p.status === 'Signed' && p.telemetry && p.telemetry.daysToSign);
      const avgDays = signed.length
        ? Math.round(signed.reduce((s, p) => s + p.telemetry.daysToSign, 0) / signed.length)
        : 0;
      const sentOrBeyond = indProps.filter(p => p.status !== 'Draft').length;
      const winPct = sentOrBeyond ? Math.round((indProps.filter(p => p.status === 'Signed').length / sentOrBeyond) * 100) : 0;
      return { ind, avgDays, winPct, count: indProps.length };
    }).sort((a, b) => (a.avgDays || 999) - (b.avgDays || 999));

    const maxDays = Math.max(10, ...rowsData.map(r => r.avgDays));

    const bars = rowsData.map((r, i) => {
      const y = 22 + i * 52;
      const maxBarW = 540;
      const w = r.avgDays > 0 ? Math.max(24, Math.round((r.avgDays / maxDays) * maxBarW)) : 0;
      const fill = i === 0 && r.avgDays > 0 ? '#166534' : '#1E1B18';
      return `
        <g>
          <text x="0" y="${y + 17}" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" fill="#1E1B18">${escapeHtml(r.ind)}</text>
          <rect x="165" y="${y}" width="${maxBarW}" height="24" rx="3" fill="#F4F0E8" />
          ${w > 0 ? `<rect x="165" y="${y}" width="${w}" height="24" rx="3" fill="${fill}" />` : ''}
          <text x="${r.avgDays > 0 ? 165 + w + 10 : 175}" y="${y + 16}" font-family="DM Mono, monospace" font-size="11.5" fill="${fill}">
            ${r.avgDays > 0 ? `${r.avgDays} days avg` : 'Pending first close'}
          </text>
          <text x="900" y="${y + 16}" text-anchor="end" font-family="DM Mono, monospace" font-size="11.5" fill="#635B53">${r.winPct}% win rate · ${r.count} deals</text>
        </g>
      `;
    }).join('');

    return `
      <svg class="svg-chart" viewBox="0 0 910 232" role="img" aria-label="Fastest-closing proposal types by average days to sign">
        ${bars}
      </svg>
    `;
  }

  function exportPipelineCsv() {
    const headers = ['Deal ID', 'Client Name', 'Project Title', 'Industry', 'Status', 'Version', 'Quarter', 'Issued Date', 'Valid Until', 'Subtotal (INR)', 'Discount (INR)', 'GST (INR)', 'Total (INR)', 'Views', 'Unique Viewers', 'Avg Read (min)', 'Days to Sign'];
    const esc = val => `"${String(val === null || val === undefined ? '' : val).replace(/"/g, '""')}"`;
    const rows = state.proposals.map(p => {
      const t = calcProposalTotals(p);
      const tel = p.telemetry || {};
      return [
        p.id, p.clientName, p.title, p.industry, p.status, p.version, p.quarter,
        p.issuedDate, p.validUntil, t.netSubtotal, t.totalDiscount, t.gstAmount, t.grandTotal,
        tel.views || 0, tel.uniqueViewers || 0, tel.avgReadMinutes || 0, tel.daysToSign || ''
      ].map(esc).join(',');
    });
    const csv = [headers.map(esc).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pitchloom-pipeline-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported pipeline analytics CSV', 'sage');
  }

  function renderAnalytics(main) {
    const proposals = state.proposals;
    const totalValue = proposals.reduce((s, p) => s + calcProposalTotals(p).grandTotal, 0);
    const avgDeal = proposals.length ? totalValue / proposals.length : 0;
    const viewedOrSigned = proposals.filter(p => p.status === 'Viewed' || p.status === 'Signed');
    const signed = proposals.filter(p => p.status === 'Signed');
    const viewedToSigned = viewedOrSigned.length ? Math.round((signed.length / viewedOrSigned.length) * 100) : 0;
    const totalViews = proposals.reduce((s, p) => s + ((p.telemetry && p.telemetry.views) || 0), 0);

    main.innerHTML = `
      <div class="view-header">
        <div>
          <div class="view-eyebrow">Revenue &amp; Deal Room Intelligence</div>
          <h1 class="view-title">Pipeline Analytics</h1>
          <p class="view-subtitle">Conversion rates, quarterly revenue distribution, and closing velocity across every proposal category.</p>
        </div>
        <div class="view-header-actions">
          <button type="button" class="btn btn-secondary" id="btn-export-csv">Export CSV</button>
          <button type="button" class="btn btn-primary" id="btn-analytics-pricing">Explore Sales Analytics Add-on</button>
        </div>
      </div>

      <section class="kpi-strip">
        <div class="kpi-cell">
          <div class="kpi-label">Average Deal Size</div>
          <div class="kpi-value">${formatCompactMoney(avgDeal)}</div>
          <div class="kpi-meta">Across ${proposals.length} proposals</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Viewed → Signed</div>
          <div class="kpi-value is-sage">${viewedToSigned}%</div>
          <div class="kpi-meta">${signed.length} of ${viewedOrSigned.length} opened deals</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Total Proposal Value</div>
          <div class="kpi-value">${formatCompactMoney(totalValue)}</div>
          <div class="kpi-meta">Won + active pipeline</div>
        </div>
        <div class="kpi-cell">
          <div class="kpi-label">Deal Room Views</div>
          <div class="kpi-value">${totalViews}</div>
          <div class="kpi-meta">Tracked buyer opens</div>
        </div>
      </section>

      <div class="analytics-grid">
        <section class="chart-panel">
          <div class="chart-head">
            <div>
              <h2 class="chart-title">Conversion by Stage</h2>
              <p class="chart-desc">Cumulative proposals reaching each deal room milestone and step conversion.</p>
            </div>
          </div>
          ${buildFunnelSvg()}
        </section>

        <section class="chart-panel">
          <div class="chart-head">
            <div>
              <h2 class="chart-title">Revenue Won vs. Open by Quarter</h2>
              <p class="chart-desc">Booked revenue against active open pipeline across FY 2026.</p>
            </div>
            <div class="chart-legend">
              <span><i class="legend-dot" style="background:#166534;"></i>Won</span>
              <span><i class="legend-dot" style="background:#C2410C;"></i>Open</span>
            </div>
          </div>
          ${buildQuarterBarsSvg()}
        </section>

        <section class="chart-panel is-wide">
          <div class="chart-head">
            <div>
              <h2 class="chart-title">Fastest-Closing Proposal Types</h2>
              <p class="chart-desc">Average calendar days from proposal sent to signed verification seal by industry vertical.</p>
            </div>
          </div>
          ${buildVelocitySvg()}
        </section>
      </div>

      <section class="ledger-wrap" aria-label="Proposal telemetry breakdown">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>Deal ID</th>
              <th>Client</th>
              <th>Industry</th>
              <th>Quarter</th>
              <th>Status</th>
              <th class="text-right">Value</th>
              <th class="text-right">Views</th>
              <th class="text-right">Avg Read</th>
              <th class="text-right">Days to Sign</th>
            </tr>
          </thead>
          <tbody>
            ${proposals.map(p => {
              const t = calcProposalTotals(p);
              const tel = p.telemetry || {};
              return `
                <tr>
                  <td class="deal-id-cell">${escapeHtml(p.id)}</td>
                  <td>
                    <button type="button" class="deal-title-btn" data-open-studio="${escapeHtml(p.id)}">${escapeHtml(p.clientName)}</button>
                    <div class="deal-client">${escapeHtml(p.title)}</div>
                  </td>
                  <td style="font-size:13px;color:var(--ink-secondary);">${escapeHtml(p.industry)}</td>
                  <td class="mono" style="font-size:12px;">${escapeHtml(p.quarter || 'Q4 2026')}</td>
                  <td><span class="status-badge status-${p.status.toLowerCase()}">${escapeHtml(p.status)}</span></td>
                  <td class="text-right deal-value">${formatMoney(t.grandTotal)}</td>
                  <td class="text-right mono" style="font-size:12.5px;">${tel.views || 0}</td>
                  <td class="text-right mono" style="font-size:12.5px;">${tel.avgReadMinutes || 0}m</td>
                  <td class="text-right mono" style="font-size:12.5px;">${tel.daysToSign ? `${tel.daysToSign}d` : '—'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </section>
    `;

    document.getElementById('btn-export-csv').addEventListener('click', exportPipelineCsv);
    document.getElementById('btn-analytics-pricing').addEventListener('click', () => {
      state.pricing.addons['sales-analytics'] = true;
      saveState(true);
      navigateTo('pricing');
    });
    main.querySelectorAll('[data-open-studio]').forEach(btn => {
      btn.addEventListener('click', () => navigateTo('studio', { proposalId: btn.getAttribute('data-open-studio') }));
    });
  }

  /* ---------- View 5: Trial & Pricing ---------- */

  function computePricingEstimate() {
    const cm = SEED.commercialModel;
    const { seats, monthlyProposals, billingCycle, addons } = state.pricing;
    const isTrialFit = monthlyProposals <= 3 && seats <= 2 && !Object.values(addons).some(Boolean);

    const extraSeats = Math.max(0, seats - cm.team.includedSeats);
    const extraSeatCost = extraSeats * cm.team.extraSeatInr;
    const addonCost = cm.addons.reduce((sum, a) => sum + (addons[a.id] ? a.priceInr : 0), 0);

    const monthlyBeforeDiscount = isTrialFit
      ? cm.trial.priceInr
      : cm.team.priceInr + extraSeatCost + addonCost;

    const discount = !isTrialFit && billingCycle === 'annual'
      ? Math.round(monthlyBeforeDiscount * (cm.team.annualDiscountPct / 100))
      : 0;
    const monthlyNet = monthlyBeforeDiscount - discount;
    const gstAmount = Math.round(monthlyNet * cm.gstRate);
    const totalPayable = monthlyNet + gstAmount;
    const hoursSaved = Math.round(monthlyProposals * 3.5);

    return {
      isTrialFit,
      baseInr: isTrialFit ? cm.trial.priceInr : cm.team.priceInr,
      extraSeats,
      extraSeatCost,
      addonCost,
      discount,
      monthlyNet,
      gstAmount,
      totalPayable,
      annualTotalNet: monthlyNet * 12,
      hoursSaved
    };
  }

  function renderPricing(main) {
    const cm = SEED.commercialModel;
    const est = computePricingEstimate();

    main.innerHTML = `
      <div class="view-header">
        <div>
          <div class="view-eyebrow">IT Services Deal Desk · Commercial Model &amp; Roadmap</div>
          <h1 class="view-title">Trial &amp; Pricing</h1>
          <p class="view-subtitle">Pilot on 3 live IT services deals with effort and margin awareness, scale to a recurring deal desk across sales and pre-sales pods, and expand into CRM/contract handoff—or bundle alongside BidLedger.</p>
        </div>
        <div class="view-header-actions">
          <div class="currency-mini" role="group" aria-label="Pricing currency switch">
            <button type="button" class="currency-pill${state.currency === 'INR' ? ' is-active' : ''}" id="pricing-curr-inr">₹ INR</button>
            <button type="button" class="currency-pill${state.currency === 'USD' ? ' is-active' : ''}" id="pricing-curr-usd">$ USD</button>
          </div>
          <button type="button" class="btn btn-primary" id="btn-pricing-top-trial">${state.trialEnrollment ? 'Trial Active ✓' : 'Start Paid Proposal Trial'}</button>
        </div>
      </div>

      ${state.trialEnrollment ? `
        <div class="trial-enrolled-bar">
          <div>
            <strong>Trial Enrolled:</strong> ${escapeHtml(state.trialEnrollment.companyName)} (${escapeHtml(state.trialEnrollment.workEmail)}) · Deal type: ${escapeHtml(state.trialEnrollment.dealType)} · First proposal target: ${escapeHtml(formatDate(state.trialEnrollment.startDate))}
          </div>
          <button type="button" class="btn btn-secondary btn-xs" id="btn-view-enrolled-deals">Open Deal Room</button>
        </div>
      ` : ''}

      <!-- 3-Stage Commercial Roadmap -->
      <section class="roadmap-grid" aria-label="Three-stage commercial model">
        <article class="stage-card">
          <div>
            <div class="stage-eyebrow">${escapeHtml(cm.trial.badge)}</div>
            <h2 class="stage-name">${escapeHtml(cm.trial.name)}</h2>
            <div class="stage-price">
              <span class="stage-price-num">${formatMoney(cm.trial.priceInr)}</span>
              <span class="stage-price-unit">/ trial</span>
            </div>
            <p class="stage-summary">Validate discovery-to-proposal turnaround and gross-margin discipline on 3 active IT services opportunities.</p>
            <ul class="stage-features">
              <li>Up to <strong>3 live scoped proposals</strong></li>
              <li>Effort &amp; gross-margin quick estimator</li>
              <li>Approved case studies &amp; Deal Room preview</li>
              <li>Print / A4 PDF export &amp; GST-ready tables</li>
            </ul>
          </div>
          <button type="button" class="btn btn-primary" style="width:100%;" id="btn-card-trial">${state.trialEnrollment ? 'View Trial Enrollment' : 'Start Paid Proposal Trial'}</button>
        </article>

        <article class="stage-card is-featured">
          <div>
            <div class="stage-eyebrow">${escapeHtml(cm.team.badge)}</div>
            <h2 class="stage-name">${escapeHtml(cm.team.name)}</h2>
            <div class="stage-price">
              <span class="stage-price-num">${formatMoney(cm.team.priceInr)}</span>
              <span class="stage-price-unit">/ month</span>
            </div>
            <p class="stage-summary">The recurring deal desk for IT service companies, systems integrators, and delivery-led consulting teams.</p>
            <ul class="stage-features">
              <li><strong>5 seats included</strong> (+${formatMoney(cm.team.extraSeatInr)}/extra seat)</li>
              <li>Unlimited proposals, pricing packages &amp; scopes</li>
              <li>Reusable case study, SLA &amp; DPDP block library</li>
              <li>Buyer dwell nudges &amp; CSV pipeline export</li>
            </ul>
          </div>
          <button type="button" class="btn btn-dark" style="width:100%;" id="btn-card-team">Configure Team Plan ↓</button>
        </article>

        <article class="stage-card">
          <div>
            <div class="stage-eyebrow">Stage 03 · Expansion &amp; Bundling</div>
            <h2 class="stage-name">Contract &amp; CRM Handoff</h2>
            <div class="stage-price">
              <span class="stage-price-num">Modular</span>
              <span class="stage-price-unit">add-ons</span>
            </div>
            <p class="stage-summary">Connect approved proposals to legal redlines, e-signatures, CRM sync, and optional BidLedger RFP bundling.</p>
            <ul class="stage-features">
              <li><strong>E-Signature Suite</strong> (+${formatMoney(6000)}/mo)</li>
              <li><strong>CLM &amp; Redlines</strong> (+${formatMoney(9000)}/mo)</li>
              <li><strong>Sales Analytics</strong> (+${formatMoney(5000)}/mo)</li>
              <li>CRM sync, approval gates &amp; BidLedger handoff</li>
            </ul>
          </div>
          <button type="button" class="btn btn-secondary" style="width:100%;" id="btn-card-expand">Enable All Expansion Modules</button>
        </article>
      </section>

      <!-- Interactive Calculator -->
      <section class="calc-layout" id="pricing-calculator" aria-label="Interactive seat and volume calculator">
        <div class="calc-panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px;">
            <div>
              <h2 class="calc-section-title">Interactive Seat &amp; Volume Calculator</h2>
              <p style="font-size:13px;color:var(--ink-secondary);">Tailor your deployment and preview estimated monthly investment and ROI.</p>
            </div>
            <div class="billing-switch" role="group" aria-label="Billing frequency">
              <button type="button" id="bill-monthly" class="${state.pricing.billingCycle === 'monthly' ? 'is-active' : ''}">Monthly</button>
              <button type="button" id="bill-annual" class="${state.pricing.billingCycle === 'annual' ? 'is-active' : ''}">Annual (−15%)</button>
            </div>
          </div>

          <div class="calc-control">
            <div class="calc-control-top">
              <label for="calc-seats" class="calc-control-label">Team Seats</label>
              <span class="calc-control-value" id="calc-seats-val">${state.pricing.seats} seats</span>
            </div>
            <input type="range" id="calc-seats" min="1" max="30" step="1" value="${state.pricing.seats}" />
            <div class="range-ticks"><span>1</span><span>5 included</span><span>15</span><span>30</span></div>
          </div>

          <div class="calc-control">
            <div class="calc-control-top">
              <label for="calc-volume" class="calc-control-label">Proposals Issued per Month</label>
              <span class="calc-control-value" id="calc-volume-val">${state.pricing.monthlyProposals} / mo</span>
            </div>
            <input type="range" id="calc-volume" min="1" max="60" step="1" value="${state.pricing.monthlyProposals}" />
            <div class="range-ticks"><span>1–3 (Trial fit)</span><span>15</span><span>30</span><span>60+</span></div>
          </div>

          <div class="calc-control">
            <div class="calc-control-top" style="margin-bottom:4px;">
              <span class="calc-control-label">Expansion Modules (Contract &amp; Sales Management)</span>
            </div>
            <div class="addon-toggle-list">
              ${cm.addons.map(a => {
                const active = Boolean(state.pricing.addons[a.id]);
                return `
                  <label class="addon-row${active ? ' is-active' : ''}">
                    <div class="addon-left">
                      <input type="checkbox" data-addon-toggle="${a.id}"${active ? ' checked' : ''} />
                      <div>
                        <div class="addon-name">${escapeHtml(a.name)}</div>
                        <div class="addon-desc">${escapeHtml(a.description)}</div>
                      </div>
                    </div>
                    <span class="addon-price">+${formatMoney(a.priceInr)}/mo</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <aside class="calc-summary" id="calc-summary">
          ${buildCalcSummaryHtml(est)}
        </aside>
      </section>
    `;

    // Bind Currency toggles
    document.getElementById('pricing-curr-inr').addEventListener('click', () => {
      state.currency = 'INR';
      saveState();
      renderPricing(main);
    });
    document.getElementById('pricing-curr-usd').addEventListener('click', () => {
      state.currency = 'USD';
      saveState();
      renderPricing(main);
    });

    // Buttons
    document.getElementById('btn-pricing-top-trial').addEventListener('click', openTrialModal);
    document.getElementById('btn-card-trial').addEventListener('click', openTrialModal);
    const enrolledDealsBtn = document.getElementById('btn-view-enrolled-deals');
    if (enrolledDealsBtn) enrolledDealsBtn.addEventListener('click', () => navigateTo('deal-room'));

    document.getElementById('btn-card-team').addEventListener('click', () => {
      state.pricing.monthlyProposals = Math.max(state.pricing.monthlyProposals, 10);
      state.pricing.seats = Math.max(state.pricing.seats, 5);
      saveState(true);
      renderPricing(main);
      const calcEl = document.getElementById('pricing-calculator');
      if (calcEl) calcEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.getElementById('btn-card-expand').addEventListener('click', () => {
      cm.addons.forEach(a => { state.pricing.addons[a.id] = true; });
      state.pricing.monthlyProposals = Math.max(state.pricing.monthlyProposals, 12);
      state.pricing.seats = Math.max(state.pricing.seats, 5);
      saveState(true);
      renderPricing(main);
      showToast('Enabled CLM, E-Signature & Sales Analytics modules', 'sage');
    });

    // Billing frequency
    document.getElementById('bill-monthly').addEventListener('click', () => {
      state.pricing.billingCycle = 'monthly';
      saveState(true);
      updatePricingSummaryDom();
      document.getElementById('bill-monthly').classList.add('is-active');
      document.getElementById('bill-annual').classList.remove('is-active');
    });
    document.getElementById('bill-annual').addEventListener('click', () => {
      state.pricing.billingCycle = 'annual';
      saveState(true);
      updatePricingSummaryDom();
      document.getElementById('bill-annual').classList.add('is-active');
      document.getElementById('bill-monthly').classList.remove('is-active');
    });

    // Sliders
    document.getElementById('calc-seats').addEventListener('input', e => {
      state.pricing.seats = Number(e.target.value);
      document.getElementById('calc-seats-val').textContent = `${state.pricing.seats} ${state.pricing.seats === 1 ? 'seat' : 'seats'}`;
      saveState(true);
      updatePricingSummaryDom();
    });

    document.getElementById('calc-volume').addEventListener('input', e => {
      state.pricing.monthlyProposals = Number(e.target.value);
      document.getElementById('calc-volume-val').textContent = `${state.pricing.monthlyProposals} / mo`;
      saveState(true);
      updatePricingSummaryDom();
    });

    // Add-on toggles
    main.querySelectorAll('[data-addon-toggle]').forEach(cb => {
      cb.addEventListener('change', e => {
        const id = cb.getAttribute('data-addon-toggle');
        state.pricing.addons[id] = e.target.checked;
        cb.closest('.addon-row').classList.toggle('is-active', e.target.checked);
        saveState(true);
        updatePricingSummaryDom();
      });
    });

    bindSummaryCta();
  }

  function buildCalcSummaryHtml(est) {
    const cm = SEED.commercialModel;
    const addonItems = cm.addons.filter(a => state.pricing.addons[a.id]);

    return `
      <div class="calc-rec-tag">Recommended Fit</div>
      <h3 class="calc-rec-name">${est.isTrialFit ? 'Paid Proposal Trial' : 'Monthly Team Subscription'}</h3>

      <div class="calc-breakdown">
        <div class="calc-line">
          <span>${est.isTrialFit ? 'Trial Package (up to 3 proposals)' : 'Base Team Plan (5 seats)'}</span>
          <span class="mono">${formatMoney(est.baseInr)}</span>
        </div>
        ${!est.isTrialFit && est.extraSeats > 0 ? `
          <div class="calc-line">
            <span>Extra Seats (${est.extraSeats} × ${formatMoney(cm.team.extraSeatInr)})</span>
            <span class="mono">${formatMoney(est.extraSeatCost)}</span>
          </div>
        ` : ''}
        ${!est.isTrialFit ? addonItems.map(a => `
          <div class="calc-line">
            <span>${escapeHtml(a.name)}</span>
            <span class="mono">${formatMoney(a.priceInr)}</span>
          </div>
        `).join('') : ''}
        ${est.discount > 0 ? `
          <div class="calc-line">
            <span>Annual Billing Savings (15%)</span>
            <span class="mono" style="color:var(--sage);">−${formatMoney(est.discount)}</span>
          </div>
        ` : ''}
        <div class="calc-line">
          <span>GST (18%)</span>
          <span class="mono">${formatMoney(est.gstAmount)}</span>
        </div>
      </div>

      <div class="calc-total-block">
        <span class="calc-total-label">${est.isTrialFit ? 'One-Time Trial Total' : 'Estimated Monthly Total'}</span>
        <span class="calc-total-num">${formatMoney(est.totalPayable)}</span>
      </div>

      <div class="calc-roi-note">
        At <strong>${state.pricing.monthlyProposals} proposals/month</strong>, teams typically reclaim <strong>~${est.hoursSaved} hours</strong> of drafting, formatting, and pricing QA each month.
      </div>

      <button type="button" class="btn btn-primary" style="width:100%;" id="btn-calc-start-trial">
        ${state.trialEnrollment ? 'Manage Trial Enrollment' : 'Start Paid Proposal Trial'}
      </button>

      ${state.currency === 'USD' ? `<div class="fx-disclaimer">Illustrative USD conversion at 1 USD = ₹${cm.fxRateUsdToInr}. Invoiced in INR unless USD wire requested.</div>` : `<div class="fx-disclaimer">All prices exclusive of 18% GST before summary line.</div>`}
    `;
  }

  function updatePricingSummaryDom() {
    const el = document.getElementById('calc-summary');
    if (!el) return;
    el.innerHTML = buildCalcSummaryHtml(computePricingEstimate());
    bindSummaryCta();
  }

  function bindSummaryCta() {
    const btn = document.getElementById('btn-calc-start-trial');
    if (btn) btn.addEventListener('click', openTrialModal);
  }

  function openTrialModal() {
    const existing = state.trialEnrollment;
    const defaultStart = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);

    openModal(
      existing ? 'Your Paid Proposal Trial' : 'Start Paid Proposal Trial',
      existing ? `
        <div style="padding:14px 16px;background:var(--sage-soft);border:1px solid var(--sage-border);border-radius:var(--radius-xs);margin-bottom:16px;">
          <div class="status-badge status-signed" style="margin-bottom:8px;">Enrollment Confirmed</div>
          <p style="font-size:14px;color:var(--ink-primary);"><strong>${escapeHtml(existing.companyName)}</strong> is enrolled in the <strong>${formatMoney(15000)} / trial</strong> programme (up to 3 live tailored proposals).</p>
          <p style="font-size:12.5px;color:var(--ink-secondary);margin-top:6px;">Contact: ${escapeHtml(existing.workEmail)} · Team size: ${escapeHtml(existing.teamSize)} · First proposal: ${escapeHtml(formatDate(existing.startDate))}</p>
        </div>
        <p style="font-size:13px;color:var(--ink-secondary);">Update your details below or jump directly to Proposal Studio to craft your first live deal room.</p>
        <form id="trial-form" class="field-grid" style="margin-top:14px;">
          <div class="field field-full">
            <label for="tr-company">Company Name</label>
            <input type="text" id="tr-company" class="text-input" value="${escapeHtml(existing.companyName)}" required />
          </div>
          <div class="field">
            <label for="tr-email">Work Email</label>
            <input type="email" id="tr-email" class="text-input" value="${escapeHtml(existing.workEmail)}" required />
          </div>
          <div class="field">
            <label for="tr-type">Primary Deal Type</label>
            <select id="tr-type" class="select-input">
              ${INDUSTRIES.map(i => `<option value="${i}"${existing.dealType === i ? ' selected' : ''}>${i}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="tr-size">Sales Team Size</label>
            <input type="number" id="tr-size" class="text-input" min="1" max="200" value="${escapeHtml(existing.teamSize)}" />
          </div>
          <div class="field">
            <label for="tr-date">First Proposal Target</label>
            <input type="date" id="tr-date" class="text-input" value="${escapeHtml(existing.startDate)}" />
          </div>
        </form>
      ` : `
        <p style="font-size:13.5px;color:var(--ink-secondary);margin-bottom:16px;line-height:1.55;">
          Launch up to <strong>3 live tailored B2B proposals</strong> with hosted deal rooms, buyer reading telemetry, and AI drafting for <strong class="mono">${formatMoney(15000)}</strong> (one-time trial). Creditable toward your first month if you upgrade to the Team plan (${formatMoney(18000)}/mo).
        </p>
        <form id="trial-form" class="field-grid">
          <div class="field field-full">
            <label for="tr-company">Company Name</label>
            <input type="text" id="tr-company" class="text-input" placeholder="e.g. Zenith Advisory Partners" required />
          </div>
          <div class="field">
            <label for="tr-email">Work Email</label>
            <input type="email" id="tr-email" class="text-input" placeholder="you@company.com" required />
          </div>
          <div class="field">
            <label for="tr-type">Primary Deal Type</label>
            <select id="tr-type" class="select-input">
              ${INDUSTRIES.map(i => `<option value="${i}">${i}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="tr-size">Sales Team Size</label>
            <input type="number" id="tr-size" class="text-input" min="1" max="200" value="${state.pricing.seats}" />
          </div>
          <div class="field">
            <label for="tr-date">First Proposal Target</label>
            <input type="date" id="tr-date" class="text-input" value="${defaultStart}" />
          </div>
        </form>
      `,
      `
        <button type="button" class="btn btn-secondary" id="tr-cancel">Close</button>
        <button type="button" class="btn btn-primary" id="tr-submit">${existing ? 'Update Enrollment' : `Activate ${formatMoney(15000)} Trial`}</button>
      `,
      () => {
        document.getElementById('tr-cancel').addEventListener('click', closeModal);
        document.getElementById('tr-submit').addEventListener('click', () => {
          const companyName = document.getElementById('tr-company').value.trim();
          const workEmail = document.getElementById('tr-email').value.trim();
          const dealType = document.getElementById('tr-type').value;
          const teamSize = Number(document.getElementById('tr-size').value) || 5;
          const startDate = document.getElementById('tr-date').value || defaultStart;

          if (!companyName || !workEmail) {
            showToast('Please enter your Company Name and Work Email.');
            return;
          }

          state.trialEnrollment = {
            companyName,
            workEmail,
            dealType,
            teamSize,
            startDate,
            enrolledAt: new Date().toISOString()
          };
          saveState();
          closeModal();
          showToast(`Paid Proposal Trial activated for ${companyName}!`, 'sage');
          renderCurrentView();
        });
      }
    );
  }

  /* ---------- Main Render Dispatcher ---------- */

  function renderCurrentView() {
    const main = document.getElementById('app-main');
    if (!main) return;
    main.classList.toggle('is-studio-mode', state.activeView === 'studio');

    switch (state.activeView) {
      case 'studio':
        renderStudio(main);
        break;
      case 'blocks':
        renderBlockLibrary(main);
        break;
      case 'analytics':
        renderAnalytics(main);
        break;
      case 'pricing':
        renderPricing(main);
        break;
      case 'deal-room':
      default:
        state.activeView = 'deal-room';
        renderDealRoom(main);
        break;
    }
  }

  /* ---------- Bootstrap ---------- */

  function init() {
    // Global nav tabs (desktop + mobile)
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-view')));
    });

    document.getElementById('btn-brand-home').addEventListener('click', () => navigateTo('deal-room'));
    document.getElementById('btn-header-trial').addEventListener('click', openTrialModal);

    document.getElementById('btn-global-inr').addEventListener('click', () => {
      state.currency = 'INR';
      saveState();
      renderCurrentView();
    });
    document.getElementById('btn-global-usd').addEventListener('click', () => {
      state.currency = 'USD';
      saveState();
      renderCurrentView();
    });

    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      openConfirmModal(
        'Reset Demo Data',
        'Restore Pitchloom to the original seed proposals, reusable blocks, and default pricing settings? Any local edits and trial enrollments will be cleared.',
        'Reset Demo Data',
        () => {
          localStorage.removeItem(STORAGE_KEY);
          state = buildInitialState();
          saveState();
          updateHeaderControls();
          renderCurrentView();
          showToast('Workspace reset to default demo data', 'sage');
        },
        true
      );
    });

    // Escape closes modal
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const root = document.getElementById('modal-root');
        if (root && !root.hidden) closeModal();
      }
    });

    updateHeaderControls();
    saveState(true);
    renderCurrentView();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
