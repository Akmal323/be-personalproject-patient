let patientId = null;

document.addEventListener("DOMContentLoaded", async () => {
  guardAdmin();

  const params = new URLSearchParams(window.location.search);
  patientId = params.get("id");

  if (!patientId) {
    window.location.href = "patients.html";
    return;
  }

  await loadPatient();

  document.getElementById("edit-form").addEventListener("submit", handleUpdate);
  document.getElementById("confirm-delete-btn").addEventListener("click", handleDelete);
});

async function loadPatient() {
  try {
    const patient = await api.get(`/patients/${patientId}`);
    populateView(patient);
    populateForm(patient);
  } catch (err) {
    showToast(err.message || "Gagal memuat data pasien", "error");
    setTimeout(() => (window.location.href = "patients.html"), 2000);
  }
}

function populateView(patient) {
  document.getElementById("view-pid").textContent = patient.patientId;
  document.getElementById("view-nama").textContent = patient.nama;
  document.getElementById("view-alamat").textContent = patient.alamat;
  document.getElementById("view-telepon").textContent = patient.telepon;
  document.getElementById("view-riwayat").textContent = patient.riwayatPenyakit;
  document.getElementById("view-created").textContent = formatDate(patient.createdAt);
  document.title = `Detail - ${patient.nama}`;
}

function populateForm(patient) {
  document.getElementById("edit-nama").value = patient.nama;
  document.getElementById("edit-alamat").value = patient.alamat;
  document.getElementById("edit-telepon").value = patient.telepon;
  document.getElementById("edit-riwayat").value = patient.riwayatPenyakit;
}

async function handleUpdate(e) {
  e.preventDefault();

  const body = {
    nama: document.getElementById("edit-nama").value.trim(),
    alamat: document.getElementById("edit-alamat").value.trim(),
    telepon: document.getElementById("edit-telepon").value.trim(),
    riwayatPenyakit: document.getElementById("edit-riwayat").value.trim(),
  };

  if (!body.nama || !body.alamat || !body.telepon || !body.riwayatPenyakit) {
    showToast("Semua field wajib diisi", "error");
    return;
  }

  const btn = document.getElementById("save-btn");
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Menyimpan...`;

  try {
    const updated = await api.put(`/patients/${patientId}`, body);
    populateView(updated.patient);

    const collapse = bootstrap.Collapse.getInstance(document.getElementById("editCollapse"));
    if (collapse) collapse.hide();

    showToast("Data pasien berhasil diperbarui", "success");
  } catch (err) {
    showToast(err.message || "Gagal memperbarui data", "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<i class="bi bi-check2-circle me-2"></i>Simpan Perubahan`;
  }
}

async function handleDelete() {
  try {
    await api.delete(`/patients/${patientId}`);
    bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
    showToast("Pasien berhasil dihapus", "success");
    setTimeout(() => (window.location.href = "patients.html"), 1200);
  } catch (err) {
    showToast(err.message || "Gagal menghapus pasien", "error");
  }
}

function openDeleteModal() {
  const modal = new bootstrap.Modal(document.getElementById("deleteModal"));
  modal.show();
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
