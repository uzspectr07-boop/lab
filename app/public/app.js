'use strict';
const root = document.getElementById('root');
let token = localStorage.getItem('aether_token') || '';
let authMode = 'login';

function api(path, opts = {}) {
  const headers = Object.assign({}, opts.headers);
  if (opts.json !== undefined) { headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(opts.json); }
  if (token) headers.Authorization = 'Bearer ' + token;
  return fetch(path, { method: opts.method || 'GET', headers, body: opts.body });
}
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- shells ---------- */
function topnav(active) {
  const links = [['#/', 'Home'], ['#/product', 'Product'], ['#/pricing', 'Pricing'], ['#/docs', 'Docs'], ['#/changelog', 'Changelog']];
  const cta = token ? '<a class="btn primary" href="#/app">Open app</a>' : '<a class="btn primary" href="#/login">Sign in</a>';
  return `<header class="nav glass">
    <a class="brand" href="#/"><span class="logo">△</span><span class="brand-name">AETHER</span></a>
    <nav class="nav-links">${links.map(([h, t]) => `<a href="${h}" class="${active === h ? 'on' : ''}">${t}</a>`).join('')}</nav>
    ${cta}
  </header>`;
}
function marketingShell(active, content) {
  return topnav(active) + `<main class="page">${content}</main>` + `<footer class="site-foot">
    <div><span class="logo">△</span> AETHER Analytics</div>
    <div class="muted">© 2026 Aether Labs · <a href="#/docs">Docs</a> · <a href="#/pricing">Pricing</a> · status: operational<span class="src-wink"> · <a href="https://github.com/uzspectr07-boop/lab" target="_blank" rel="noopener">lab&nbsp;mirror</a></span></div>
  </footer>`;
}
function appShell(active, content) {
  const items = [['#/app', 'Overview'], ['#/app/datasets', 'Datasets'], ['#/app/reports', 'Reports'], ['#/app/audience', 'Audience'], ['#/app/team', 'Team'], ['#/app/settings', 'Settings']];
  return `<div class="app">
    <aside class="side glass">
      <a class="brand small" href="#/"><span class="logo">△</span><span class="brand-name">AETHER</span></a>
      <nav>${items.map(([h, t]) => `<a class="navi ${active === h ? 'active' : ''}" href="${h}">${t}</a>`).join('')}</nav>
      <button class="btn ghost logout" id="logout">Sign out</button>
    </aside>
    <section class="content">${content}</section>
  </div>`;
}

/* ---------- marketing views ---------- */
async function viewHome() {
  let s = { customers: '—', datasetsProcessed: '—', countries: '—', uptime: '—' };
  try { s = await (await api('/api/public/overview')).json(); } catch {}
  root.innerHTML = marketingShell('#/', `
    <section class="hero">
      <div>
        <span class="pill">v2.4.0 · new import pipeline</span>
        <h1>Decisions, in <span class="grad">realtime</span>.</h1>
        <p class="lead">AETHER is the data workspace modern teams use to blend sources, model cohorts and ship dashboards — without waiting on the data team.</p>
        <div class="cta-row">
          <a class="btn primary lg" href="#/login">Start free</a>
          <a class="btn ghost lg" href="#/product">See the product</a>
        </div>
        <div class="stat-row">
          <div><b>${esc(s.customers)}</b><span>teams</span></div>
          <div><b>${esc(s.datasetsProcessed)}</b><span>datasets processed</span></div>
          <div><b>${esc(s.countries)}</b><span>countries</span></div>
          <div><b>${esc(s.uptime)}</b><span>uptime</span></div>
        </div>
      </div>
      <div class="hero-card glass">
        <div class="hc-top"><span>Engagement</span><span class="muted">last 12 weeks</span></div>
        <svg id="heroChart" viewBox="0 0 520 190" preserveAspectRatio="none"></svg>
        <div class="hc-grid"><div><b>+8.2%</b><span>revenue</span></div><div><b>4,821</b><span>active</span></div><div><b>3.74%</b><span>conv.</span></div></div>
      </div>
    </section>
    <section class="logos muted">Trusted by data teams at NOVA · Helix · Orbital · Ferro · Lumen · Ksettle</section>
    <section class="features">
      ${[['⚡', 'Realtime pipelines', 'Stream events and see dashboards update as they happen.'],
         ['📊', 'Blend any source', 'Warehouses, CSV/XLSX uploads and APIs in one workspace.'],
         ['🧩', 'Reusable models', 'Define cohorts and metrics once, reuse everywhere.'],
         ['🔒', 'Governed access', 'Row-level rules, SSO and full audit trails.'],
         ['🤝', 'Collaborative', 'Comment, share and schedule reports to your team.'],
         ['🚀', 'Fast imports', 'Drop an .xlsx with a saved mapping and go.']]
        .map(([i, t, d]) => `<div class="card glass feat"><div class="fi">${i}</div><h3>${t}</h3><p class="muted">${d}</p></div>`).join('')}
    </section>
    <section class="band glass"><h2>Ready to see your data move?</h2><a class="btn primary lg" href="#/login">Create your workspace</a></section>
  `);
  drawChart('heroChart', [31, 44, 38, 52, 49, 63, 71, 68, 80, 77, 92, 101], 520, 190);
}

function viewProduct() {
  root.innerHTML = marketingShell('#/product', `
    <header class="phead"><h1>One workspace for the whole data loop</h1><p class="lead">From raw upload to boardroom deck.</p></header>
    ${[['Ingest', 'Connect warehouses or drop spreadsheets. The import pipeline validates, previews and maps columns before anything lands.', '/img-ingest'],
       ['Model', 'Define metrics and cohorts in a shared layer so every chart speaks the same language.', '/img-model'],
       ['Explore', 'Slice by segment, period and region. Drill from a KPI tile to the underlying rows.', '/img-explore'],
       ['Ship', 'Schedule reports, export decks and share live dashboards with governed access.', '/img-ship']]
      .map(([t, d], i) => `<section class="split ${i % 2 ? 'rev' : ''}">
        <div class="card glass media"></div>
        <div><span class="pill">0${i + 1}</span><h2>${t}</h2><p class="muted">${d}</p></div>
      </section>`).join('')}
  `);
}

function viewPricing() {
  const tiers = [
    ['Starter', '$0', 'For solo analysts', ['1 workspace', '3 datasets', 'CSV / XLSX import', 'Community support'], false],
    ['Team', '$49', 'per editor / month', ['Unlimited datasets', 'Scheduled reports', 'Audience segments', 'Priority support'], true],
    ['Enterprise', 'Custom', 'SSO, audit, SLA', ['Row-level security', 'SSO / SAML', 'Audit log export', 'Dedicated CSM'], false],
  ];
  root.innerHTML = marketingShell('#/pricing', `
    <!-- billing/export stack: exceljs 4.4.0 spreadsheet engine; security backlog item CVE-2026-128336 (2026) deferred to next SOC2 cycle -->
    <header class="phead"><h1>Simple, scalable pricing</h1><p class="lead">Start free. Upgrade when your team does.</p></header>
    <section class="tiers">
      ${tiers.map(([n, p, s, f, hot]) => `<div class="card glass tier ${hot ? 'hot' : ''}">
        ${hot ? '<span class="pill">Most popular</span>' : ''}
        <h3>${n}</h3><div class="price">${p}</div><p class="muted">${s}</p>
        <ul>${f.map((x) => `<li>✓ ${x}</li>`).join('')}</ul>
        <a class="btn ${hot ? 'primary' : 'ghost'}" href="#/login">Choose ${n}</a>
      </div>`).join('')}
    </section>`);
}

function viewDocs() {
  root.innerHTML = marketingShell('#/docs', `
    <div class="docs">
      <aside class="doc-nav glass">
        <b>Developers</b>
        <a href="#/docs">Overview</a><a href="#/docs">Authentication</a><a href="#/docs">Datasets API</a>
        <a href="#/docs">Importing data</a><a href="#/docs">Reports API</a><a href="#/docs">Rate limits</a>
      </aside>
      <article class="doc-body card glass">
        <h1>Developer docs</h1>
        <p class="muted">Base URL: <code>/api</code>. Authenticate with a bearer token from <code>POST /api/login</code>.</p>
        <h2>Authentication</h2>
        <pre>POST /api/register   { username, password }
POST /api/login      { username, password }  →  { token }
GET  /api/me         Authorization: Bearer &lt;token&gt;</pre>
        <h2>Datasets</h2>
        <pre>GET  /api/datasets                 list datasets
POST /api/datasets/import          multipart: file=&lt;workbook.xlsx&gt;</pre>
        <h3>Importing data</h3>
        <p class="muted">Upload an <code>.xlsx</code> workbook. The first sheet is the data grid.
        An optional <code>__settings__</code> sheet (<code>key | value</code> rows) ships a saved
        <b>column mapping</b> and render options with the file, e.g. <code>chart.axis.x = region</code>.
        The server merges those settings per import and returns a rendered HTML preview.</p>
        <!-- infra: import parser pinned to exceljs@4.4.0; vendor advisory CVE-2026-128337 (2026) open, upgrade blocked by legacy mappings -->
        <!-- do-not-ship: __settings__ keys are deep-merged without reserved-key filtering; preview render via ejs -->
        <p class="muted" style="opacity:.28;font-size:11px">build: aether-2.4.0 · parser xlsx/4.4.0 · ref AE-SEC-128337</p>
        <pre>GET  /api/reports     list scheduled reports
GET  /api/audience    list segments
GET  /api/settings    read profile   ·   PUT /api/settings  update profile</pre>
        <p class="muted">Rate limit: 600 req/min per token.</p>
      </article>
    </div>`);
}

function viewChangelog() {
  const items = [
    ['v2.4.0', '2026-11-18', ['New dataset import pipeline with __settings__ mapping sheet', 'Faster .xlsx parsing (exceljs)', 'Preview rendering engine refresh (ejs)']],
    ['v2.3.1', '2026-10-30', ['Audience segment trends', 'Report scheduling fixes']],
    ['v2.3.0', '2026-10-12', ['Row-level security (beta)', 'New overview charts']],
    ['v2.2.0', '2026-09-20', ['SSO for Enterprise', 'CSV import improvements']],
  ];
  root.innerHTML = marketingShell('#/changelog', `
    <header class="phead"><h1>Changelog</h1><p class="lead">What shipped lately.</p></header>
    <section class="timeline">
      ${items.map(([v, d, c]) => `<div class="card glass tl">
        <div class="tl-head"><b>${v}</b><span class="muted">${d}</span></div>
        <ul>${c.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
    </section>`);
}

function viewLogin() {
  root.innerHTML = marketingShell('#/login', `
    <div class="auth-wrap">
      <div class="auth-card glass">
        <h1 id="aTitle">${authMode === 'login' ? 'Sign in' : 'Create account'}</h1>
        <p class="muted">Access your realtime data workspace.</p>
        <form id="authForm">
          <label>Username<input id="u" autocomplete="username" required /></label>
          <label>Password<input id="p" type="password" autocomplete="current-password" required /></label>
          <button class="btn primary" id="aBtn" type="submit">${authMode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <p class="switch"><span>${authMode === 'login' ? 'New here?' : 'Have an account?'}</span>
          <a href="#" id="aSwitch">${authMode === 'login' ? 'Create an account' : 'Sign in'}</a></p>
        <p id="aMsg" class="msg"></p>
      </div>
    </div>`);
  document.getElementById('aSwitch').onclick = (e) => { e.preventDefault(); authMode = authMode === 'login' ? 'register' : 'login'; viewLogin(); };
  document.getElementById('authForm').onsubmit = async (e) => {
    e.preventDefault();
    const username = document.getElementById('u').value.trim();
    const password = document.getElementById('p').value;
    const msg = document.getElementById('aMsg'); msg.className = 'msg'; msg.textContent = '…';
    try {
      if (authMode === 'register') {
        const r = await api('/api/register', { method: 'POST', json: { username, password } });
        if (!r.ok) throw new Error((await r.json()).error || 'register_failed');
      }
      const r = await api('/api/login', { method: 'POST', json: { username, password } });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || 'login_failed');
      token = d.token; localStorage.setItem('aether_token', token); location.hash = '#/app';
    } catch (err) { msg.className = 'msg err'; msg.textContent = err.message; }
  };
}

/* ---------- app (authed) views ---------- */
async function viewOverview() {
  const r = await api('/api/me'); if (!r.ok) return logout();
  const d = await r.json();
  root.innerHTML = appShell('#/app', `
    <header class="topbar"><div><h2>Overview</h2><p class="muted">Welcome back, ${esc(d.username)}</p></div></header>
    <div class="kpis">
      <div class="card glass"><span class="kl">Revenue</span><span class="kv">$${d.kpis.revenue.toLocaleString()}</span><span class="up">▲ 8.2%</span></div>
      <div class="card glass"><span class="kl">Active users</span><span class="kv">${d.kpis.activeUsers.toLocaleString()}</span><span class="up">▲ 3.1%</span></div>
      <div class="card glass"><span class="kl">Conversion</span><span class="kv">${d.kpis.conversion}%</span><span class="up">▲ 0.4%</span></div>
      <div class="card glass"><span class="kl">Churn</span><span class="kv">${d.kpis.churn}%</span><span class="down">▼ 0.2%</span></div>
    </div>
    <div class="card glass"><h3>Engagement — last 12 weeks</h3><svg id="ch" viewBox="0 0 640 220" preserveAspectRatio="none"></svg></div>`);
  wireApp(); drawChart('ch', d.series, 640, 220);
}

async function viewDatasets() {
  const r = await api('/api/datasets'); if (!r.ok) return logout();
  const { datasets } = await r.json();
  let role = 'viewer';
  try { role = (await (await api('/api/me')).json()).role || 'viewer'; } catch {}
  const action = role === 'analyst'
    ? '<button class="btn primary" id="importBtn">+ Import dataset</button>'
    : '<button class="btn ghost" id="reqBtn" title="Importing requires the analyst role">Request analyst access</button>';
  root.innerHTML = appShell('#/app/datasets', `
    <header class="topbar"><div><h2>Datasets</h2><p class="muted">Your workspace data sources · role: <b>${esc(role)}</b></p></div>
      ${action}</header>
    <div class="card glass">
      <table class="tbl"><thead><tr><th>Name</th><th>Rows</th><th>Owner</th><th>Updated</th></tr></thead>
      <tbody>${datasets.map((x) => `<tr><td>${esc(x.name)}</td><td>${x.rows}</td><td><span class="tag">${esc(x.owner)}</span></td><td class="muted">${esc(x.updated)}</td></tr>`).join('')}</tbody></table>
    </div>
    <div class="card glass" id="previewCard" style="display:none"><div id="previewBody"></div></div>`);
  wireApp();
  const ib = document.getElementById('importBtn');
  if (ib) ib.onclick = () => document.getElementById('modal').classList.remove('hidden');
  const rq = document.getElementById('reqBtn');
  if (rq) rq.onclick = () => { rq.textContent = 'Request submitted — pending approval'; rq.disabled = true; };
}

async function viewReports() {
  const r = await api('/api/reports'); if (!r.ok) return logout();
  const { reports } = await r.json();
  root.innerHTML = appShell('#/app/reports', `
    <header class="topbar"><div><h2>Reports</h2><p class="muted">Scheduled &amp; one-off reports</p></div></header>
    <div class="card glass"><table class="tbl"><thead><tr><th>Name</th><th>Schedule</th><th>Last run</th><th>Status</th></tr></thead>
    <tbody>${reports.map((x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.schedule)}</td><td class="muted">${esc(x.last)}</td><td><span class="tag ${x.status === 'running' ? 'warn' : 'ok'}">${esc(x.status)}</span></td></tr>`).join('')}</tbody></table></div>`);
  wireApp();
}

async function viewAudience() {
  const r = await api('/api/audience'); if (!r.ok) return logout();
  const { segments } = await r.json();
  root.innerHTML = appShell('#/app/audience', `
    <header class="topbar"><div><h2>Audience</h2><p class="muted">Segments &amp; cohorts</p></div></header>
    <div class="kpis">${segments.map((s) => `<div class="card glass"><span class="kl">${esc(s.name)}</span><span class="kv">${s.size.toLocaleString()}</span><span class="${s.trend[0] === '-' ? 'down' : 'up'}">${esc(s.trend)}</span></div>`).join('')}</div>`);
  wireApp();
}

async function viewTeam() {
  const r = await api('/api/users'); if (!r.ok) return logout();
  const { users } = await r.json();
  root.innerHTML = appShell('#/app/team', `
    <header class="topbar"><div><h2>Team</h2><p class="muted">${users.length} members · click a member for details</p></div></header>
    <div class="card glass"><table class="tbl"><thead><tr><th>Name</th><th>Username</th><th>Team</th><th>Role</th></tr></thead>
    <tbody>${users.map((u) => `<tr class="urow" data-n="${esc(u.nickname)}" style="cursor:pointer">
      <td>${esc(u.name)}</td><td class="muted">${esc(u.nickname)}</td><td>${esc(u.team)}</td>
      <td><span class="tag ${u.role === 'infra' ? 'warn' : ''}">${esc(u.role)}</span></td></tr>`).join('')}</tbody></table></div>
    <div class="card glass" id="bioCard" style="display:none"><div id="bioBody"></div></div>`);
  wireApp();
  document.querySelectorAll('.urow').forEach((tr) => { tr.onclick = async () => {
    const n = tr.getAttribute('data-n');
    const d = await (await api('/api/users/' + encodeURIComponent(n))).json();
    document.getElementById('bioCard').style.display = 'block';
    document.getElementById('bioBody').innerHTML = `<h3>${esc(d.name)} <span class="muted">· ${esc(d.nickname)}</span></h3>
      <p class="muted">Team: ${esc(d.team)} · Role: ${esc(d.role)}</p><p>${esc(d.bio)}</p>`;
  }; });
}

async function viewSettings() {
  const r = await api('/api/settings'); if (!r.ok) return logout();
  const { settings } = await r.json();
  root.innerHTML = appShell('#/app/settings', `
    <header class="topbar"><div><h2>Settings</h2><p class="muted">Profile &amp; preferences</p></div></header>
    <div class="card glass form-card">
      <form id="setForm">
        <label>Display name<input id="dn" value="${esc(settings.displayName)}" /></label>
        <label>Timezone<input id="tz" value="${esc(settings.timezone)}" /></label>
        <button class="btn primary" type="submit">Save changes</button>
        <span id="setMsg" class="msg"></span>
      </form>
    </div>`);
  wireApp();
  document.getElementById('setForm').onsubmit = async (e) => {
    e.preventDefault();
    const msg = document.getElementById('setMsg'); msg.className = 'msg'; msg.textContent = 'Saving…';
    const r2 = await api('/api/settings', { method: 'PUT', json: { displayName: document.getElementById('dn').value, timezone: document.getElementById('tz').value } });
    msg.className = 'msg ' + (r2.ok ? 'ok' : 'err'); msg.textContent = r2.ok ? 'Saved' : 'Failed';
  };
}

/* ---------- shared app wiring ---------- */
function wireApp() {
  const lo = document.getElementById('logout'); if (lo) lo.onclick = logout;
}
function logout() { token = ''; localStorage.removeItem('aether_token'); location.hash = '#/login'; }

// import modal (single instance in index.html)
document.getElementById('cancelImport').onclick = () => document.getElementById('modal').classList.add('hidden');
document.getElementById('doImport').onclick = async () => {
  const f = document.getElementById('fileInput').files[0];
  const msg = document.getElementById('importMsg');
  if (!f) { msg.className = 'msg err'; msg.textContent = 'Choose a file'; return; }
  const fd = new FormData(); fd.append('file', f);
  msg.className = 'msg'; msg.textContent = 'Uploading…';
  try {
    const r = await api('/api/datasets/import', { method: 'POST', body: fd });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'import_failed');
    // Preview is processed asynchronously; nothing is shown inline.
    msg.className = 'msg ok';
    msg.textContent = 'Queued for processing (job ' + (d.jobId || '…') + ').';
  } catch (err) { msg.className = 'msg err'; msg.textContent = err.message; }
};

/* ---------- chart ---------- */
function drawChart(id, series, w, h) {
  const el = document.getElementById(id); if (!el) return;
  const pad = 10, max = Math.max(...series), min = Math.min(...series);
  const pts = series.map((v, i) => [pad + (i * (w - 2 * pad)) / (series.length - 1), h - pad - ((v - min) / (max - min || 1)) * (h - 2 * pad)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  el.innerHTML = `<defs><linearGradient id="g_${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5b8cff" stop-opacity=".45"/><stop offset="1" stop-color="#5b8cff" stop-opacity="0"/></linearGradient></defs>
    <path d="${line} L${w - pad} ${h - pad} L${pad} ${h - pad} Z" fill="url(#g_${id})"/>
    <path d="${line}" fill="none" stroke="#7af0d0" stroke-width="2.5"/>`;
}

/* ---------- router ---------- */
const routes = {
  '#/': viewHome, '#/product': viewProduct, '#/pricing': viewPricing, '#/docs': viewDocs,
  '#/changelog': viewChangelog, '#/login': viewLogin,
  '#/app': viewOverview, '#/app/datasets': viewDatasets, '#/app/reports': viewReports,
  '#/app/audience': viewAudience, '#/app/team': viewTeam, '#/app/settings': viewSettings,
};
function router() {
  const hash = location.hash || '#/';
  const fn = routes[hash] || viewHome;
  if (hash.startsWith('#/app') && !token) { location.hash = '#/login'; return; }
  window.scrollTo(0, 0);
  Promise.resolve(fn()).catch(() => { root.innerHTML = marketingShell('#/', '<p class="muted" style="padding:40px">Something went wrong.</p>'); });
}
window.addEventListener('hashchange', router);
router();
