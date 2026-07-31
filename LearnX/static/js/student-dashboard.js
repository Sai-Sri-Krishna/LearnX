/**
 * LearnX — Student Dashboard JS
 * Uses CRUDEngine for persistent study plan task creation, status updates, and deletions
 */

(function () {
  "use strict";

  const d = LearnXData;

  // ── Sync User Profile ───────────────────────────────────────
  const profile = CRUDEngine.getProfile();
  const initials = profile.name ? profile.name.split(" ").map(n => n[0]).join("") : "AS";

  const sidebarName   = document.getElementById("sidebar-user-name");
  const sidebarRole   = document.getElementById("sidebar-user-role");
  const sidebarAvatar = document.getElementById("sidebar-avatar-text");
  const headerAvatar  = document.getElementById("header-avatar-btn");
  const welcomeName   = document.getElementById("welcome-name");

  if (sidebarName)   sidebarName.textContent   = profile.name;
  if (sidebarRole)   sidebarRole.textContent   = `${profile.course || 'B.Tech CS'} · Sem ${profile.semester || 5}`;
  if (sidebarAvatar) sidebarAvatar.textContent = initials;
  if (headerAvatar)  headerAvatar.textContent  = initials;
  if (welcomeName)   welcomeName.textContent   = profile.name.split(" ")[0];

  // ── Sidebar Toggle ──────────────────────────────────────────
  const sidebar   = document.getElementById("app-sidebar");
  const overlay   = document.getElementById("sidebar-overlay");
  const toggleBtn = document.getElementById("sidebar-toggle");

  function openSidebar() {
    sidebar.classList.add("open");
    overlay.classList.add("visible");
    overlay.setAttribute("aria-hidden", "false");
    toggleBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    overlay.classList.remove("visible");
    overlay.setAttribute("aria-hidden", "true");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  toggleBtn?.addEventListener("click", () => sidebar.classList.contains("open") ? closeSidebar() : openSidebar());
  overlay?.addEventListener("click", closeSidebar);

  // ── Dates & Greetings ───────────────────────────────────────
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const welcomeDateEl = document.getElementById("welcome-date");
  if (welcomeDateEl) welcomeDateEl.textContent = dateStr;

  const headerDateEl = document.getElementById("header-date");
  if (headerDateEl) headerDateEl.textContent = today.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

  const hour = today.getHours();
  const greetingEl = document.querySelector(".welcome-text h1");
  if (greetingEl) {
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    greetingEl.innerHTML = `${greeting}, <span class="gradient-text">${Utils.escapeHTML(profile.name.split(" ")[0])}</span> ${hour < 12 ? "☀️" : hour < 17 ? "😊" : "🌙"}`;
  }

  // ── Counters ────────────────────────────────────────────────
  setTimeout(() => {
    const streakEl    = document.getElementById("stat-streak");
    const completedEl = document.getElementById("stat-completed");
    const rankEl      = document.getElementById("stat-rank");
    const examsEl     = document.getElementById("stat-exams");
    const xpEl        = document.getElementById("xp-counter");

    if (streakEl)    Utils.animateCounter(streakEl, profile.streak || 14, 1000);
    if (completedEl) Utils.animateCounter(completedEl, d.subjectProgress.reduce((a, s) => a + s.completed, 0), 1200);
    if (rankEl)      rankEl.textContent = "#" + (profile.rank || 12);
    if (examsEl)     Utils.animateCounter(examsEl, d.upcomingExams.length, 600);
    if (xpEl)        Utils.animateCounter(xpEl, profile.totalXP || 4820, 1500);
  }, 200);

  // ── Study Plan CRUD Operations ──────────────────────────────
  function renderStudyPlan() {
    const list = document.getElementById("study-plan-list");
    if (!list) return;

    const plan = CRUDEngine.getStudyPlan();

    if (plan.length === 0) {
      list.innerHTML = `<div class="empty-state" style="padding:var(--space-6);"><p>No study tasks planned for today. Click "Add Task" to create one!</p></div>`;
      return;
    }

    list.innerHTML = plan.map(item => {
      const statusIcon = item.status === "completed"
        ? '<span class="material-icons-round study-status-icon" style="color: var(--color-secondary); cursor:pointer;" title="Click to toggle status" aria-label="Completed">check_circle</span>'
        : item.status === "in-progress"
          ? '<span class="material-icons-round study-status-icon animate-pulse" style="color: var(--color-primary); cursor:pointer;" title="Click to toggle status" aria-label="In progress">radio_button_checked</span>'
          : '<span class="material-icons-round study-status-icon" style="color: var(--text-muted); cursor:pointer;" title="Click to toggle status" aria-label="Upcoming">radio_button_unchecked</span>';

      const statusBadge = item.status === "completed"
        ? '<span class="badge badge-secondary">Done</span>'
        : item.status === "in-progress"
          ? '<span class="badge badge-primary">In Progress</span>'
          : '<span class="badge badge-muted">Upcoming</span>';

      return `
        <div class="study-item ${item.status}" role="listitem" style="--item-color: ${item.color}">
          <div class="study-time">${Utils.escapeHTML(item.time)}</div>
          <div class="study-info">
            <div class="study-subject" style="color: ${item.color}">${Utils.escapeHTML(item.subject)}</div>
            <div class="study-topic">${Utils.escapeHTML(item.topic)}</div>
            <div class="study-duration">${item.duration} min ${statusBadge}</div>
          </div>
          <div style="display:flex; align-items:center; gap: var(--space-2);">
            <div onclick="window._toggleTaskStatus('${item.id}', '${item.status}')">${statusIcon}</div>
            <button class="btn btn-ghost btn-icon" style="color:var(--text-muted); width:28px; height:28px;" title="Delete task (CRUD Delete)" onclick="window._deleteTask('${item.id}')">
              <span class="material-icons-round" style="font-size:16px;">delete</span>
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  // Toggle Status (CRUD UPDATE)
  window._toggleTaskStatus = (id, currentStatus) => {
    const nextStatus = currentStatus === "upcoming" ? "in-progress" : currentStatus === "in-progress" ? "completed" : "upcoming";
    CRUDEngine.updateStudyPlanStatus(id, nextStatus);
    renderStudyPlan();
    Utils.showToast(`Task status updated to ${nextStatus}!`, "info", 1800);
  };

  // Delete Task (CRUD DELETE)
  window._deleteTask = (id) => {
    CRUDEngine.deleteStudyPlanItem(id);
    renderStudyPlan();
    Utils.showToast("Task deleted from Study Plan (CRUD Delete)", "warning", 2000);
  };

  // Add Task Modal Handler (CRUD CREATE)
  const taskModal   = document.getElementById("add-study-modal");
  const openModalBtn= document.getElementById("add-study-item-btn");
  const closeModalBtn= document.getElementById("modal-task-close");
  const cancelBtn   = document.getElementById("modal-task-cancel");
  const form        = document.getElementById("add-task-form");

  openModalBtn?.addEventListener("click", () => taskModal.classList.add("open"));
  closeModalBtn?.addEventListener("click", () => taskModal.classList.remove("open"));
  cancelBtn?.addEventListener("click", () => taskModal.classList.remove("open"));

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const topic    = document.getElementById("task-topic").value.trim();
    const subject  = document.getElementById("task-subject").value.trim();
    const time     = document.getElementById("task-time").value.trim();
    const duration = document.getElementById("task-duration").value;
    const color    = document.getElementById("task-color").value;

    if (!topic || !subject || !time) {
      Utils.showToast("Please fill in all required fields.", "warning");
      return;
    }

    CRUDEngine.addStudyPlanItem({ topic, subject, time, duration, color });
    renderStudyPlan();
    taskModal.classList.remove("open");
    form.reset();
    Utils.showToast("New task created in Study Plan! (CRUD Create)", "success");
  });

  // ── Other Renders ───────────────────────────────────────────
  function renderProgress() {
    const list = document.getElementById("progress-list");
    if (!list) return;

    list.innerHTML = d.subjectProgress.map((subj, i) => `
      <div class="progress-item animate-fade-in-up" style="animation-delay:${i * 60}ms" role="listitem">
        <div class="progress-item-header">
          <span class="progress-subject">
            <span class="progress-dot" style="background: ${subj.color};"></span>
            ${Utils.escapeHTML(subj.subject)}
          </span>
          <span class="progress-pct">${subj.progress}%</span>
        </div>
        <div class="progress-wrap" role="progressbar" aria-valuenow="${subj.progress}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar" id="prog-${i}" style="background: ${subj.color}; width:0%"></div>
        </div>
        <div class="progress-topics">${subj.completed} / ${subj.topics} topics completed</div>
      </div>
    `).join("");

    d.subjectProgress.forEach((subj, i) => {
      Utils.animateProgress(document.getElementById(`prog-${i}`), subj.progress, 300 + i * 80);
    });
  }

  function renderExams() {
    const list = document.getElementById("exam-list");
    if (!list) return;

    list.innerHTML = d.upcomingExams.map(exam => {
      const urgency = exam.daysLeft <= 5 ? "urgent" : exam.daysLeft <= 14 ? "soon" : "ok";
      const diffColor = exam.difficulty === "High" ? "badge-accent" : exam.difficulty === "Medium" ? "badge-warning" : "badge-secondary";

      return `
        <div class="exam-item" role="listitem">
          <div class="exam-info">
            <div class="exam-name">${Utils.escapeHTML(exam.subject)}</div>
            <div class="exam-type">${exam.type} · <span class="badge ${diffColor}">${exam.difficulty}</span></div>
          </div>
          <div class="exam-countdown">
            <div class="exam-days ${urgency}">${exam.daysLeft}</div>
            <div class="exam-days-label">days left</div>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderActivity() {
    const list = document.getElementById("activity-list");
    if (!list) return;

    const iconMap = { quiz: "quiz", study: "menu_book", assignment: "assignment_turned_in", achievement: "emoji_events", resource: "play_circle" };

    list.innerHTML = d.recentActivity.map(item => `
      <div class="activity-item" role="article">
        <div class="activity-icon-wrap">
          <span class="material-icons-round" style="font-size:16px; color: var(--color-primary-light);">${iconMap[item.type] || "star"}</span>
        </div>
        <div class="activity-content">
          <div class="activity-text">${Utils.escapeHTML(item.text)}</div>
          <div class="activity-time">${item.time}</div>
        </div>
        <div class="activity-badge">${item.badge}</div>
      </div>
    `).join("");
  }

  function renderStreak() {
    const grid = document.getElementById("streak-grid");
    const countEl = document.getElementById("streak-count");
    if (!grid) return;

    if (countEl) countEl.textContent = profile.streak || 14;

    const today = new Date().getDate();
    grid.innerHTML = d.streakData.thisMonth.map((active, i) => {
      const day = i + 1;
      const isToday = day === today;
      return `<div class="streak-day ${active ? "active" : ""} ${isToday ? "today" : ""}" title="Day ${day}"></div>`;
    }).join("");
  }

  function renderStudyMaterials() {
    const list = document.getElementById("resource-list");
    if (!list || !d.studyMaterials) return;

    list.innerHTML = d.studyMaterials.map(item => `
      <div class="resource-item" role="listitem" style="display:flex; align-items:center; gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); background: var(--bg-elevated); border: 1px solid var(--border-subtle); transition: all 0.2s; cursor: pointer;" onmouseover="this.style.borderColor='${item.color}'; this.style.transform='translateY(-2px)';" onmouseout="this.style.borderColor='var(--border-subtle)'; this.style.transform='none';">
        <div style="background: ${item.color}22; color: ${item.color}; padding: var(--space-2); border-radius: var(--radius-sm); display:flex;">
          <span class="material-icons-round">${item.icon}</span>
        </div>
        <div style="flex:1;">
          <div style="font-size: var(--text-sm); font-weight: var(--fw-medium); color: var(--text-primary);">${item.title}</div>
          <div style="font-size: var(--text-xs); color: var(--text-muted);">${item.subject} · ${item.time}</div>
        </div>
        <span class="material-icons-round" style="color: var(--text-muted); font-size:16px;">launch</span>
      </div>
    `).join("");
  }

  // ── Init ────────────────────────────────────────────────────
  renderStudyPlan();
  renderProgress();
  renderExams();
  renderActivity();
  renderStreak();
  renderStudyMaterials();

})();
