import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:3001",
  headers: { "Content-Type": "application/json" },
});

// ── Attach JWT to every outgoing request ──────────────────────────────────────
api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem("auth-storage");
    if (raw) {
      const token = JSON.parse(raw)?.state?.token as string | undefined;
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // localStorage unavailable (SSR / test environments) — skip silently
  }
  return config;
});

// ── On 401 from a DATA route → clear persisted session ───────────────────────
// We do NOT do window.location redirects here — that causes infinite redirect
// loops when React Router is also trying to navigate. Instead we just clear
// the session; React Router's <ProtectedRoute> will detect the missing token
// on the next render and navigate cleanly to /login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url: string = error.config?.url ?? "";
      // Only clear session for data routes, not auth routes (login/register)
      if (!url.startsWith("/auth")) {
        try {
          localStorage.removeItem("auth-storage");
        } catch {
          // ignore
        }
      }
    }
    return Promise.reject(error);
  }
);
