/**
 * LearnX Shared Utilities
 */

const Utils = {

  /**
   * Format a date string to readable format
   */
  formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  },

  /**
   * Calculate days remaining from today
   */
  daysUntil(dateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr);
    const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));
    return diff;
  },

  /**
   * Clamp a number between min and max
   */
  clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  },

  /**
   * Debounce a function
   */
  debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  /**
   * Generate a simple unique ID
   */
  uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },

  /**
   * Animate a number counter from 0 to target
   */
  animateCounter(el, target, duration = 1200, suffix = "") {
    const start = performance.now();
    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  },

  /**
   * Animate a progress bar width
   */
  animateProgress(el, targetPercent, delay = 0) {
    setTimeout(() => {
      el.style.width = targetPercent + "%";
    }, delay);
  },

  /**
   * Show a toast notification
   */
  showToast(message, type = "info", duration = 3500) {
    const existing = document.getElementById("learnx-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.id = "learnx-toast";
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "assertive");

    const icons = { info: "ℹ️", success: "✅", warning: "⚠️", error: "❌" };
    toast.innerHTML = `<span class="toast-icon">${icons[type] || "ℹ️"}</span><span class="toast-msg">${message}</span>`;

    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("toast-visible"));

    setTimeout(() => {
      toast.classList.remove("toast-visible");
      setTimeout(() => toast.remove(), 400);
    }, duration);
  },

  /**
   * Get color for a score percentage
   */
  scoreColor(pct) {
    if (pct >= 80) return "#00D9A5";
    if (pct >= 60) return "#F59E0B";
    return "#FF6B6B";
  },

  /**
   * Escape HTML to prevent XSS
   */
  escapeHTML(str) {
    const div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  },

  /**
   * Format seconds as MM:SS
   */
  formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  },

  /**
   * Navigate to a page (with optional params)
   */
  navigate(page, params = {}) {
    const query = new URLSearchParams(params).toString();
    window.location.href = page + (query ? `?${query}` : "");
  },

  /**
   * Get URL query param
   */
  getParam(key) {
    return new URLSearchParams(window.location.search).get(key);
  },

  /**
   * Store/get from sessionStorage safely
   */
  session: {
    set(key, val) {
      try { sessionStorage.setItem(`learnx_${key}`, JSON.stringify(val)); } catch {}
    },
    get(key, fallback = null) {
      try {
        const v = sessionStorage.getItem(`learnx_${key}`);
        return v !== null ? JSON.parse(v) : fallback;
      } catch { return fallback; }
    },
    clear() {
      try { sessionStorage.clear(); } catch {}
    }
  },

  /**
   * Render markdown-lite (bold, newlines, code)
   */
  renderMarkdownLite(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/`(.*?)`/g, "<code>$1</code>")
      .replace(/\n/g, "<br>")
      .replace(/- (.*?)(?=<br>|$)/g, "• $1");
  }

};
