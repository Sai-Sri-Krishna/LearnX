/**
 * LearnX — Personalized Feedback / Report JS
 * Renders Chart.js charts, strengths/weaknesses breakdown, AI recommendations, and question review
 */

(function () {
  "use strict";

  const d = LearnXData;
  const report = d.reportData;

  // Check if session has recent quiz results to overlay
  const sessionResult = Utils.session.get("lastQuizResult");
  if (sessionResult) {
    report.score = sessionResult.correct;
    report.total = sessionResult.total;
    report.percentage = sessionResult.pct;
    report.timeTaken = Utils.formatTime(sessionResult.timeUsed);
  }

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

  // Print button
  document.getElementById("print-btn")?.addEventListener("click", () => window.print());
  document.getElementById("print-btn-2")?.addEventListener("click", () => window.print());

  // ── Header Summary Update ───────────────────────────────────
  function updateHeaderSummary() {
    document.getElementById("report-quiz-name").textContent = report.quiz;
    document.getElementById("report-date").textContent      = Utils.formatDate(report.date);
    document.getElementById("report-correct-count").textContent = `${report.score}/${report.total}`;
    document.getElementById("report-time-taken").textContent    = report.timeTaken;

    const scorePctEl  = document.getElementById("score-pct-text");
    const gradeBadge = document.getElementById("score-grade-badge");
    const fillCircle = document.getElementById("score-ring-fill");

    if (scorePctEl) scorePctEl.textContent = `${report.percentage}%`;

    if (gradeBadge) {
      if (report.percentage >= 80) {
        gradeBadge.textContent = "🏆 Excellent!";
        gradeBadge.className   = "badge badge-secondary";
      } else if (report.percentage >= 60) {
        gradeBadge.textContent = "👍 Good Job!";
        gradeBadge.className   = "badge badge-warning";
      } else {
        gradeBadge.textContent = "💪 Keep Practicing!";
        gradeBadge.className   = "badge badge-accent";
      }
    }

    if (fillCircle) {
      // Circumference of r=45 is ~282.74
      const circumference = 2 * Math.PI * 45;
      const offset = circumference - (report.percentage / 100) * circumference;
      fillCircle.style.strokeDasharray = `${circumference} ${circumference}`;
      fillCircle.style.strokeDashoffset = circumference;
      setTimeout(() => {
        fillCircle.style.strokeDashoffset = offset;
        fillCircle.style.stroke = Utils.scoreColor(report.percentage);
      }, 200);
    }
  }

  // ── Chart.js Configurations ─────────────────────────────────

  // Shared chart options for dark theme
  const chartFont = { family: 'Inter, sans-serif' };
  const darkGrid = { color: 'rgba(255, 255, 255, 0.06)' };
  const darkTicks = { color: '#94A3B8', font: chartFont };

  // 1. Radar Chart (Subject Strengths)
  function renderRadarChart() {
    const ctx = document.getElementById("radar-chart")?.getContext("2d");
    if (!ctx) return;

    new Chart(ctx, {
      type: 'radar',
      data: {
        labels: report.subjectRadar.labels,
        datasets: [{
          label: 'Mastery Level (%)',
          data: report.subjectRadar.scores,
          backgroundColor: 'rgba(108, 99, 255, 0.25)',
          borderColor: '#6C63FF',
          pointBackgroundColor: '#00D9A5',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#00D9A5',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
            grid: { color: 'rgba(255, 255, 255, 0.08)' },
            pointLabels: { color: '#E2E8F0', font: { family: 'Inter', size: 11, weight: '500' } },
            ticks: { display: false, backdropColor: 'transparent' },
            suggestedMin: 0,
            suggestedMax: 100
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1E2537',
            titleColor: '#E2E8F0',
            bodyColor: '#00D9A5',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1
          }
        }
      }
    });
  }

  // 2. Bar Chart (Topic Scores)
  function renderTopicChart() {
    const ctx = document.getElementById("topic-chart")?.getContext("2d");
    if (!ctx) return;

    const labels = report.topicScores.map(t => t.topic);
    const scores = report.topicScores.map(t => t.score);
    const colors = scores.map(s => Utils.scoreColor(s));

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Topic Accuracy (%)',
          data: scores,
          backgroundColor: colors.map(c => c + '33'),
          borderColor: colors,
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        scales: {
          x: {
            grid: darkGrid,
            ticks: darkTicks,
            max: 100
          },
          y: {
            grid: { display: false },
            ticks: { color: '#E2E8F0', font: chartFont }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1E2537',
            titleColor: '#E2E8F0',
            bodyColor: '#94A3B8',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1
          }
        }
      }
    });
  }

  // 3. Line Chart (Progress Over Time)
  function renderProgressChart() {
    const ctx = document.getElementById("progress-chart")?.getContext("2d");
    if (!ctx) return;

    const data = report.progressOverTime;

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: data.datasets.map(ds => ({
          label: ds.label,
          data: ds.data,
          borderColor: ds.color,
          backgroundColor: ds.color + '1A',
          fill: true,
          tension: 0.4,
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: ds.color
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: darkGrid, ticks: darkTicks },
          y: { grid: darkGrid, ticks: darkTicks, max: 100 }
        },
        plugins: {
          legend: {
            labels: { color: '#E2E8F0', font: chartFont, usePointStyle: true, boxWidth: 8 }
          },
          tooltip: {
            backgroundColor: '#1E2537',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1
          }
        }
      }
    });
  }

  // ── Render Strengths & Weaknesses ───────────────────────────
  function renderStrengthsWeaknesses() {
    const sList = document.getElementById("strength-list");
    const wList = document.getElementById("weakness-list");

    if (sList) {
      sList.innerHTML = report.strengths.map(item => `
        <div class="strength-item" role="listitem">
          <div class="feedback-icon" aria-hidden="true">${item.icon}</div>
          <div class="feedback-content">
            <div class="feedback-topic">${Utils.escapeHTML(item.topic)}</div>
            <div class="feedback-desc">${Utils.escapeHTML(item.description)}</div>
          </div>
        </div>
      `).join("");
    }

    if (wList) {
      wList.innerHTML = report.weaknesses.map(item => `
        <div class="weakness-item" role="listitem">
          <div class="feedback-icon" aria-hidden="true">${item.icon}</div>
          <div class="feedback-content">
            <div class="feedback-topic">${Utils.escapeHTML(item.topic)}</div>
            <div class="feedback-desc">${Utils.escapeHTML(item.description)}</div>
            ${item.resource ? `
              <a href="chatbot.html" class="feedback-resource" aria-label="Learn about ${item.topic}">
                <span class="material-icons-round" style="font-size:14px" aria-hidden="true">menu_book</span>
                ${Utils.escapeHTML(item.resource)} →
              </a>
            ` : ""}
          </div>
        </div>
      `).join("");
    }
  }

  // ── Render AI Suggestions ───────────────────────────────────
  function renderAISuggestions() {
    const list = document.getElementById("ai-suggestions-list");
    if (!list) return;

    list.innerHTML = report.aiSuggestions.map((text, i) => `
      <div class="ai-suggestion-item" role="listitem" style="animation-delay:${i * 80}ms">
        <div class="ai-suggestion-num" aria-hidden="true">${i + 1}</div>
        <div>${Utils.renderMarkdownLite(text)}</div>
      </div>
    `).join("");
  }

  // ── Render Questions Review ─────────────────────────────────
  function renderQuestionsReview() {
    const container = document.getElementById("questions-review");
    if (!container) return;

    const quizQuestions = LearnXData.quizzes["ds-avl"].questions;

    container.innerHTML = quizQuestions.map((q, idx) => {
      // Mock user answers if not present in session
      const userAns = sessionResult ? sessionResult.userAnswers?.[idx] : (idx === 0 || idx === 2 || idx === 3 || idx === 5 || idx === 6 || idx === 8 || idx === 9 ? q.correct : (q.correct + 1) % 4);
      const isCorrect = userAns === q.correct;
      const labels = ["A", "B", "C", "D"];

      return `
        <div class="card" style="margin-bottom: var(--space-4); background: var(--bg-elevated);" role="listitem">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom: var(--space-3); gap: var(--space-3);">
            <div style="font-weight: var(--fw-bold); font-size: var(--text-sm); display:flex; align-items:center; gap: var(--space-2);">
              <span class="badge ${isCorrect ? "badge-secondary" : "badge-accent"}">Q${idx + 1}</span>
              <span>${isCorrect ? "Correct ✅" : "Incorrect ❌"}</span>
            </div>
          </div>
          <p style="font-size: var(--text-sm); font-weight: var(--fw-medium); color: var(--text-primary); margin-bottom: var(--space-3);">${Utils.escapeHTML(q.question)}</p>
          <div style="font-size: var(--text-xs); display:flex; flex-direction:column; gap: var(--space-2); margin-bottom: var(--space-3);">
            <div style="color: ${isCorrect ? 'var(--color-secondary)' : 'var(--color-accent)'};">
              <strong>Your Answer:</strong> Option ${labels[userAns]} — ${Utils.escapeHTML(q.options[userAns] || "Skipped")}
            </div>
            ${!isCorrect ? `
              <div style="color: var(--color-secondary);">
                <strong>Correct Answer:</strong> Option ${labels[q.correct]} — ${Utils.escapeHTML(q.options[q.correct])}
              </div>
            ` : ""}
          </div>
          <div style="font-size: var(--text-xs); color: var(--text-muted); background: var(--bg-surface); padding: var(--space-3); border-radius: var(--radius-md); border-left: 3px solid var(--color-primary);">
            <strong>Explanation:</strong> ${Utils.escapeHTML(q.explanation)}
          </div>
        </div>
      `;
    }).join("");
  }

  // ── Init ────────────────────────────────────────────────────
  updateHeaderSummary();
  renderRadarChart();
  renderTopicChart();
  renderProgressChart();
  renderStrengthsWeaknesses();
  renderAISuggestions();
  renderQuestionsReview();

})();
