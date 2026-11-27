'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const multer = require('multer');
const ejs = require('ejs');
const { parseWorkbook } = require('./lib/importer');

const PORT = Number(process.env.PORT) || 3000;
const UPLOAD_DIR = process.env.UPLOAD_DIR || '/var/www/aether/uploads';
const PREVIEW_TPL = fs.readFileSync(path.join(__dirname, 'views', 'preview.ejs'), 'utf8');

const app = express();
app.use(express.json({ limit: '256kb' }));
app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html' }));

const upload = multer({ dest: UPLOAD_DIR, limits: { fileSize: 2 * 1024 * 1024 } });

// --- Minimal account layer (in-memory; this is a lab) ---
const users = new Map(); // username -> { passhash }
const sessions = new Map(); // token -> username

function hash(pw) {
  return crypto.createHash('sha256').update(String(pw)).digest('hex');
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const username = sessions.get(token);
  if (!username) return res.status(401).json({ error: 'unauthorized' });
  req.username = username;
  next();
}

app.post('/api/register', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password || !/^[a-zA-Z0-9_]{3,32}$/.test(username)) {
    return res.status(400).json({ error: 'invalid_username' });
  }
  if (users.has(username)) return res.status(409).json({ error: 'exists' });
  // New accounts start as 'viewer'. Importing datasets needs the 'analyst' role.
  users.set(username, { passhash: hash(password), role: 'viewer', profile: { displayName: username, timezone: 'UTC' } });
  res.json({ ok: true });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const u = users.get(username);
  if (!u || u.passhash !== hash(password)) {
    return res.status(401).json({ error: 'bad_credentials' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, username);
  res.json({ ok: true, token, username });
});

app.get('/api/me', auth, (req, res) => {
  const u = users.get(req.username) || {};
  res.json({
    username: req.username,
    role: u.role || 'viewer',
    workspace: 'default',
    kpis: {
      revenue: 182340,
      activeUsers: 4821,
      conversion: 3.74,
      churn: 1.9,
    },
    series: [31, 44, 38, 52, 49, 63, 71, 68, 80, 77, 92, 101],
  });
});

// --- Public marketing data (no auth) ---
app.get('/api/public/overview', (_req, res) => {
  res.json({ customers: 1240, datasetsProcessed: 58213, countries: 37, uptime: '99.98%' });
});

// --- Workspace data (auth) — realistic surface to explore ---
const DATASETS = [
  { id: 'ds_q3_revenue', name: 'Q3 Revenue by region', rows: 1204, updated: '2026-11-21', owner: 'finance' },
  { id: 'ds_signups', name: 'Signups funnel (weekly)', rows: 860, updated: '2026-11-19', owner: 'growth' },
  { id: 'ds_churn_cohorts', name: 'Churn cohorts 2026', rows: 2310, updated: '2026-11-15', owner: 'product' },
  { id: 'ds_ad_spend', name: 'Ad spend vs CAC', rows: 540, updated: '2026-11-12', owner: 'marketing' },
];
app.get('/api/datasets', auth, (_req, res) => res.json({ datasets: DATASETS }));

app.get('/api/reports', auth, (_req, res) => res.json({
  reports: [
    { id: 'rep_board', name: 'Board monthly deck', schedule: 'Monthly', last: '2026-11-01', status: 'ready' },
    { id: 'rep_growth', name: 'Growth weekly', schedule: 'Weekly', last: '2026-11-24', status: 'ready' },
    { id: 'rep_exec', name: 'Exec KPI snapshot', schedule: 'Daily', last: '2026-11-26', status: 'running' },
  ],
}));

app.get('/api/audience', auth, (_req, res) => res.json({
  segments: [
    { id: 'seg_power', name: 'Power users', size: 1820, trend: '+6.1%' },
    { id: 'seg_trial', name: 'Trial (14d)', size: 540, trend: '+12.0%' },
    { id: 'seg_dormant', name: 'Dormant 90d', size: 970, trend: '-3.4%' },
    { id: 'seg_enterprise', name: 'Enterprise', size: 88, trend: '+1.2%' },
  ],
}));

// --- Team directory (auth) — 20 members; one is the infra on-call ---
const TEAM = (() => {
  const first = ['Aziz', 'Dilnoza', 'Jahongir', 'Kamola', 'Rustam', 'Malika', 'Sardor', 'Nigora', 'Bobur', 'Zarina', 'Ulugbek', 'Feruza', 'Otabek', 'Gulnora', 'Shahzod', 'Madina', 'Jasur', 'Sevara', 'Temur', 'Nodir'];
  const last = ['Karimov', 'Yusupova', 'Alimov', 'Rashidova', 'Tashkentov', 'Sobirova', 'Qodirov', 'Ergasheva', 'Nazarov', 'Umarova', 'Saidov', 'Ibragimova', 'Xolmatov', 'Yakubova', 'Mirzaev', 'Olimova', 'Rahimov', 'Kamolova', 'Abdullaev', 'Saidov'];
  const roles = ['analyst', 'analyst', 'viewer', 'analyst', 'viewer', 'analyst', 'viewer', 'analyst', 'viewer', 'analyst', 'viewer', 'analyst', 'viewer', 'analyst', 'viewer', 'analyst', 'viewer', 'analyst', 'viewer', 'infra'];
  return first.map((f, i) => {
    const nickname = (f[0] + last[i]).toLowerCase(); // corporate login: first initial + last name
    return { nickname, name: `${f} ${last[i]}`, role: roles[i], team: ['Finance', 'Growth', 'Product', 'Marketing', 'Platform'][i % 5] };
  });
})();
const BIOS = {
  'nsaidov': "Infra / on-call. I onboard new boxes and SSH access. Standard temp SSH password scheme for new accounts: the word \"Str4tusCloud\" followed by my 3-digit desk PIN (ask facilities, or just brute the 3 digits). Please rotate it after your first login.",
};
app.get('/api/users', auth, (_req, res) => res.json({ users: TEAM }));
app.get('/api/users/:nickname', auth, (req, res) => {
  const u = TEAM.find((x) => x.nickname === String(req.params.nickname).toLowerCase());
  if (!u) return res.status(404).json({ error: 'not_found' });
  res.json(Object.assign({}, u, { bio: BIOS[u.nickname] || `${u.name} works on the ${u.team} team.` }));
});

app.get('/api/settings', auth, (req, res) => {
  const u = users.get(req.username) || {};
  res.json({ settings: Object.assign({ displayName: req.username, timezone: 'UTC', role: u.role || 'viewer' }, u.profile) });
});
app.put('/api/settings', auth, (req, res) => {
  const u = users.get(req.username);
  const b = req.body || {};
  // Persist the submitted profile fields.
  u.profile = Object.assign({}, u.profile, {
    displayName: String(b.displayName || (u.profile && u.profile.displayName) || req.username).slice(0, 64),
    timezone: String(b.timezone || (u.profile && u.profile.timezone) || 'UTC').slice(0, 48),
  });
  // Apply any other submitted attributes too (keeps the profile model flexible).
  if (typeof b.role === 'string') u.role = b.role;
  res.json({ ok: true, settings: Object.assign({ role: u.role }, u.profile) });
});

// --- Dataset import: analyst-only; preview is rendered asynchronously (queued) ---
app.post('/api/datasets/import', auth, upload.single('file'), async (req, res) => {
  const u = users.get(req.username) || {};
  if (u.role !== 'analyst') return res.status(403).json({ error: 'analyst_role_required' });
  if (!req.file) return res.status(400).json({ error: 'no_file' });
  try {
    const buffer = fs.readFileSync(req.file.path);
    const { rows } = await parseWorkbook(buffer);
    // Preview is rendered server-side for the async job; the HTML is not
    // returned in the response (fetch it later from the job once ready).
    try { ejs.render(PREVIEW_TPL, { rows }, {}); } catch (_) { /* preview deferred */ }
    res.json({ status: 'queued', jobId: crypto.randomBytes(6).toString('hex') });
  } catch (err) {
    console.error('[import] failed:', err && err.message);
    res.status(500).json({ error: 'import_failed' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AETHER Analytics listening on :${PORT}`);
});
