export const API_BASE = "http://127.0.0.1:8000";
const TOKEN_KEY = "mugesai_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const setToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

function messageFrom(data, status) {
  const detail = data?.detail;
  if (Array.isArray(detail)) return detail[0]?.msg || "Invalid input";
  if (detail) return detail;
  return status === 401 ? "Please log in to continue" : "Request failed";
}

export async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => null);

  if (res.status === 401 && token && path !== "/auth/login") {
    setToken(null);
    window.location.assign("/login");
  }

  if (!res.ok) {
    const err = new Error(messageFrom(data, res.status));
    err.status = res.status;
    throw err;
  }
  return data;
}