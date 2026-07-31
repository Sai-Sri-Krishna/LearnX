/**
 * LearnX — Quiz / Exam Prep JS
 * Timed MCQ quiz with instant feedback, progress tracking, results modal
 */

(function () {
  "use strict";

  const quiz = LearnXData.quizzes["ds-avl"];
  const questions = quiz.questions;

  // ── State ───────────────────────────────────────────────────
  let currentQ       = 0;
  let answers        = new Array(questions.length).fill(null); // null = unanswered, -1 = skipped, 0-3 = choice
  let timeLeft       = quiz.timeLimit;
  let timerInterval  = null;
  let quizStarted    = false;
  let quizStartTime  = null;
  let checked        = false; // has current Q been checked

  // ── DOM Refs ────────────────────────────────────────────────
  const startScreen = document.getElementById("start-screen");
  const quizArea    = document.getElementById("quiz-area");
  const startBtn    = document.getElementById("start-quiz-btn");
  const timerEl     = document.getElementById("timer-display");
  const timerWrap   = document.getElementById("quiz-timer");
  const qCounterEl  = document.getElementById("q-counter");
  const qTrack      = document.getElementById("q-track");
  const qNumEl      = document.getElementById("question-num");
  const qTextEl     = document.getElementById("question-text");
  const optionsList = document.getElementById("options-list");
  const explBox     = document.getElementById("explanation-box");
  const explText    = document.getElementById("explanation-text");
  const prevBtn     = document.getElementById("prev-btn");
  const skipBtn     = document.getElementById("skip-btn");
  const checkBtn    = document.getElementById("check-btn");
  const nextBtn     = document.getElementById("next-btn");
  const submitBtn   = document.getElementById("submit-btn");
  const resultsModal= document.getElementById("results-modal");
  const retakeBtn   = document.getElementById("retake-btn");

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

  // ── Start Quiz ──────────────────────────────────────────────
  startBtn?.addEventListener("click", () => {
    startScreen.style.display = "none";
    quizArea.style.display    = "block";
    quizStarted   = true;
    quizStartTime = Date.now();
    startTimer();
    renderProgressTrack();
    renderQuestion(0);
    document.getElementById("quiz-header-badge").textContent = "AVL Trees Quiz";
  });

  // ── Timer ───────────────────────────────────────────────────
  function startTimer() {
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        Utils.showToast("Time's up! Submitting your quiz…", "warning");
        setTimeout(showResults, 1000);
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    timerEl.textContent = Utils.formatTime(timeLeft);
    timerWrap.classList.toggle("warning", timeLeft <= 120 && timeLeft > 60);
    timerWrap.classList.toggle("danger",  timeLeft <= 60);
    timerWrap.setAttribute("aria-label", `Time remaining: ${Utils.formatTime(timeLeft)}`);
  }

  // ── Progress Track ──────────────────────────────────────────
  function renderProgressTrack() {
    qTrack.innerHTML = questions.map((_, i) => `
      <div class="q-dot ${i === currentQ ? "current" : ""}" 
           role="listitem" 
           id="qdot-${i}"
           aria-label="Question ${i + 1}: ${getDotStatus(i)}"
           title="Q${i + 1}"
           tabindex="0"
           onclick="window._goToQ(${i})">
      </div>
    `).join("");
  }

  function getDotStatus(i) {
    if (answers[i] === null) return "not answered";
    if (answers[i] === -1)   return "skipped";
    return "answered";
  }

  function updateProgressTrack() {
    questions.forEach((_, i) => {
      const dot = document.getElementById(`qdot-${i}`);
      if (!dot) return;
      dot.className = "q-dot";
      if (i === currentQ)        dot.classList.add("current");
      else if (answers[i] === null) { /* default */ }
      else if (answers[i] === -1)   dot.classList.add("skipped");
      else                          dot.classList.add("answered");
      dot.setAttribute("aria-label", `Question ${i + 1}: ${getDotStatus(i)}`);
    });
  }

  // Allow jumping to a question (if already answered)
  window._goToQ = (i) => {
    if (!quizStarted) return;
    currentQ = i;
    checked  = answers[i] !== null && answers[i] !== -1;
    renderQuestion(i);
    updateProgressTrack();
  };

  // ── Render Question ─────────────────────────────────────────
  function renderQuestion(idx) {
    const q = questions[idx];

    qNumEl.textContent      = `Q${idx + 1}`;
    qNumEl.setAttribute("aria-label", `Question ${idx + 1} of ${questions.length}`);
    qCounterEl.textContent  = `${idx + 1} / ${questions.length}`;
    qCounterEl.setAttribute("aria-label", `Question ${idx + 1} of ${questions.length}`);
    qTextEl.textContent     = q.question;
    qTextEl.id              = "question-text";
    checked                 = answers[idx] !== null && answers[idx] !== -1;

    // Render options
    const labels = ["A", "B", "C", "D"];
    optionsList.innerHTML = q.options.map((opt, i) => `
      <button class="option-btn ${answers[idx] === i ? "selected" : ""}"
              id="opt-${i}"
              role="radio"
              aria-checked="${answers[idx] === i}"
              aria-label="Option ${labels[i]}: ${Utils.escapeHTML(opt)}"
              onclick="window._selectOption(${i})"
              ${checked ? "disabled" : ""}>
        <span class="option-label" aria-hidden="true">${labels[i]}</span>
        <span class="option-text">${Utils.escapeHTML(opt)}</span>
        ${checked ? `<span class="option-result-icon" aria-hidden="true">${i === q.correct ? "✅" : (answers[idx] === i ? "❌" : "")}</span>` : ""}
      </button>
    `).join("");

    // Apply correct/incorrect styling if already checked
    if (checked) {
      applyFeedbackStyles(idx);
      showExplanation(q.explanation);
    } else {
      explBox.classList.remove("visible");
      explBox.setAttribute("aria-hidden", "true");
    }

    // Update buttons
    updateNavButtons(idx);
    updateProgressTrack();

    // Re-enable check if answer is selected but not yet checked
    if (answers[idx] !== null && answers[idx] !== -1 && !checked) {
      checkBtn.disabled = false;
    } else {
      checkBtn.disabled = true;
    }
  }

  // ── Select Option ───────────────────────────────────────────
  window._selectOption = (i) => {
    if (checked) return;
    answers[currentQ] = i;
    checkBtn.disabled = false;

    // Update aria states
    const labels = ["A", "B", "C", "D"];
    questions[currentQ].options.forEach((_, idx) => {
      const btn = document.getElementById(`opt-${idx}`);
      if (!btn) return;
      btn.classList.toggle("selected", idx === i);
      btn.setAttribute("aria-checked", idx === i);
    });
  };

  // ── Check Answer ────────────────────────────────────────────
  checkBtn?.addEventListener("click", () => {
    if (answers[currentQ] === null) return;
    checked = true;
    applyFeedbackStyles(currentQ);
    showExplanation(questions[currentQ].explanation);
    updateNavButtons(currentQ);
    updateProgressTrack();

    // Disable options
    questions[currentQ].options.forEach((_, i) => {
      const btn = document.getElementById(`opt-${i}`);
      if (btn) btn.disabled = true;
    });

    // Update dots for answered state (color by correct/incorrect in results)
    const isCorrect = answers[currentQ] === questions[currentQ].correct;
    const dot = document.getElementById(`qdot-${currentQ}`);
    if (dot) {
      dot.className = `q-dot ${isCorrect ? "correct" : "incorrect"}`;
    }

    const toast = isCorrect ? "✅ Correct! Well done." : "❌ Not quite — check the explanation.";
    Utils.showToast(toast, isCorrect ? "success" : "error", 2500);
  });

  function applyFeedbackStyles(idx) {
    const q = questions[idx];
    const labels = ["A", "B", "C", "D"];
    q.options.forEach((_, i) => {
      const btn = document.getElementById(`opt-${i}`);
      if (!btn) return;
      btn.classList.remove("selected");
      if (i === q.correct) {
        btn.classList.add("correct");
        btn.setAttribute("aria-label", `Option ${labels[i]} (correct): ${Utils.escapeHTML(q.options[i])}`);
      } else if (answers[idx] === i) {
        btn.classList.add("incorrect");
        btn.setAttribute("aria-label", `Option ${labels[i]} (your answer, incorrect): ${Utils.escapeHTML(q.options[i])}`);
      }

      // Add result icons
      const icon = btn.querySelector(".option-result-icon");
      if (icon) {
        icon.textContent = i === q.correct ? "✅" : (answers[idx] === i ? "❌" : "");
      } else {
        const span = document.createElement("span");
        span.className = "option-result-icon";
        span.setAttribute("aria-hidden", "true");
        span.textContent = i === q.correct ? "✅" : (answers[idx] === i ? "❌" : "");
        btn.appendChild(span);
      }
    });
  }

  function showExplanation(text) {
    explText.textContent = text;
    explBox.classList.add("visible");
    explBox.removeAttribute("aria-hidden");
    explBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // ── Nav Buttons ─────────────────────────────────────────────
  function updateNavButtons(idx) {
    prevBtn.disabled   = idx === 0;
    checkBtn.style.display  = checked ? "none" : "flex";
    nextBtn.style.display   = (checked && idx < questions.length - 1) ? "flex" : "none";
    submitBtn.style.display = (checked && idx === questions.length - 1) ? "flex" : "none";
    skipBtn.style.display   = checked ? "none" : "flex";
  }

  prevBtn?.addEventListener("click", () => {
    if (currentQ > 0) {
      currentQ--;
      checked = answers[currentQ] !== null && answers[currentQ] !== -1;
      renderQuestion(currentQ);
    }
  });

  skipBtn?.addEventListener("click", () => {
    answers[currentQ] = -1;
    const dot = document.getElementById(`qdot-${currentQ}`);
    if (dot) dot.classList.add("skipped");
    if (currentQ < questions.length - 1) {
      currentQ++;
      checked = false;
      renderQuestion(currentQ);
    } else {
      Utils.showToast("This is the last question. Submit when ready.", "info");
      submitBtn.style.display = "flex";
      nextBtn.style.display   = "none";
      skipBtn.style.display   = "none";
    }
  });

  nextBtn?.addEventListener("click", () => {
    if (currentQ < questions.length - 1) {
      currentQ++;
      checked = answers[currentQ] !== null && answers[currentQ] !== -1;
      renderQuestion(currentQ);
    }
  });

  submitBtn?.addEventListener("click", showResults);

  // ── Show Results ────────────────────────────────────────────
  function showResults() {
    clearInterval(timerInterval);

    const correct   = answers.filter((a, i) => a === questions[i].correct).length;
    const incorrect = answers.filter((a, i) => a !== null && a !== -1 && a !== questions[i].correct).length;
    const skipped   = answers.filter(a => a === null || a === -1).length;
    const pct       = Math.round((correct / questions.length) * 100);
    const timeUsed  = quiz.timeLimit - timeLeft;

    // Populate modal
    document.getElementById("result-score-num").textContent = `${correct}/${questions.length}`;
    document.getElementById("result-score-pct").textContent  = `${pct}%`;
    document.getElementById("result-correct").textContent    = correct;
    document.getElementById("result-incorrect").textContent  = incorrect;
    document.getElementById("result-time").textContent       = Utils.formatTime(timeUsed);

    // Score ring
    const ring = document.getElementById("score-ring");
    const scoreColor = Utils.scoreColor(pct);
    const angle = Math.round((pct / 100) * 360);
    ring.style.setProperty("--score-color", scoreColor);
    ring.style.setProperty("--score-angle", angle + "deg");
    document.getElementById("result-score-num").style.color = scoreColor;

    // Grade message
    const grade = pct >= 80 ? "🏆 Excellent work!" : pct >= 60 ? "👍 Good effort!" : "💪 Keep practicing!";
    const gradeEl = document.getElementById("grade-message");
    gradeEl.innerHTML = `<span class="badge ${pct >= 80 ? "badge-secondary" : pct >= 60 ? "badge-warning" : "badge-accent"}" style="font-size: var(--text-base); padding: var(--space-2) var(--space-5);">${grade}</span>`;

    // Open modal
    resultsModal.classList.add("open");
    resultsModal.querySelector(".modal").focus();

    // Store results for report page
    Utils.session.set("lastQuizResult", { correct, incorrect, skipped, pct, timeUsed, total: questions.length });
  }

  // Close modal on overlay click
  resultsModal?.addEventListener("click", (e) => {
    if (e.target === resultsModal) resultsModal.classList.remove("open");
  });

  // Retake
  retakeBtn?.addEventListener("click", () => {
    resultsModal.classList.remove("open");
    answers    = new Array(questions.length).fill(null);
    currentQ   = 0;
    checked    = false;
    timeLeft   = quiz.timeLimit;
    clearInterval(timerInterval);
    startTimer();
    updateTimerDisplay();
    renderProgressTrack();
    renderQuestion(0);
  });

  // Keyboard trap for modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && resultsModal.classList.contains("open")) {
      resultsModal.classList.remove("open");
    }
  });

})();
