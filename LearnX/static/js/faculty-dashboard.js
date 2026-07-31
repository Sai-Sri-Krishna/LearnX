/**
 * LearnX — Faculty Dashboard JS
 * Uses CRUDEngine for persistent assignment CRUD (Create, Read, Update, Delete) & At-Risk Student Nudges
 */

(function () {
  "use strict";

  // ── Sync User Profile ───────────────────────────────────────
  const profile = CRUDEngine.getProfile();
  const initials = profile.name ? profile.name.split(" ").map(n => n[0]).join("") : "PM";

  const nameEl    = document.getElementById("faculty-sidebar-name");
  const roleEl    = document.getElementById("faculty-sidebar-role");
  const avatarEl  = document.getElementById("faculty-sidebar-avatar");
  const headerAv  = document.getElementById("faculty-header-avatar");
  const welcomeSub= document.getElementById("faculty-welcome-sub");

  if (nameEl)     nameEl.textContent     = profile.name || "Dr. Priya Menon";
  if (roleEl)     roleEl.textContent     = `${profile.department || 'Prof. CS'} · ${profile.totalStudents || 142} Students`;
  if (avatarEl)   avatarEl.textContent   = initials;
  if (headerAv)   headerAv.textContent   = initials;
  if (welcomeSub) welcomeSub.textContent = `Managing ${profile.totalStudents || 142} students across ${profile.subjects?.length || 3} active courses`;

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

  // ── At Risk Banner Button ─────────────────────────────────────
  const viewAtRiskBtn = document.getElementById("view-at-risk-btn");
  if (viewAtRiskBtn) {
    viewAtRiskBtn.addEventListener("click", () => {
      document.getElementById("at-risk-panel-heading")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  // ── Assignment Tracker Table (CRUD READ/DELETE) ─────────────
  function renderAssignmentTable() {
    const tbody = document.getElementById("assignment-table-body");
    if (!tbody) return;

    const assignments = CRUDEngine.getAssignments();

    if (assignments.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center" style="padding:var(--space-6);">No active assignments found. Click "New Assignment" to create one.</td></tr>`;
      return;
    }

    tbody.innerHTML = assignments.map(asgn => {
      const pct = Math.round((asgn.submitted / asgn.totalStudents) * 100);
      const statusBadge = asgn.status === "active"
        ? (asgn.daysLeft <= 2 ? `<span class="badge badge-accent">${asgn.daysLeft}d left</span>` : `<span class="badge badge-primary">${asgn.daysLeft}d left</span>`)
        : `<span class="badge badge-muted">Closed</span>`;

      return `
        <tr role="row">
          <td style="font-weight: var(--fw-semibold); color: var(--text-primary);">${Utils.escapeHTML(asgn.title)}</td>
          <td><span class="badge badge-muted">${Utils.escapeHTML(asgn.subject)}</span></td>
          <td>${Utils.formatDate(asgn.dueDate)}</td>
          <td>
            <div class="assignment-status-cell">
              <span>${asgn.submitted}/${asgn.totalStudents} (${pct}%)</span>
              <div class="submission-bar-wrap">
                <div class="submission-bar" style="width: ${pct}%;"></div>
              </div>
            </div>
          </td>
          <td>${asgn.graded}/${asgn.submitted}</td>
          <td>${asgn.avgScore !== null ? `<span style="color: ${Utils.scoreColor(asgn.avgScore)}; font-weight: var(--fw-bold);">${asgn.avgScore}%</span>` : '—'}</td>
          <td>
            <div style="display:flex; align-items:center; gap: var(--space-2);">
              ${statusBadge}
              <button class="btn btn-ghost btn-icon" style="color:var(--text-muted); width:28px; height:28px;" title="Delete Assignment (CRUD Delete)" onclick="window._deleteAssignment('${asgn.id}')">
                <span class="material-icons-round" style="font-size:16px;">delete</span>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  // Delete Assignment (CRUD DELETE)
  window._deleteAssignment = (id) => {
    if (confirm("Are you sure you want to delete this assignment?")) {
      CRUDEngine.deleteAssignment(id);
      renderAssignmentTable();
      Utils.showToast("Assignment deleted! (CRUD Delete)", "warning");
    }
  };

  // ── Class Performance Charts ───────────────────────────────
  const chartFont = { family: 'Inter, sans-serif' };
  const darkGrid = { color: 'rgba(255, 255, 255, 0.06)' };
  const darkTicks = { color: '#94A3B8', font: chartFont };

  function renderClassProgressChart() {
    const ctx = document.getElementById("class-progress-chart")?.getContext("2d");
    if (!ctx) return;

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: LearnXData.facultyData.classProgress.labels,
        datasets: [
          {
            label: 'Class Average (%)',
            data: LearnXData.facultyData.classProgress.classAvg,
            backgroundColor: 'rgba(108, 99, 255, 0.7)',
            borderRadius: 4
          },
          {
            label: 'Top Performers (%)',
            data: LearnXData.facultyData.classProgress.topPerformers,
            backgroundColor: 'rgba(0, 217, 165, 0.7)',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { display: false }, ticks: darkTicks },
          y: { grid: darkGrid, ticks: darkTicks, max: 100 }
        },
        plugins: {
          legend: { labels: { color: '#E2E8F0', font: chartFont, usePointStyle: true, boxWidth: 6 } }
        }
      }
    });
  }

  function renderWeeklyEngagementChart() {
    const ctx = document.getElementById("weekly-engagement-chart")?.getContext("2d");
    if (!ctx) return;

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: LearnXData.facultyData.weeklyEngagement.labels,
        datasets: [{
          label: 'Active Students %',
          data: LearnXData.facultyData.weeklyEngagement.data,
          borderColor: '#F59E0B',
          backgroundColor: 'rgba(245, 158, 11, 0.15)',
          fill: true,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: '#F59E0B'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: darkGrid, ticks: darkTicks },
          y: { grid: darkGrid, ticks: darkTicks, max: 100 }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // ── At-Risk Students Feed & Nudges (CRUD UPDATE) ─────────────
  function renderAtRiskStudents() {
    const list = document.getElementById("at-risk-list");
    if (!list) return;

    const students = CRUDEngine.getAtRiskStudents();

    list.innerHTML = students.map(student => `
      <div class="at-risk-card" role="listitem">
        <div>
          <div class="at-risk-student-name">${Utils.escapeHTML(student.name)} <span style="font-size:10px; color:var(--text-muted);">(${student.rollNo})</span></div>
          <div class="at-risk-details">${Utils.escapeHTML(student.subject)} · ${Utils.escapeHTML(student.issue)}</div>
        </div>
        <div style="text-align:right;">
          <div class="at-risk-score">${student.score}%</div>
          <button class="btn ${student.nudged ? "btn-ghost" : "btn-outline"} btn-sm" 
                  style="font-size:10px; padding:2px 8px; margin-top:2px;" 
                  ${student.nudged ? "disabled" : ""}
                  onclick="window._nudgeStudent('${student.id}', '${student.name}')">
            ${student.nudged ? "Nudged ✅" : "Nudge 📩"}
          </button>
        </div>
      </div>
    `).join("");
  }

  window._nudgeStudent = (id, name) => {
    CRUDEngine.nudgeStudent(id);
    renderAtRiskStudents();
    Utils.showToast(`Notification and email nudge sent to ${name}!`, "success");
  };

  // ── Recent Submissions Feed ─────────────────────────────────
  function renderSubmissionsFeed() {
    const list = document.getElementById("submission-feed");
    if (!list) return;

    list.innerHTML = LearnXData.facultyData.recentSubmissions.map((sub, idx) => `
      <div class="submission-feed-item" role="article">
        <div>
          <div class="sub-student">${Utils.escapeHTML(sub.student)}</div>
          <div class="sub-task">${Utils.escapeHTML(sub.assignment)} · ${sub.time}</div>
        </div>
        <div>
          ${sub.status === "graded" 
            ? `<span class="badge badge-secondary">${sub.score}% Graded</span>` 
            : `<button class="btn btn-outline btn-sm" style="padding: 2px 8px; font-size:11px;" onclick="window._gradeSubmission(${idx}, '${sub.student}')">Grade</button>`}
        </div>
      </div>
    `).join("");
  }

  window._gradeSubmission = (idx, studentName) => {
    const score = prompt(`Enter grade percentage for ${studentName} (0-100):`, "85");
    if (score !== null && !isNaN(score)) {
      LearnXData.facultyData.recentSubmissions[idx].status = "graded";
      LearnXData.facultyData.recentSubmissions[idx].score = parseInt(score);
      renderSubmissionsFeed();
      Utils.showToast(`Graded ${studentName}'s submission: ${score}%`, "success");
    }
  };

  // ── Create Assignment Modal Handler (CRUD CREATE) ───────────
  const modal       = document.getElementById("assignment-modal");
  const openModalBtn= document.getElementById("create-assignment-btn");
  const openModalBtn2= document.getElementById("new-assignment-btn-2");
  const closeModalBtn= document.getElementById("modal-close-btn");
  const cancelBtn   = document.getElementById("modal-cancel-btn");
  const form        = document.getElementById("create-assignment-form");

  function openModal() {
    modal.classList.add("open");
    document.getElementById("asgn-duedate").value = new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0];
  }

  function closeModal() {
    modal.classList.remove("open");
  }

  openModalBtn?.addEventListener("click", openModal);
  openModalBtn2?.addEventListener("click", openModal);
  closeModalBtn?.addEventListener("click", closeModal);
  cancelBtn?.addEventListener("click", closeModal);

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const title   = document.getElementById("asgn-title").value.trim();
    const subject = document.getElementById("asgn-subject").value;
    const dueDate = document.getElementById("asgn-duedate").value;
    const desc    = document.getElementById("asgn-desc").value.trim();

    if (!title || !dueDate) {
      Utils.showToast("Please complete all required fields.", "warning");
      return;
    }

    CRUDEngine.addAssignment({ title, subject, dueDate, desc });
    renderAssignmentTable();
    closeModal();
    form.reset();
    Utils.showToast(`Assignment "${title}" created and published! (CRUD Create)`, "success");
  });

  // ── Init ────────────────────────────────────────────────────
  renderAssignmentTable();
  renderClassProgressChart();
  renderWeeklyEngagementChart();
  renderAtRiskStudents();
  renderSubmissionsFeed();

})();
