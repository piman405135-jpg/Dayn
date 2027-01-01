async function sbFetch(path, options = {}) {
  const url = SUPABASE_URL + path;
  const headers = {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + getToken(),
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  
  // اگر متد POST باشد و هدر Prefer ست نشده باشد، به صورت پیش‌فرض return=representation را اضافه کن
  if (options.method === 'POST' && !headers['Prefer']) {
    headers['Prefer'] = 'return=representation';
  }

  const fetchOptions = { method: options.method || 'GET', headers };
  if (options.body) fetchOptions.body = JSON.stringify(options.body);
  const res = await fetch(url, fetchOptions);
  if (!res.ok) { const text = await res.text(); throw new Error(text || ('خطا ' + res.status)); }
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch (e) { return text; }
}
