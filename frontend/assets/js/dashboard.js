document.addEventListener("DOMContentLoaded", async () => {
  guardAdmin();
  loadUsername();

  try {
    const patients = await api.get("/patients");
    loadStats(patients);
    loadRecentPatients(patients);
  } catch (err) {
    console.error(err);
  }
});

function loadUsername() {
  api.get("/users/me").then((user) => {
    const el = document.getElementById("admin-username");
    if (el) el.textContent = user.username;
  });
}

function loadStats(patients) {
  const total = patients.length;

  const now = new Date();
  const todayStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const todayCount = patients.filter((p) => p.patientId && p.patientId.includes(todayStr)).length;

  const thisMonth = patients.filter((p) => {
    const d = new Date(p.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  animateCount("stat-total", total);
  animateCount("stat-today", todayCount);
  animateCount("stat-month", thisMonth);
}

function loadRecentPatients(patients) {
  const tbody = document.getElementById("recent-tbody");
  const recent = patients.slice(0, 5);

  if (recent.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">Belum ada data pasien</td></tr>`;
    return;
  }

  tbody.innerHTML = recent
    .map(
      (p) => `
    <tr>
      <td><span class="badge-pid">${p.patientId}</span></td>
      <td>${p.nama}</td>
      <td>${truncate(p.riwayatPenyakit, 40)}</td>
      <td>${formatDate(p.createdAt)}</td>
    </tr>`,
    )
    .join("");
}

function animateCount(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  if (target === 0) {
    el.textContent = 0;
    return;
  }

  let current = 0;
  const step = Math.ceil(target / 30);
  const interval = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(interval);
    }
    el.textContent = current;
  }, 30);
}

function truncate(str, len) {
  return str && str.length > len ? str.slice(0, len) + "..." : str;
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}
