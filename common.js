const SUPABASE_URL = "https://lhorryzwxbedfjxjgcmd.supabase.co";
const SUPABASE_KEY = "sb_publishable_g7I5FPG8eGyCuZ07Wpw6rw_vxYBNJfx";

function getToken() {
  return localStorage.getItem('sb_access_token') || SUPABASE_KEY;
}
function getUserIdSync() {
  return localStorage.getItem('sb_user_id') || null;
}
function getOrgId() {
  return localStorage.getItem('sb_org_id') || null;
}
function requireAuth() {
  if (!localStorage.getItem('sb_access_token')) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}
async function sbFetch(path, options = {}) {
  const url = SUPABASE_URL + path;
  const headers = {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + getToken(),
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const fetchOptions = { method: options.method || 'GET', headers };
  if (options.body) fetchOptions.body = JSON.stringify(options.body);
  const res = await fetch(url, fetchOptions);
  if (!res.ok) { const text = await res.text(); throw new Error(text || ('خطا ' + res.status)); }
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch (e) { return text; }
}
function formatNumber(n) {
  if (n === null || n === undefined || isNaN(n)) return '۰';
  return Number(n).toLocaleString('fa-IR');
}
function formatDate(d) {
  if (!d) return '—';
  try {
    const date = new Date(d);
    if (isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' });
  } catch (e) { return '—'; }
}
async function updateContactBalance(contactName, amountChange) {
  try {
    if (!contactName) return;
    const userId = getUserIdSync();
    const contacts = await sbFetch('/rest/v1/contacts?select=*&user_id=eq.' + userId + '&name=eq.' + encodeURIComponent(contactName));
    if (Array.isArray(contacts) && contacts.length > 0) {
      const c = contacts[0];
      const newBalance = (Number(c.balance) || 0) + amountChange;
      await sbFetch('/rest/v1/contacts?id=eq.' + c.id, { method: 'PATCH', body: { balance: newBalance } });
    }
  } catch (e) { console.warn('updateContactBalance:', e); }
}
