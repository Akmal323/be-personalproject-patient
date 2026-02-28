// ── SEARCH ──
document.getElementById("search-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const pid = document.getElementById("search-pid").value.trim();
  if (!pid) return;

  const resultEl = document.getElementById("search-result");
  const notFoundEl = document.getElementById("search-not-found");
  resultEl.style.display = "none";
  notFoundEl.style.display = "none";

  try {
    const patient = await api.get(`/patients/search/${pid}`, false);
    document.getElementById("s-pid").textContent = patient.patientId;
    document.getElementById("s-nama").textContent = patient.nama;
    document.getElementById("s-alamat").textContent = patient.alamat;
    document.getElementById("s-telepon").textContent = patient.telepon;
    document.getElementById("s-riwayat").textContent = patient.riwayatPenyakit;
    document.getElementById("s-created").textContent = new Date(patient.createdAt).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    resultEl.style.display = "block";
  } catch (err) {
    if (err.status === 404) {
      notFoundEl.style.display = "block";
    } else {
      showToast(err.message || "Terjadi kesalahan", "error");
    }
  }
});

// ── REGISTER ──
document.getElementById("register-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const nama = document.getElementById("reg-nama").value.trim();
  const alamat = document.getElementById("reg-alamat").value.trim();
  const telepon = document.getElementById("reg-telepon").value.trim();
  const riwayatPenyakit = document.getElementById("reg-riwayat").value.trim();

  if (!nama || !alamat || !telepon || !riwayatPenyakit) {
    showToast("Semua field wajib diisi", "error");
    return;
  }

  const btn = document.getElementById("reg-btn");
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Mendaftarkan...`;

  try {
    const data = await api.post("/patients/register", { nama, alamat, telepon, riwayatPenyakit });

    document.getElementById("result-pid").textContent = data.patient.patientId;
    document.getElementById("result-nama").textContent = data.patient.nama;
    document.getElementById("register-result").style.display = "block";

    document
      .getElementById("register-form")
      .querySelectorAll(".mb-3")
      .forEach((el) => (el.style.display = "none"));
    document.getElementById("register-footer").innerHTML = `
      <button type="button" class="btn-primary-custom" style="background:var(--surface);color:var(--text);border:1px solid var(--border);" data-bs-dismiss="modal" onclick="resetRegisterForm()">Tutup</button>
    `;
  } catch (err) {
    showToast(err.message || "Gagal mendaftarkan pasien", "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<i class="bi bi-person-plus me-1"></i> Daftarkan Pasien`;
  }
});

function resetRegisterForm() {
  document.getElementById("register-form").reset();
  document.getElementById("register-result").style.display = "none";
  document
    .getElementById("register-form")
    .querySelectorAll(".mb-3")
    .forEach((el) => (el.style.display = "block"));
  document.getElementById("register-footer").innerHTML = `
    <button type="button" class="btn-primary-custom" style="background:var(--surface);color:var(--text);border:1px solid var(--border);" data-bs-dismiss="modal">Batal</button>
    <button type="submit" form="register-form" id="reg-btn" class="btn-accent-custom" style="font-size:13px; padding:8px 20px">
      <i class="bi bi-person-plus me-1"></i> Daftarkan Pasien
    </button>
  `;
}

document.getElementById("registerModal").addEventListener("hidden.bs.modal", resetRegisterForm);
