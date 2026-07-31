/**
 * LearnX — Landing / Login / Signup Page JS
 */

(function () {
  "use strict";

  // ── State ───────────────────────────────────────────────────
  let selectedRole = "student";
  let activeTab = "login";

  // ── DOM Refs ────────────────────────────────────────────────
  const roleStudent   = document.getElementById("role-student");
  const roleFaculty   = document.getElementById("role-faculty");
  const tabLogin      = document.getElementById("tab-login");
  const tabSignup     = document.getElementById("tab-signup");
  const panelLogin    = document.getElementById("panel-login");
  const panelSignup   = document.getElementById("panel-signup");
  const loginForm     = document.getElementById("login-form");
  const signupForm    = document.getElementById("signup-form");

  // Nav buttons
  document.getElementById("nav-login-btn")?.addEventListener("click", () => {
    switchTab("login");
    panelLogin.scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("nav-signup-btn")?.addEventListener("click", () => {
    switchTab("signup");
    panelSignup.scrollIntoView({ behavior: "smooth" });
  });

  // Hero CTA buttons
  document.getElementById("start-student-btn")?.addEventListener("click", () => {
    selectRole("student");
    switchTab("login");
  });
  document.getElementById("faculty-demo-btn")?.addEventListener("click", () => {
    selectRole("faculty");
    switchTab("login");
  });

  // ── Role Selection ──────────────────────────────────────────
  function selectRole(role) {
    selectedRole = role;
    roleStudent.classList.toggle("selected", role === "student");
    roleStudent.setAttribute("aria-checked", role === "student");
    roleFaculty.classList.toggle("selected", role === "faculty");
    roleFaculty.setAttribute("aria-checked", role === "faculty");
  }

  roleStudent?.addEventListener("click",   () => selectRole("student"));
  roleFaculty?.addEventListener("click",   () => selectRole("faculty"));

  // Keyboard navigation for role cards
  [roleStudent, roleFaculty].forEach(el => {
    el?.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        el.click();
      }
    });
  });

  // ── Tab Switching ───────────────────────────────────────────
  function switchTab(tab) {
    activeTab = tab;
    const isLogin = tab === "login";

    tabLogin.classList.toggle("active", isLogin);
    tabLogin.setAttribute("aria-selected", isLogin);
    tabSignup.classList.toggle("active", !isLogin);
    tabSignup.setAttribute("aria-selected", !isLogin);

    panelLogin.style.display  = isLogin ? "block" : "none";
    panelSignup.style.display = isLogin ? "none"  : "block";

    // Update heading
    const title = document.querySelector(".auth-panel-title");
    const subtitle = document.querySelector(".auth-panel-subtitle");
    if (isLogin) {
      title.textContent    = "Welcome back";
      subtitle.textContent = "Sign in to continue your learning journey";
    } else {
      title.textContent    = "Join LearnX";
      subtitle.textContent = "Create your account — it's free";
    }
  }

  tabLogin?.addEventListener("click",  () => switchTab("login"));
  tabSignup?.addEventListener("click", () => switchTab("signup"));

  // ── Form Submission ─────────────────────────────────────────
  loginForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email    = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    if (!email || !password) {
      Utils.showToast("Please fill in all fields.", "warning");
      return;
    }

    const btn = document.getElementById("login-submit-btn");
    btn.disabled = true;
    btn.innerHTML = '<span class="material-icons-round animate-spin" style="font-size:18px" aria-hidden="true">refresh</span> Signing in…';

    // Simulate API call
    setTimeout(() => {
      Utils.session.set("user", { role: selectedRole, email, name: selectedRole === "student" ? "Arjun Sharma" : "Dr. Priya Menon" });
      Utils.showToast("Login successful! Redirecting…", "success");
      setTimeout(() => {
        const dest = selectedRole === "faculty" ? "faculty-dashboard.html" : "student-dashboard.html";
        Utils.navigate(dest);
      }, 800);
    }, 1200);
  });

  signupForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const firstName = document.getElementById("signup-firstname").value.trim();
    const password  = document.getElementById("signup-password").value;

    if (!firstName) {
      Utils.showToast("Please complete all required fields.", "warning");
      return;
    }

    if (password.length < 8) {
      Utils.showToast("Password must be at least 8 characters.", "warning");
      return;
    }

    const btn = document.getElementById("signup-submit-btn");
    btn.disabled = true;
    btn.innerHTML = '<span class="material-icons-round animate-spin" style="font-size:18px" aria-hidden="true">refresh</span> Creating account…';

    setTimeout(() => {
      Utils.session.set("user", { role: selectedRole, name: firstName });
      Utils.showToast("Account created! Welcome to LearnX 🎉", "success");
      setTimeout(() => {
        const dest = selectedRole === "faculty" ? "faculty-dashboard.html" : "student-dashboard.html";
        Utils.navigate(dest);
      }, 900);
    }, 1400);
  });

  // Social login mock
  document.getElementById("google-login-btn")?.addEventListener("click", () => {
    Utils.showToast("Google Sign-In coming soon!", "info");
  });

  document.getElementById("forgot-password-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    Utils.showToast("Password reset email sent (mock).", "success");
  });

  // ── Hero Stats Animation ────────────────────────────────────
  function animateHeroStats() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          Utils.animateCounter(document.getElementById("stat-students"), 12400, 1500, "+");
          Utils.animateCounter(document.getElementById("stat-courses"),  340,   1200, "+");
          Utils.animateCounter(document.getElementById("stat-ai"),       32,    1000, "%");
          observer.disconnect();
        }
      });
    }, { threshold: 0.3 });

    const statsEl = document.querySelector(".hero-stats");
    if (statsEl) observer.observe(statsEl);
  }

  animateHeroStats();

})();
