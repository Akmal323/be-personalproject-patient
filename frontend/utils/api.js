const API_BASE = "http://localhost:5000/api";

const getToken = () => localStorage.getItem("token");
const getRole = () => localStorage.getItem("role");

const setAuth = (token, role) => {
  localStorage.setItem("token", token);
  localStorage.setItem("role", role);
};

const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
};

const isAuthenticated = () => !!getToken();

const authHeaders = () => ({
  "Content-Type": "application/json",
  "x-auth-token": getToken(),
});

const jsonHeaders = () => ({
  "Content-Type": "application/json",
});

const api = {
  async get(endpoint, requiresAuth = true) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: "GET",
      headers: requiresAuth ? authHeaders() : jsonHeaders(),
    });
    return handleResponse(res);
  },

  async post(endpoint, body, requiresAuth = false) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: requiresAuth ? authHeaders() : jsonHeaders(),
      body: JSON.stringify(body),
    });
    return handleResponse(res);
  },

  async put(endpoint, body) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });
    return handleResponse(res);
  },

  async delete(endpoint) {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse(res);
  },
};

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw { status: res.status, message: data.message || data.msg || "Terjadi kesalahan" };
  }
  return data;
}

const guardAdmin = () => {
  if (!isAuthenticated() || getRole() !== "admin") {
    if (window.location.pathname.includes("login.html")) return;
    window.location.href = resolveRoot("pages/login.html");
  }
};

const redirectIfLoggedIn = () => {
  if (!window.location.pathname.includes("login.html")) return;
  if (isAuthenticated() && getRole() === "admin") {
    window.location.href = resolveRoot("pages/dashboard.html");
  }
};

function resolveRoot(path) {
  const isInPages = window.location.pathname.includes("/pages/");
  return isInPages ? `../${path}` : path;
}

const showToast = (message, type = "success") => {
  const existing = document.getElementById("toast-container");
  if (existing) existing.remove();

  const container = document.createElement("div");
  container.id = "toast-container";
  container.style.cssText = `
    position: fixed; top: 24px; right: 24px; z-index: 9999;
    display: flex; flex-direction: column; gap: 10px;
  `;

  const toast = document.createElement("div");
  const bgColor = type === "success" ? "#1a7a4a" : type === "error" ? "#8b1a1a" : "#1a4a7a";
  toast.style.cssText = `
    background: ${bgColor}; color: #fff;
    padding: 14px 20px; border-radius: 8px;
    font-family: 'DM Sans', sans-serif; font-size: 14px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    opacity: 0; transform: translateX(40px);
    transition: all 0.3s ease; max-width: 320px;
    border-left: 4px solid rgba(255,255,255,0.4);
  `;
  toast.textContent = message;
  container.appendChild(toast);
  document.body.appendChild(container);

  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(0)";
  }, 10);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(40px)";
    setTimeout(() => container.remove(), 300);
  }, 3000);
};
