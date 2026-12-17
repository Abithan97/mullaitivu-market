export async function api(path, { method = 'GET', body, form } = {}) {
  const token = localStorage.getItem('token');
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch('/api' + path, { method, headers, body: form || (body && JSON.stringify(body)) });
  const data = await res.json().catch(() => ({}));
  if(res.status===401 && data.message==='sessionExpired' && token===localStorage.getItem('token')) window.dispatchEvent(new Event('session-expired'))
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
