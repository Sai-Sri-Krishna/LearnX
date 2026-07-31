/**
 * LearnX — Profile Page JS
 * Reads and updates user profile data in localStorage via CRUDEngine
 */

(function () {
  "use strict";

  // ── Sidebar Toggle ──────────────────────────────────────────
  const sidebar   = document.getElementById("app-sidebar");
  const overlay   = document.getElementById("sidebar-overlay");
  const toggleBtn = document.getElementById("sidebar-toggle");
  toggleBtn?.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("open");
    overlay.classList.toggle("visible", isOpen);
    toggleBtn.setAttribute("aria-expanded", isOpen);
  });
  overlay?.addEventListener("click", () => {
    sidebar.classList.remove("open");
    overlay.classList.remove("visible");
    toggleBtn.setAttribute("aria-expanded", false);
  });

  // ── Render Profile ──────────────────────────────────────────
  function renderProfile() {
    const p = CRUDEngine.getProfile();
    const isFaculty = p.role === "faculty";

    // Set navbar links based on role
    const navDash = document.getElementById("nav-dashboard-link");
    if (navDash) navDash.href = isFaculty ? "faculty-dashboard.html" : "student-dashboard.html";

    // Initials
    const initials = p.name ? p.name.split(" ").map(n => n[0]).join("") : "AS";

    // Populate header
    document.getElementById("profile-avatar-large").textContent = initials;
    document.getElementById("profile-header-name").textContent  = p.name;
    document.getElementById("profile-header-role").textContent  = isFaculty ? `${p.department} · Faculty` : `${p.course} · Semester ${p.semester || 5}`;

    document.getElementById("profile-badge-role").textContent = isFaculty ? "Faculty" : "Student";
    document.getElementById("profile-badge-institution").textContent = p.institution || "IIT";

    // Populate sidebar user
    document.getElementById("sidebar-user-avatar").textContent = initials;
    document.getElementById("sidebar-user-name").textContent = p.name;
    document.getElementById("sidebar-user-role").textContent = isFaculty ? "Faculty" : "Student";

    // Populate form fields
    document.getElementById("profile-name-input").value        = p.name || "";
    document.getElementById("profile-email-input").value       = p.email || "";
    document.getElementById("profile-course-input").value      = isFaculty ? (p.department || "") : (p.course || "");
    document.getElementById("profile-institution-input").value = p.institution || "";
    document.getElementById("profile-bio-input").value         = p.bio || "";
    document.getElementById("profile-goal-input").value        = p.studyGoal || "";

    // Stats
    if (!isFaculty) {
      document.getElementById("stat-xp").textContent     = (p.totalXP || 4820).toLocaleString();
      document.getElementById("stat-rank").textContent   = "#" + (p.rank || 12);
      document.getElementById("stat-streak").textContent = p.streak || 14;
    }
  }

  // ── Submit Update (CRUD UPDATE) ──────────────────────────────
  const form = document.getElementById("profile-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const updated = {
      name: document.getElementById("profile-name-input").value.trim(),
      email: document.getElementById("profile-email-input").value.trim(),
      institution: document.getElementById("profile-institution-input").value.trim(),
      bio: document.getElementById("profile-bio-input").value.trim(),
      studyGoal: document.getElementById("profile-goal-input").value.trim()
    };

    CRUDEngine.updateProfile(updated);
    renderProfile();
    Utils.showToast("Profile updated successfully! (CRUD Update)", "success");
  });

  // Reset DB
  document.getElementById("reset-db-btn")?.addEventListener("click", () => {
    if (confirm("Reset local database to default mock data?")) {
      CRUDEngine.resetDB();
      renderProfile();
      Utils.showToast("Database reset to defaults.", "info");
    }
  });

  renderProfile();

})();
