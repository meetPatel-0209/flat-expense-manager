/**
 * Flat Expense Manager API (Google Apps Script Web App).
 * Bind this script to your spreadsheet: Extensions > Apps Script.
 * Set the admin key in Project Settings > Script properties: ADMIN_ID and ADMIN_PASSWORD.
 * Public reads (GET ?action=public) return anonymised data only.
 * Every write and every full read requires ADMIN_ID + ADMIN_PASSWORD and is checked here, server-side.
 */
const TZ = 'Asia/Kolkata';
const SHEETS = {
  members:  { name: 'Members',      cols: ['id','name','monthly_rent','joining_date','leaving_date','is_active'] },
  payments: { name: 'RentPayments', cols: ['id','member_id','amount','payment_date','payment_month','payment_year','payment_method','notes'] },
  expenses: { name: 'Expenses',     cols: ['id','title','category','amount','paid_by','expense_date','notes','bill_url','payment_mode','split_among'] },
  settings: { name: 'Settings',     cols: ['setting_name','setting_value'] }
};
const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const fail_ = m => out_({ ok: false, error: m });

function sh_(k) {
  const d = SHEETS[k], ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(d.name);
  if (!s) s = ss.insertSheet(d.name);
  if (s.getLastRow() === 0) { s.appendRow(d.cols); return s; }
  // Existing sheet: keep its column order, add any missing columns at the end (never overwrites data).
  const hdr = hdr_(s);
  d.cols.forEach(c => { if (hdr.indexOf(c) < 0) { s.getRange(1, hdr.length + 1).setValue(c); hdr.push(c); } });
  return s;
}
function hdr_(s) { return s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map(String); }
function read_(k) {
  const v = sh_(k).getDataRange().getValues(), h = v.shift();
  return v.filter(r => r[0] !== '').map(r => {
    const o = {};
    h.forEach((c, i) => { let x = r[i]; if (x instanceof Date) x = Utilities.formatDate(x, TZ, 'yyyy-MM-dd'); o[c] = x; });
    if (k === 'members') o.is_active = String(o.is_active).toUpperCase() !== 'FALSE';
    return o;
  });
}
function settings_() {
  const o = {}; read_('settings').forEach(r => o[r.setting_name] = r.setting_value); return o;
}
function publicData_() {
  const st = settings_();
  if (String(st.public_dashboard_enabled).toUpperCase() === 'FALSE') throw new Error('The public dashboard is switched off.');
  return {
    members:  read_('members').map(x => ({ id: x.id, monthly_rent: x.monthly_rent, joining_date: x.joining_date, leaving_date: x.leaving_date, is_active: x.is_active })),
    payments: read_('payments').map(x => ({ id: x.id, amount: x.amount, payment_date: x.payment_date, payment_month: x.payment_month, payment_year: x.payment_year })),
    expenses: read_('expenses').map(x => ({ id: x.id, title: x.title, category: x.category, amount: x.amount, expense_date: x.expense_date })),
    settings: { opening_balance: st.opening_balance, monthly_rent: st.monthly_rent }
  };
}
function adminData_() {
  return { members: read_('members'), payments: read_('payments'), expenses: read_('expenses'), settings: settings_() };
}
function same_(a, b) {
  a = String(a || ''); b = String(b || '');
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
function authed_(id, pw) {
  const p = PropertiesService.getScriptProperties();
  const rid = p.getProperty('ADMIN_ID'), rpw = p.getProperty('ADMIN_PASSWORD');
  if (!rid || !rpw || rpw.length < 8) throw new Error('ADMIN_ID / ADMIN_PASSWORD are not set in Script properties (password min 8 chars).');
  const a = same_(id, rid), b = same_(pw, rpw);
  return a && b;
}
// Stop spreadsheet formula injection: text that starts with = + - @ is stored as plain text.
const clean_ = v => (typeof v === 'string' && /^[=+\-@]/.test(v)) ? "'" + v : v;

function doGet(e) {
  try {
    if (e.parameter.action === 'public') return out_({ ok: true, data: publicData_() });
    return fail_('Unknown action. Admin requests must use POST.');
  } catch (err) { return fail_(err.message); }
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const b = JSON.parse(e.postData.contents);
    if (!authed_(b.id, b.key)) return fail_('Wrong admin ID or password.');
    if (b.action === 'adminAll') return out_({ ok: true, data: adminData_() });
    lock.waitLock(15000);
    if (['add','update','delete'].indexOf(b.action) < 0 || ['members','payments','expenses'].indexOf(b.entity) < 0) return fail_('Unsupported request.');
    return out_({ ok: true, data: write_(b.action, b.entity, b.record || {}) });
  } catch (err) { return fail_(err.message); }
  finally { try { lock.releaseLock(); } catch (x) {} }
}
function validate_(entity, r) {
  if (entity !== 'members' && !(Number(r.amount) > 0)) throw new Error('Amount must be greater than zero.');
  if (entity === 'members' && r.monthly_rent !== undefined && !(Number(r.monthly_rent) >= 0)) throw new Error('Invalid monthly rent.');
  if (entity === 'expenses' && r.title !== undefined && !String(r.title).trim()) throw new Error('Title is required.');
}
function write_(op, entity, rec) {
  const d = SHEETS[entity], s = sh_(entity), h = hdr_(s), ic = h.indexOf('id');
  if (op !== 'delete' && !(op === 'update' && entity === 'members' && rec.amount === undefined)) validate_(entity, rec);
  if (op === 'add') {
    rec.id = Utilities.getUuid().slice(0, 8);
    s.appendRow(h.map(c => rec[c] === undefined ? '' : clean_(rec[c])));
    return rec;
  }
  const v = s.getDataRange().getValues();
  const i = v.findIndex((r, j) => j > 0 && String(r[ic]) === String(rec.id));
  if (i < 0) throw new Error('Record not found.');
  if (op === 'delete') {
    if (entity === 'members') throw new Error('Members keep their payment history and cannot be deleted. Mark them inactive instead.');
    s.deleteRow(i + 1); return { id: rec.id };
  }
  const row = h.map((c, k) => rec[c] === undefined ? v[i][k] : clean_(rec[c]));
  s.getRange(i + 1, 1, 1, row.length).setValues([row]);
  return rec;
}

/** Optional: run once from the editor to add sample rows. Only fills sheets that have no data rows; never overwrites. */
function seedSampleData() {
  const names = ['Meet','Utsav','Chirag','Kittu','Vivek','Dipesh','Rushang','Sidharth','Harsh','Darshan','Shyam'];
  const empty = k => sh_(k).getLastRow() < 2;
  if (empty('members')) names.forEach((n, i) => sh_('members').appendRow(['m' + (i + 1), n, 6500, '2026-12-01', '', true]));
  if (empty('settings')) [['monthly_rent', 6500], ['opening_balance', 0], ['public_dashboard_enabled', 'TRUE']].forEach(r => sh_('settings').appendRow(r));
  sh_('payments'); sh_('expenses');
}
