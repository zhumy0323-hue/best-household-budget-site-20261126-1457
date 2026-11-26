// Hearth & Ledger — the whole household budget app in one module.
// Hash routes: #/ (dashboard) · #/transactions · #/budgets · #/goals · #/reports
// Data lives in localStorage ('hl-data-v1'); the seed in data.js is only the
// first load. Every chart is hand-drawn inline SVG — no libraries, no network.

import { HOUSEHOLD, CATEGORIES, BUDGETS, GOALS, MONTHS, TRANSACTIONS } from './data.js';

const KEY = 'hl-data-v1';
const app = document.getElementById('app');
const MONTH_LABELS = { '2026-10': 'October 2026', '2026-11': 'November 2026' };

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (Array.isArray(d.transactions) && d.budgets && Array.isArray(d.goals)) return d;
    }
  } catch { /* corrupted storage: fall through to the seed */ }
  return {
    transactions: structuredClone(TRANSACTIONS),
    budgets: structuredClone(BUDGETS),
    goals: structuredClone(GOALS),
    month: HOUSEHOLD.month,
  };
}
let state = load();
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n, cents = true) => '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
const signed = (n) => (n < 0 ? '−' : '+') + money(n);
const catOf = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
const monthTx = (m) => state.transactions.filter((t) => t.date.startsWith(m));
const monthIncome = (m) => monthTx(m).filter((t) => t.type === 'income').reduce((s, t) => s - t.amount, 0);
const monthSpent = (m) => monthTx(m).filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
const catSpent = (m, cat) => monthTx(m).filter((t) => t.type === 'expense' && t.category === cat).reduce((s, t) => s + t.amount, 0);
const fmtDate = (d) => { const [, mm, dd] = d.split('-'); return `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+mm - 1]} ${+dd}`; };

function monthNav() {
  const months = Object.keys(MONTH_LABELS);
  const i = months.indexOf(state.month);
  const prev = months[Math.max(0, i - 1)], next = months[Math.min(months.length - 1, i + 1)];
  return `<div class="monthnav" role="group" aria-label="Choose month">
    <button data-month="${prev}" ${i === 0 ? 'disabled' : ''} aria-label="Previous month">‹</button>
    <strong>${MONTH_LABELS[state.month]}</strong>
    <button data-month="${next}" ${i === months.length - 1 ? 'disabled' : ''} aria-label="Next month">›</button>
  </div>`;
}

// ---------- charts (hand-drawn SVG, no libraries) ----------
function donut(spending) {
  const total = spending.reduce((s, x) => s + x.amount, 0) || 1;
  const R = 70, C = 2 * Math.PI * R;
  let off = 0;
  const rings = spending.map((x) => {
    const len = (x.amount / total) * C;
    const s = `<circle r="${R}" cx="90" cy="90" fill="none" stroke="${x.color}" stroke-width="26"
      stroke-dasharray="${Math.max(len - 2, 0)} ${C - Math.max(len - 2, 0)}" stroke-dashoffset="${-off}" />`;
    off += len;
    return s;
  }).join('');
  return `<svg viewBox="0 0 180 180" class="donut" role="img" aria-label="Spending by category">
    <circle r="${R}" cx="90" cy="90" fill="none" stroke="#efe9dc" stroke-width="26" />${rings}
    <text x="90" y="84" text-anchor="middle" class="donut-total">${money(total, false)}</text>
    <text x="90" y="104" text-anchor="middle" class="donut-label">spent</text></svg>`;
}

function groupedBars() {
  // October vs November, per spending category (savings excluded: it is a transfer, not spending).
  const cats = CATEGORIES.filter((c) => c.id !== 'savings' && c.id !== 'other');
  const rows = cats.map((c) => ({ label: c.label, color: c.color, oct: catSpent('2026-10', c.id), nov: catSpent('2026-11', c.id) }));
  const max = Math.max(...rows.flatMap((r) => [r.oct, r.nov]), 1);
  const W = 640, barH = 18, gap = 30, top = 34;
  const scale = (v) => (v / max) * (W - 150);
  let y = top;
  const body = rows.map((r) => {
    const s = `<g>
      <text x="0" y="${y + 13}" class="bar-label">${r.label}</text>
      <rect x="118" y="${y}" width="${Math.max(scale(r.oct), 1)}" height="${barH}" rx="3" fill="#c9bfa9" />
      <text x="${118 + scale(r.oct) + 6}" y="${y + 13}" class="bar-val">${money(r.oct, false)}</text>
      <rect x="118" y="${y + barH + 3}" width="${Math.max(scale(r.nov), 1)}" height="${barH}" rx="3" fill="${r.color}" />
      <text x="${118 + scale(r.nov) + 6}" y="${y + barH + 16}" class="bar-val">${money(r.nov, false)}</text>
    </g>`;
    y += barH * 2 + gap;
    return s;
  }).join('');
  const H = y + 8;
  return `<svg viewBox="0 0 ${W} ${H}" class="bars" role="img" aria-label="October versus November spending by category">
    <text x="118" y="14" class="bar-legend"><tspan fill="#8a7f6a">▬ October</tspan>   <tspan fill="#1f4d3a">▬ November</tspan></text>
    ${body}</svg>`;
}

function trendLine() {
  const W = 640, H = 220, padL = 52, padB = 28, padT = 18;
  const max = Math.max(...MONTHS.map((m) => m.spent)) * 1.15;
  const x = (i) => padL + (i * (W - padL - 16)) / (MONTHS.length - 1);
  const y = (v) => H - padB - (v / max) * (H - padB - padT);
  const pts = MONTHS.map((m, i) => `${x(i)},${y(m.spent)}`).join(' ');
  const area = `${padL},${H - padB} ${pts} ${x(MONTHS.length - 1)},${H - padB}`;
  const dots = MONTHS.map((m, i) => `<circle cx="${x(i)}" cy="${y(m.spent)}" r="4.5" fill="#1f4d3a" />
    <text x="${x(i)}" y="${y(m.spent) - 10}" text-anchor="middle" class="trend-val">${money(m.spent, false)}</text>
    <text x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === MONTHS.length - 1 ? 'end' : 'middle'}" class="trend-month">${m.label}</text>`).join('');
  const grid = [0.25, 0.5, 0.75].map((f) => {
    const gy = H - padB - f * (H - padB - padT);
    return `<line x1="${padL}" y1="${gy}" x2="${W - 16}" y2="${gy}" stroke="#e7dfcd" />
      <text x="${padL - 8}" y="${gy + 4}" text-anchor="end" class="trend-grid">${money(max * f, false)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="trend" role="img" aria-label="Monthly spending, June to November 2026">
    ${grid}<polygon points="${area}" fill="#1f4d3a" opacity="0.10" />
    <polyline points="${pts}" fill="none" stroke="#1f4d3a" stroke-width="2.5" stroke-linejoin="round" />${dots}</svg>`;
}

// ---------- shared bits ----------
function alertBanner() {
  const over = CATEGORIES.filter((c) => {
    const limit = (state.budgets[state.month] || {})[c.id];
    return limit && catSpent(state.month, c.id) > limit;
  });
  if (!over.length) return '';
  return `<div class="alert" role="alert"><strong>Over budget:</strong> ${over.map((c) =>
    `${c.label} is ${money(catSpent(state.month, c.id) - state.budgets[state.month][c.id])} over its ${money(state.budgets[state.month][c.id], false)} limit`).join(' · ')}
    <a href="#/budgets">Review budgets →</a></div>`;
}

function txRow(t, editable) {
  const c = catOf(t.category);
  const amt = t.type === 'income'
    ? `<td class="num income">${signed(t.amount)}</td>`
    : `<td class="num expense">−${money(t.amount)}</td>`;
  return `<tr>
    <td>${fmtDate(t.date)}</td>
    <td>${esc(t.description)}</td>
    <td><span class="chip" style="--chip:${c.color}">${c.icon} ${c.label}</span></td>
    ${amt}
    ${editable ? `<td class="actions"><button class="mini" data-edit="${t.id}">Edit</button>
      <button class="mini danger" data-del="${t.id}">Delete</button></td>` : ''}
  </tr>`;
}

function addForm() {
  return `<form id="add-form" class="card add-form">
    <h2>Add a transaction</h2>
    <label>Date <input type="date" name="date" value="2026-11-26" required></label>
    <label>Description <input type="text" name="description" placeholder="e.g. Weekly shop — GreenMart" maxlength="80" required></label>
    <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
    <label>Amount ($) <input type="number" name="amount" min="0.01" step="any" placeholder="0.00" required></label>
    <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
    <button class="btn primary" type="submit">Add transaction</button>
    <p class="form-note" id="add-msg" aria-live="polite"></p>
  </form>`;
}

// ---------- pages ----------
function dashboard() {
  const m = state.month;
  const income = monthIncome(m), spent = monthSpent(m), left = income - spent;
  const rate = income ? Math.round(((income - spent) / income) * 1000) / 10 : 0;
  const spendCats = CATEGORIES
    .map((c) => ({ ...c, amount: catSpent(m, c.id) })).filter((x) => x.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const recent = monthTx(m).filter((t) => t.type === 'expense')
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 8);
  const limits = state.budgets[m] || {};
  const budgetRows = CATEGORIES.filter((c) => limits[c.id])
    .map((c) => ({ c, spent: catSpent(m, c.id), limit: limits[c.id] }))
    .sort((a, b) => b.spent / b.limit - a.spent / a.limit).slice(0, 4);
  const goals = state.goals.filter((g) => g.saved < g.target).slice(0, 3);
  return `
  <div class="pagehead"><div><h1>Good evening, Linden household</h1>
  <p>${MONTH_LABELS[m]} so far — ${HOUSEHOLD.members.join(' · ')}. Everything below is live: add a transaction and watch the totals move.</p></div>${monthNav()}</div>
  ${alertBanner()}
  <section class="stats" aria-label="Month summary">
    <div class="stat"><span>Income</span><strong class="income">${money(income, false)}</strong><small>3 paydays this month</small></div>
    <div class="stat"><span>Spent</span><strong>${money(spent, false)}</strong><small>across ${monthTx(m).filter((t) => t.type === 'expense').length} expenses</small></div>
    <div class="stat"><span>Left to spend</span><strong class="${left < 0 ? 'expense' : ''}">${money(left, false)}</strong><small>${left < 0 ? 'over income — tighten up' : 'on track for the month'}</small></div>
    <div class="stat"><span>Savings rate</span><strong>${rate}%</strong><small>${money(1200, false)} moved to savings</small></div>
  </section>
  <div class="grid2">
    <section class="card"><h2>Where the money went</h2>${donut(spendCats)}
      <ul class="legend">${spendCats.map((x) => `<li><span class="dot" style="background:${x.color}"></span>${x.label}<b>${money(x.amount, false)}</b><i>${Math.round((x.amount / spent) * 100)}%</i></li>`).join('')}</ul>
      <p><a href="#/reports">Compare with October →</a></p></section>
    <section class="card"><h2>Budgets closest to the edge</h2>
      ${budgetRows.map(({ c, spent: s, limit }) => {
        const pct = Math.min(Math.round((s / limit) * 100), 100);
        const over = s > limit;
        return `<div class="budget-line"><div class="bl-head"><span>${c.label}</span><span>${money(s, false)} of ${money(limit, false)}</span></div>
        <div class="bar"><i style="width:${pct}%;background:${over ? '#b3382e' : pct > 85 ? '#c98a2f' : '#1f4d3a'}"></i></div>
        <small class="${over ? 'over' : ''}">${over ? `${money(s - limit)} over — move money or slow down` : `${pct}% used · ${money(limit - s, false)} left`}</small></div>`;
      }).join('')}
      <p><a href="#/budgets">Manage all budgets →</a></p></section>
  </div>
  <div class="grid2">
    <section class="card"><h2>Recent spending</h2>
      <table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${recent.map((t) => txRow(t, false)).join('')}</tbody></table>
      <p><a href="#/transactions">All transactions →</a></p></section>
    <section class="card"><h2>Savings goals</h2>
      ${goals.map((g) => {
        const pct = Math.min(Math.round((g.saved / g.target) * 100), 100);
        return `<div class="goal-line"><div class="bl-head"><span>${esc(g.name)}</span><span>${money(g.saved, false)} of ${money(g.target, false)}</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div><small>${pct}% · ${money(g.target - g.saved, false)} to go by ${g.deadline}</small></div>`;
      }).join('')}
      <p><a href="#/goals">All goals &amp; contributions →</a></p>
      <p class="tip"><strong>Household tip:</strong> the emergency fund is ${money(12000 - 8450, false)} short of six months of essentials. The ${money(1200, false)} monthly transfer gets it there by June.</p></section>
  </div>`;
}

function transactionsPage() {
  const m = state.month;
  const rows = monthTx(m).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  return `
  <div class="pagehead"><div><h1>Transactions</h1><p>${MONTH_LABELS[m]} — ${rows.length} entries. Add, edit or delete anything; it saves in this browser.</p></div>${monthNav()}</div>
  ${alertBanner()}
  <div class="grid2 tx-layout">
    <section class="card"><h2>All ${MONTH_LABELS[m]} entries</h2>
      <div class="filters">
        <label>Category <select id="f-cat"><option value="">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
        <label>Search <input type="search" id="f-q" placeholder="Search description…"></label>
        <label>Type <select id="f-type"><option value="">All</option><option value="expense">Expenses</option><option value="income">Income</option></select></label>
      </div>
      <table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody id="tx-body">${rows.map((t) => txRow(t, true)).join('')}</tbody></table>
      <p id="tx-count" class="muted">${rows.length} shown · ${money(monthSpent(m), false)} spent · ${money(monthIncome(m), false)} in</p></section>
    ${addForm()}
  </div>
  <dialog id="edit-dialog"><form method="dialog" id="edit-form">
    <h2>Edit transaction</h2>
    <input type="hidden" name="id">
    <label>Date <input type="date" name="date" required></label>
    <label>Description <input type="text" name="description" maxlength="80" required></label>
    <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
    <label>Amount ($) <input type="number" name="amount" min="0.01" step="any" required></label>
    <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
    <div class="dialog-actions"><button class="btn" value="cancel" formnovalidate>Cancel</button>
    <button class="btn primary" id="edit-save" value="save">Save changes</button></div>
  </form></dialog>`;
}

function budgetsPage() {
  const m = state.month;
  const limits = state.budgets[m] || {};
  const totalLimit = Object.values(limits).reduce((s, v) => s + v, 0);
  const totalSpent = monthSpent(m);
  const rows = CATEGORIES.filter((c) => limits[c.id]).map((c) => {
    const s = catSpent(m, c.id), limit = limits[c.id];
    const pct = Math.round((s / limit) * 100);
    const over = s > limit;
    return `<article class="card budget-card ${over ? 'over-card' : ''}">
      <div class="bl-head"><h3><span class="dot" style="background:${c.color}"></span>${c.label}</h3>
      <span class="pct ${over ? 'over' : ''}">${pct}%</span></div>
      <div class="bar big"><i style="width:${Math.min(pct, 100)}%;background:${over ? '#b3382e' : pct > 85 ? '#c98a2f' : '#1f4d3a'}"></i></div>
      <p class="bl-nums"><strong>${money(s, false)}</strong> spent of <strong>${money(limit, false)}</strong> limit</p>
      <p class="${over ? 'over' : 'muted'}">${over ? `${money(s - limit)} over budget` : `${money(limit - s, false)} left · about ${money((limit - s) / 5, false)} a day for the rest of the month`}</p>
      <label class="limit-edit">Monthly limit $ <input type="number" min="0" step="10" value="${limit}" data-limit="${c.id}">
      <button class="mini" data-save-limit="${c.id}">Save</button></label>
    </article>`;
  }).join('');
  return `
  <div class="pagehead"><div><h1>Budgets</h1><p>${MONTH_LABELS[m]} limits. Change a limit and the bars, the dashboard and the warnings update at once.</p></div>${monthNav()}</div>
  ${alertBanner()}
  <section class="stats"><div class="stat"><span>Total budgeted</span><strong>${money(totalLimit, false)}</strong><small>across ${Object.keys(limits).length} categories</small></div>
  <div class="stat"><span>Total spent</span><strong>${money(totalSpent, false)}</strong><small>${Math.round((totalSpent / totalLimit) * 100)}% of the plan</small></div>
  <div class="stat"><span>Under / over plan</span><strong class="${totalSpent > totalLimit ? 'expense' : ''}">${money(totalLimit - totalSpent, false)} ${totalSpent > totalLimit ? 'over' : 'under'}</strong><small>housing is fixed; the rest is choice</small></div></section>
  <div class="budget-grid">${rows}</div>
  <p class="muted">Limits are saved in this browser. Dining out is the usual leak — three takeaways last month added up to ${money(194, false)}.</p>`;
}

function goalsPage() {
  const cards = state.goals.map((g) => {
    const pct = Math.min(Math.round((g.saved / g.target) * 100), 100);
    const done = g.saved >= g.target;
    const monthsLeft = Math.max(1, Math.ceil((new Date(g.deadline) - new Date('2026-11-26')) / (30 * 864e5)));
    const perMonth = done ? 0 : Math.ceil((g.target - g.saved) / monthsLeft);
    return `<article class="card goal-card ${done ? 'done' : ''}">
      <div class="bl-head"><h3>${esc(g.name)}</h3><span class="pct">${pct}%</span></div>
      <div class="bar big"><i style="width:${pct}%"></i></div>
      <p class="bl-nums"><strong>${money(g.saved, false)}</strong> of <strong>${money(g.target, false)}</strong> · due ${g.deadline}</p>
      <p class="muted">${esc(g.note)}</p>
      ${done ? '<p class="done-note">✓ Goal reached — nicely done.</p>'
        : `<p class="muted">About <strong>${money(perMonth, false)} a month</strong> gets there on time.</p>
      <form class="contribute" data-goal="${g.id}">
        <label>Add $ <input type="number" name="amount" min="1" step="any" value="50" required></label>
        <button class="btn primary" type="submit">Contribute</button>
      </form>`}
    </article>`;
  }).join('');
  return `
  <div class="pagehead"><div><h1>Savings goals</h1><p>What the household is saving towards, and how fast each pot is filling.</p></div></div>
  <div class="goal-grid">${cards}</div>
  <section class="card"><h2>Start a new goal</h2>
    <form id="goal-form" class="inline-form">
      <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" maxlength="60" required></label>
      <label>Target $ <input type="number" name="target" min="1" step="any" placeholder="1000" required></label>
      <label>Already saved $ <input type="number" name="saved" min="0" step="any" value="0" required></label>
      <label>Deadline <input type="date" name="deadline" value="2027-06-30" required></label>
      <button class="btn primary" type="submit">Add goal</button>
    </form><p class="form-note" id="goal-msg" aria-live="polite"></p></section>`;
}

function reportsPage() {
  const m = state.month, other = m === '2026-11' ? '2026-10' : '2026-11';
  // Spending here excludes the savings transfer, so it matches the donut and
  // the grouped bars; the transfer is shown separately on the dashboard.
  const spent = monthSpent(m) - catSpent(m, 'savings');
  const prev = monthSpent(other) - catSpent(other, 'savings');
  const delta = prev ? Math.round(((spent - prev) / prev) * 1000) / 10 : 0;
  const rows = CATEGORIES.filter((c) => c.id !== 'savings')
    .map((c) => ({ c, now: catSpent(m, c.id), then: catSpent(other, c.id) }))
    .filter((r) => r.now > 0 || r.then > 0)
    .sort((a, b) => b.now - a.now);
  // Only categories with a meaningful October base count for rise/fall, so a
  // $18 → $105 "Other" line cannot win the headline.
  const comparable = rows.filter((r) => r.then >= 50 && r.c.id !== 'other');
  const biggestRise = comparable.map((r) => ({ ...r, d: (r.now - r.then) / r.then }))
    .sort((a, b) => b.d - a.d)[0];
  const biggestFall = comparable.map((r) => ({ ...r, d: (r.now - r.then) / r.then }))
    .sort((a, b) => a.d - b.d)[0];
  return `
  <div class="pagehead"><div><h1>Reports</h1><p>${MONTH_LABELS[m]} against ${MONTH_LABELS[other]}. Figures come from the same transactions you can edit on the Transactions page.</p></div>${monthNav()}</div>
  <section class="stats"><div class="stat"><span>${MONTH_LABELS[m]} spending</span><strong>${money(spent, false)}</strong><small>excluding the ${money(1200, false)} savings transfer</small></div>
  <div class="stat"><span>vs ${MONTH_LABELS[other]}</span><strong class="${delta > 0 ? 'expense' : 'income'}">${delta > 0 ? '+' : ''}${delta}%</strong><small>${money(Math.abs(spent - prev), false)} ${spent > prev ? 'more' : 'less'} than ${MONTH_LABELS[other]}</small></div>
  <div class="stat"><span>Biggest rise</span><strong>${biggestRise.c.label}</strong><small>${biggestRise.d > 0 ? '+' : ''}${Math.round(biggestRise.d * 100)}% · ${money(biggestRise.then, false)} → ${money(biggestRise.now, false)}</small></div>
  <div class="stat"><span>Biggest saving</span><strong>${biggestFall.c.label}</strong><small>${Math.round(biggestFall.d * 100)}% · ${money(biggestFall.then, false)} → ${money(biggestFall.now, false)}</small></div></section>
  <div class="grid2">
    <section class="card"><h2>October vs November, by category</h2>${groupedBars()}
      <p class="muted">Dining out jumped with Jonas's birthday dinner (${money(113.6)} on Nov 22); groceries rose ${money(227, false)} on October with the Thanksgiving shop; pets jumped with Biscuit's annual vet check (${money(72)}).</p></section>
    <section class="card"><h2>Spending trend — six months</h2>${trendLine()}
      <p class="muted">November is the dearest month so far (${money(5489, false)}) — the car service and Jonas's birthday dinner pushed it past July's ${money(5240, false)}.</p></section>
  </div>
  <section class="card"><h2>Category table — ${MONTH_LABELS[m]} vs ${MONTH_LABELS[other]}</h2>
    <table class="tx"><thead><tr><th>Category</th><th class="num">${MONTH_LABELS[other]}</th><th class="num">${MONTH_LABELS[m]}</th><th class="num">Change</th><th>Budget check</th></tr></thead>
    <tbody>${rows.map(({ c, now, then }) => {
      const d = then ? Math.round(((now - then) / then) * 100) : null;
      const limit = (state.budgets[m] || {})[c.id];
      const check = limit ? (now > limit ? `<span class="over">over by ${money(now - limit)}</span>` : `<span class="ok">within ${money(limit, false)} limit</span>`) : '<span class="muted">no limit set</span>';
      return `<tr><td><span class="chip" style="--chip:${c.color}">${c.icon} ${c.label}</span></td>
        <td class="num">${money(then, false)}</td><td class="num">${money(now, false)}</td>
        <td class="num ${d > 0 ? 'expense' : 'income'}">${d === null ? '—' : (d > 0 ? '+' : '') + d + '%'}</td><td>${check}</td></tr>`;
    }).join('')}</tbody></table>
    <p><a href="#/budgets">Adjust the limits these are checked against →</a></p></section>
  <section class="card"><h2>What the numbers say</h2><ul class="insights">
    <li><strong>Dining out is the leak.</strong> ${money(catSpent(m, 'dining'), false)} in ${MONTH_LABELS[m]} against a ${money(state.budgets[m].dining, false)} limit — the only category over budget two months running.</li>
    <li><strong>Groceries ran over.</strong> ${money(catSpent(m, 'groceries'), false)} against a ${money(state.budgets[m].groceries, false)} limit — the Thanksgiving shop (${money(96.8)}) and the bulk pantry run (${money(88.9)}) did it. December's limit goes up, or the takeaway budget comes down.</li>
    <li><strong>The car cost ${money(catSpent(m, 'transport'), false)}.</strong> The ${money(132.5)} service on Nov 18 was planned; without it transport would be ${money(catSpent(m, 'transport') - 132.5, false)}.</li>
    <li><strong>Savings held.</strong> ${money(1200, false)} went to the emergency fund on Nov 24, keeping the savings rate at ${monthIncome(m) ? Math.round(((monthIncome(m) - monthSpent(m)) / monthIncome(m)) * 1000) / 10 : 0}%.</li>
  </ul></section>`;
}

function missing() {
  return `<h1>Page not found</h1><p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}

// ---------- render & wiring ----------
const PAGES = { '': dashboard, transactions: transactionsPage, budgets: budgetsPage, goals: goalsPage, reports: reportsPage };

function render() {
  window.__shotReady = false;
  const route = (location.hash.match(/^#\/([a-z]*)/) || [])[1] || '';
  const page = PAGES[route] || missing;
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
  document.title = `${{ '': 'Dashboard', transactions: 'Transactions', budgets: 'Budgets', goals: 'Savings goals', reports: 'Reports' }[route] ?? 'Hearth & Ledger'} | Hearth & Ledger`;
  app.innerHTML = page();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refresh() { render(); }

app.addEventListener('click', (e) => {
  const monthBtn = e.target.closest('[data-month]');
  if (monthBtn && !monthBtn.disabled) { state.month = monthBtn.dataset.month; save(); refresh(); return; }
  const del = e.target.closest('[data-del]');
  if (del) {
    const t = state.transactions.find((x) => x.id === del.dataset.del);
    if (t && confirm(`Delete "${t.description}" (${money(Math.abs(t.amount))})?`)) {
      state.transactions = state.transactions.filter((x) => x.id !== del.dataset.del);
      save(); refresh();
    }
    return;
  }
  const edit = e.target.closest('[data-edit]');
  if (edit) {
    const t = state.transactions.find((x) => x.id === edit.dataset.edit);
    if (!t) return;
    const dlg = document.getElementById('edit-dialog');
    const f = document.getElementById('edit-form');
    f.id.value = t.id; f.date.value = t.date; f.description.value = t.description;
    f.category.value = t.category; f.amount.value = Math.abs(t.amount); f.type.value = t.type;
    dlg.showModal();
    return;
  }
  const saveLimit = e.target.closest('[data-save-limit]');
  if (saveLimit) {
    const input = document.querySelector(`input[data-limit="${saveLimit.dataset.saveLimit}"]`);
    const v = Number(input.value);
    if (Number.isFinite(v) && v >= 0) {
      state.budgets[state.month][saveLimit.dataset.saveLimit] = v;
      save(); refresh();
    } else { input.focus(); }
  }
});

app.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  // NB: the edit form has an input named "id", which shadows form.id —
  // always read the form's own id attribute, never f.id.
  const fid = f.getAttribute('id');
  if (fid === 'add-form') {
    const amount = Number(f.amount.value);
    if (!Number.isFinite(amount) || amount <= 0) return;
    const type = f.type.value;
    const desc = f.description.value.trim();
    state.transactions.push({
      id: 't-' + Date.now().toString(36),
      date: f.date.value || state.month + '-26',
      description: desc,
      category: f.category.value,
      amount: type === 'income' ? -amount : amount,
      type,
    });
    save();
    refresh();
    document.getElementById('add-msg').textContent = `Added “${desc}” — ${money(amount)} · totals updated everywhere.`;
    return;
  }
  if (fid === 'edit-form') {
    const t = state.transactions.find((x) => x.id === f.elements.id.value);
    if (!t) return;
    const amount = Number(f.amount.value);
    t.date = f.date.value; t.description = f.description.value.trim();
    t.category = f.category.value; t.amount = f.type.value === 'income' ? -amount : amount;
    t.type = f.type.value;
    save(); document.getElementById('edit-dialog').close(); refresh();
    return;
  }
  if (fid === 'goal-form') {
    const target = Number(f.target.value), savedAmt = Number(f.saved.value);
    if (!Number.isFinite(target) || target <= 0) return;
    state.goals.push({
      id: 'g-' + Date.now().toString(36), name: f.name.value.trim(),
      target, saved: savedAmt, deadline: f.deadline.value || '2027-06-30',
      note: 'Added by the household.',
    });
    save();
    document.getElementById('goal-msg').textContent = `Goal “${f.name.value.trim()}” added.`;
    refresh();
    return;
  }
  if (f.classList.contains('contribute')) {
    const g = state.goals.find((x) => x.id === f.dataset.goal);
    const amount = Number(f.amount.value);
    if (g && Number.isFinite(amount) && amount > 0) {
      g.saved = Math.min(g.saved + amount, g.target * 4);
      save(); refresh();
    }
  }
});

app.addEventListener('input', (e) => {
  if (!['f-cat', 'f-q', 'f-type'].includes(e.target.id)) return;
  const cat = document.getElementById('f-cat').value;
  const q = document.getElementById('f-q').value.trim().toLowerCase();
  const type = document.getElementById('f-type').value;
  const rows = monthTx(state.month).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .filter((t) => (!cat || t.category === cat) && (!type || t.type === type)
      && (!q || t.description.toLowerCase().includes(q)));
  document.getElementById('tx-body').innerHTML = rows.map((t) => txRow(t, true)).join('')
    || '<tr><td colspan="5" class="muted">Nothing matches — try clearing the filters.</td></tr>';
  const spent = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const inc = rows.filter((t) => t.type === 'income').reduce((s, t) => s - t.amount, 0);
  document.getElementById('tx-count').textContent = `${rows.length} shown · ${money(spent, false)} spent · ${money(inc, false)} in`;
});

document.getElementById('reset-demo').addEventListener('click', () => {
  if (confirm('Reset all data to the original demo figures? Your edits will be lost.')) {
    localStorage.removeItem(KEY);
    state = load();
    refresh();
  }
});

window.addEventListener('hashchange', render);
render();
