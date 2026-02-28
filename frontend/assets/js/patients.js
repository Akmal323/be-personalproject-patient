let allPatients = [];
let deleteTargetId = null;

document.addEventListener("DOMContentLoaded", async () => {
  guardAdmin();
  await loadPatients();

  document.getElementById("search-input").addEventListener("input", filterPatients);
  document.getElementById("confirm-delete-btn").addEventListener("click", confirmDelete);

  document.getElementById("patients-tbody").addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-delete");
    if (!btn) return;
    const id = btn.dataset.id;
    const nama = btn.dataset.nama;
    openDeleteModal(id, nama);
  });
});

async function loadPatients() {
  try {
    showTableLoading(true);
    allPatients = await api.get("/patients");
    renderTable(allPatients);
  } catch (err) {
    showTableError(err.message);
  } finally {
    showTableLoading(false);
  }
}

function renderTable(patients) {
  const tbody = document.getElementById("patients-tbody");
  const emptyState = document.getElementById("empty-state");
  const tableWrapper = document.getElementById("table-wrapper");

  if (patients.length === 0) {
    tableWrapper.style.display = "none";
    emptyState.style.display = "flex";
    return;
  }

  tableWrapper.style.display = "block";
  emptyState.style.display = "none";

  tbody.innerHTML = patients
    .map(
      (p, i) => `
    <tr style="animation-delay: ${i * 30}ms">
      <td><span class="badge-pid">${p.patientId}</span></td>
      <td><strong>${p.nama}</strong></td>
      <td class="text-muted small">${p.alamat}</td>
      <td>${p.telepon}</td>
      <td class="text-muted small">${truncate(p.riwayatPenyakit, 35)}</td>
      <td>${formatDate(p.createdAt)}</td>
      <td>
        <div class="d-flex gap-2">
          <a href="patient-detail.html?id=${p._id}" class="btn-action btn-view" title="Detail">
            <i class="bi bi-eye"></i>
          </a>
          <button class="btn-action btn-delete"
            data-id="${p._id}"
            data-nama="${p.nama.replace(/"/g, "&quot;")}"
            title="Hapus">
            <i class="bi bi-trash3"></i>
          </button>
        </div>
      </td>
    </tr>`,
    )
    .join("");
}

function filterPatients() {
  const q = document.getElementById("search-input").value.toLowerCase();
  const filtered = allPatients.filter((p) => p.nama.toLowerCase().includes(q) || p.patientId?.toLowerCase().includes(q) || p.telepon.includes(q) || p.alamat.toLowerCase().includes(q));
  renderTable(filtered);
}

function openDeleteModal(id, nama) {
  deleteTargetId = id;
  document.getElementById("delete-patient-name").textContent = nama;
  const modal = new bootstrap.Modal(document.getElementById("deleteModal"));
  modal.show();
}

async function confirmDelete() {
  if (!deleteTargetId) return;
  try {
    await api.delete(`/patients/${deleteTargetId}`);
    bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
    showToast("Pasien berhasil dihapus", "success");
    await loadPatients();
  } catch (err) {
    showToast(err.message || "Gagal menghapus pasien", "error");
  } finally {
    deleteTargetId = null;
  }
}

function showTableLoading(state) {
  const loading = document.getElementById("table-loading");
  if (loading) loading.style.display = state ? "flex" : "none";
}

function showTableError(msg) {
  const tbody = document.getElementById("patients-tbody");
  tbody.innerHTML = `<tr><td colspan="7" class="text-center text-danger py-4"><i class="bi bi-exclamation-circle me-2"></i>${msg}</td></tr>`;
}

function truncate(str, len) {
  return str && str.length > len ? str.slice(0, len) + "..." : str;
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}
