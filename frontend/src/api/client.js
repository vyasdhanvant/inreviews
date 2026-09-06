const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function fetchAPI(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  search: (params) => fetchAPI(`/search?${new URLSearchParams(params).toString()}`),
  autocomplete: (q) => fetchAPI(`/search/autocomplete?q=${encodeURIComponent(q)}`),
  getEntity: (id) => fetchAPI(`/entity/${id}`),
};
