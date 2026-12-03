const BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const store = {
  get access() {
    return localStorage.getItem("sf_access");
  },
  get refresh() {
    return localStorage.getItem("sf_refresh");
  },
  set(a, r) {
    localStorage.setItem("sf_access", a);
    if (r) localStorage.setItem("sf_refresh", r);
  },
  clear() {
    localStorage.removeItem("sf_access");
    localStorage.removeItem("sf_refresh");
  },
};

function flatten(d) {
  if (typeof d === "string") return d;
  if (d.detail) return d.detail;
  return Object.entries(d)
    .map(([k, v]) => `${k}: ${[].concat(v).join(" ")}`)
    .join("\n");
}

async function refreshAccess() {
  if (!store.refresh) return false;
  const res = await fetch(`${BASE}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: store.refresh }),
  });
  if (!res.ok) {
    store.clear();
    return false;
  }
  const data = await res.json();
  store.set(data.access, data.refresh);
  return true;
}

async function request(
  path,
  { method = "GET", body, auth = true } = {},
  retry = true,
) {
  const headers = { "Content-Type": "application/json" };
  if (auth && store.access) headers.Authorization = `Bearer ${store.access}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && auth && retry && (await refreshAccess())) {
    return request(path, { method, body, auth }, false);
  }
  if (!res.ok) {
    let detail = "Something went wrong. Please try again.";
    try {
      detail = flatten(await res.json());
    } catch {
      /* keep default */
    }
    throw new Error(detail);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  tokens: store,
  register: (body) =>
    request("/auth/register/", { method: "POST", body, auth: false }),
  async login(username, password) {
    const d = await request("/auth/login/", {
      method: "POST",
      body: { username, password },
      auth: false,
    });
    store.set(d.access, d.refresh);
  },
  me: () => request("/auth/me/"),
  logout: () => store.clear(),
  stories: {
    list: (status) => request(`/stories/${status ? `?status=${status}` : ""}`),
    get: (id) => request(`/stories/${id}/`),
    create: (body) => request("/stories/", { method: "POST", body }),
    update: (id, body) => request(`/stories/${id}/`, { method: "PATCH", body }),
    remove: (id) => request(`/stories/${id}/`, { method: "DELETE" }),
  },
  muse: (body) => request("/muse/", { method: "POST", body }),
};
