document.addEventListener("DOMContentLoaded", () => {
  redirectIfLoggedIn();

  const form = document.getElementById("login-form");
  if (!form) return;

  const btnText = document.getElementById("btn-text");
  const btnSpinner = document.getElementById("btn-spinner");
  const errorBox = document.getElementById("error-msg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (!username || !password) {
      showError("Username dan password wajib diisi.");
      return;
    }

    setLoading(true);
    hideError();

    try {
      const data = await api.post("/users/login", { username, password });
      setAuth(data.token, data.role);
      window.location.href = "dashboard.html";
    } catch (err) {
      showError(err.message || "Login gagal. Periksa kembali kredensial Anda.");
    } finally {
      setLoading(false);
    }
  });

  function setLoading(state) {
    btnText.style.display = state ? "none" : "inline";
    btnSpinner.style.display = state ? "inline-block" : "none";
    form.querySelector("button[type=submit]").disabled = state;
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.style.display = "block";
  }

  function hideError() {
    errorBox.style.display = "none";
  }
});

function logout() {
  clearAuth();
  window.location.href = resolveRoot("pages/login.html");
}
