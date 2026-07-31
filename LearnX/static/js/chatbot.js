/**
 * LearnX — AI Chatbot / Mentor JS
 * Features: Persisted chat history via CRUDEngine, Web Speech API (STT + TTS), suggested prompts
 */

(function () {
  "use strict";

  const d = LearnXData;

  // ── Sidebar Toggle ──────────────────────────────────────────
  const sidebar   = document.getElementById("app-sidebar");
  const overlay   = document.getElementById("sidebar-overlay");
  const toggleBtn = document.getElementById("sidebar-toggle");

  function openSidebar() {
    sidebar.classList.add("open");
    overlay.classList.add("visible");
    toggleBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }
  function closeSidebar() {
    sidebar.classList.remove("open");
    overlay.classList.remove("visible");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }
  toggleBtn?.addEventListener("click", () => sidebar.classList.contains("open") ? closeSidebar() : openSidebar());
  overlay?.addEventListener("click", closeSidebar);

  // ── State ───────────────────────────────────────────────────
  let isListening = false;
  let ttsEnabled  = false;
  let isBotTyping = false;
  let recognition = null;

  // ── DOM Refs ────────────────────────────────────────────────
  const messagesEl     = document.getElementById("chat-messages");
  const inputEl        = document.getElementById("chat-input");
  const sendBtn        = document.getElementById("send-btn");
  const micBtn         = document.getElementById("mic-btn");
  const micIcon        = document.getElementById("mic-icon");
  const ttsToggleBtn   = document.getElementById("tts-toggle-btn");
  const ttsIcon        = document.getElementById("tts-icon");
  const speechStatusEl = document.getElementById("speech-status");
  const clearBtn       = document.getElementById("clear-chat-btn");
  const newChatBtn     = document.getElementById("new-chat-btn");
  const suggestedWrap  = document.getElementById("suggested-prompts");

  // ── Auto-resize Textarea ────────────────────────────────────
  inputEl?.addEventListener("input", () => {
    inputEl.style.height = "auto";
    inputEl.style.height = Math.min(inputEl.scrollHeight, 140) + "px";
  });

  // ── Suggested Prompts ───────────────────────────────────────
  function renderSuggestedPrompts() {
    if (!suggestedWrap) return;
    suggestedWrap.innerHTML = d.suggestedPrompts.map(prompt => `
      <button class="suggested-prompt-card" role="listitem" aria-label="Ask: ${Utils.escapeHTML(prompt)}"
              onclick="window._sendPrompt(${JSON.stringify(prompt)})">
        <span class="material-icons-round" style="font-size:16px; color: var(--color-primary-light);">lightbulb</span>
        ${Utils.escapeHTML(prompt)}
      </button>
    `).join("");
  }

  window._sendPrompt = (text) => {
    inputEl.value = text;
    sendMessage();
  };

  renderSuggestedPrompts();

  // ── Render Messages ─────────────────────────────────────────
  function renderMessage(role, text, timestamp = null, saveToDB = true) {
    const now = timestamp || new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

    // Hide welcome if present
    const welcome = document.getElementById("chat-welcome");
    if (welcome) welcome.remove();

    const swrap = document.getElementById("suggested-prompts-wrap");
    if (swrap) swrap.style.display = "none";

    const msgId = Utils.uid();
    const htmlContent = role === "bot" ? Utils.renderMarkdownLite(text) : Utils.escapeHTML(text);

    const ttsBtn = role === "bot" ? `
      <button class="speak-btn" aria-label="Read aloud" title="Read aloud (TTS)" 
              id="speak-${msgId}" onclick="window._speakMsg('${msgId}', ${JSON.stringify(text)})">
        <span class="material-icons-round" style="font-size:16px" aria-hidden="true">volume_up</span>
      </button>
    ` : "";

    const el = document.createElement("div");
    el.className = `message ${role}`;
    el.setAttribute("role", "article");
    el.innerHTML = `
      <div class="msg-avatar ${role}-avatar" aria-hidden="true">${role === "bot" ? "🤖" : "AS"}</div>
      <div class="msg-body">
        <div class="msg-bubble" id="bubble-${msgId}">${htmlContent}</div>
        <div class="msg-meta">${now} ${ttsBtn}</div>
      </div>
    `;
    messagesEl.appendChild(el);
    scrollToBottom();

    if (saveToDB) {
      CRUDEngine.saveChatMessage(role, text);
    }
  }

  function scrollToBottom() {
    messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: "smooth" });
  }

  // Load Saved Chat History (CRUD READ)
  function loadSavedChat() {
    const history = CRUDEngine.getChatHistory();
    if (history && history.length > 0) {
      history.forEach(msg => renderMessage(msg.role, msg.text, msg.time, false));
    } else {
      renderMessage("bot", d.chatbotResponses["default"], null, false);
    }
  }

  // ── Typing Indicator ────────────────────────────────────────
  function showTyping() {
    const el = document.createElement("div");
    el.className = "typing-indicator";
    el.id = "typing-indicator";
    el.innerHTML = `
      <div class="msg-avatar bot-avatar" aria-hidden="true">🤖</div>
      <div class="typing-dots" aria-hidden="true">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    messagesEl.appendChild(el);
    scrollToBottom();
    isBotTyping = true;
  }

  function hideTyping() {
    document.getElementById("typing-indicator")?.remove();
    isBotTyping = false;
  }

  // ── Predefined Q&A Response Logic ────────────────────────────
  function getBotResponse(userText) {
    const lower = userText.toLowerCase();
    const responses = d.chatbotResponses;

    // Match against predefined topic keys
    for (const [key, reply] of Object.entries(responses)) {
      if (key !== "default" && lower.includes(key)) return reply;
    }

    if (lower.includes("help") || lower.includes("what can you do")) return responses["default"];
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return "Hello Arjun! 😊 I'm your LearnX AI Mentor. I'm here to help you understand concepts, solve problems, and ace your exams. What subject would you like to explore today?";
    }
    if (lower.includes("study plan") || lower.includes("schedule")) {
      return "**Your Personalized Study Plan:**\n\n1. ✅ AVL Trees & Rotations (60 min)\n2. 🔄 Dynamic Programming — Knapsack (90 min)\n3. 📚 Database Normalization (60 min)\n\nBased on your performance, focus extra time on **Dynamic Programming** today!";
    }
    if (lower.includes("binary search")) {
      return "**Binary Search** is a divide-and-conquer algorithm that finds a target in a **sorted** array in O(log n) time.\n\n**Steps:**\n1. Compare target with middle element\n2. If equal → found!\n3. If target < middle → search left half\n4. If target > middle → search right half\n\n```\nlow = 0, high = n-1\nwhile low <= high:\n  mid = (low + high) / 2\n  if arr[mid] == target: return mid\n  elif arr[mid] < target: low = mid + 1\n  else: high = mid - 1\n```";
    }
    if (lower.includes("sorting") || lower.includes("sort")) {
      return "Here's a quick comparison of **sorting algorithms:**\n\n| Algorithm | Best | Average | Worst | Stable? |\n|-----------|------|---------|-------|---------|\n| Bubble Sort | O(n) | O(n²) | O(n²) | ✅ |\n| Selection Sort | O(n²) | O(n²) | O(n²) | ❌ |\n| Merge Sort | O(n log n) | O(n log n) | O(n log n) | ✅ |\n| Quick Sort | O(n log n) | O(n log n) | O(n²) | ❌ |\n| Heap Sort | O(n log n) | O(n log n) | O(n log n) | ❌ |\n\n**Merge Sort** is great for stability, while **Quick Sort** is fastest in practice!";
    }
    if (lower.includes("linked list")) {
      return "A **Linked List** is a linear data structure where elements are stored in **nodes** connected by pointers.\n\n**Types:**\n- **Singly Linked List** — each node points to the next\n- **Doubly Linked List** — nodes point both forward and backward\n- **Circular Linked List** — last node points back to the first\n\n**Key Operations:**\n- Insert at head: O(1)\n- Insert at tail: O(n) for singly, O(1) for doubly with tail pointer\n- Search: O(n)\n- Delete: O(n)\n\nLinked lists are great when you need frequent insertions/deletions!";
    }
    if (lower.includes("graph") || lower.includes("bfs") || lower.includes("dfs")) {
      return "**Graph Traversals:**\n\n🔵 **BFS (Breadth-First Search)**\n- Uses a **queue**\n- Explores level by level\n- Finds shortest path in unweighted graphs\n- Time: O(V + E)\n\n🟢 **DFS (Depth-First Search)**\n- Uses a **stack** (or recursion)\n- Explores as deep as possible first\n- Used for cycle detection, topological sort\n- Time: O(V + E)\n\nBoth are essential for competitive programming!";
    }
    if (lower.includes("sql") || lower.includes("query") || lower.includes("database")) {
      return "**Essential SQL Commands:**\n\n```sql\n-- Select with conditions\nSELECT name, grade FROM students WHERE grade > 80;\n\n-- Join two tables\nSELECT s.name, c.course_name\nFROM students s\nJOIN enrollments e ON s.id = e.student_id\nJOIN courses c ON e.course_id = c.id;\n\n-- Aggregation\nSELECT department, AVG(salary)\nFROM employees\nGROUP BY department\nHAVING AVG(salary) > 50000;\n```\n\nRemember: **WHERE** filters rows, **HAVING** filters groups!";
    }
    if (lower.includes("process") || lower.includes("thread")) {
      return "**Process vs Thread:**\n\n| Feature | Process | Thread |\n|---------|---------|--------|\n| Memory | Separate address space | Shared address space |\n| Creation | Heavyweight (slow) | Lightweight (fast) |\n| Communication | IPC (pipes, sockets) | Shared memory |\n| Crash impact | Isolated | Can crash entire process |\n\n**Key concepts:**\n- **Context switching** between processes is more expensive than between threads\n- **Multi-threading** is great for I/O-bound tasks\n- **Multi-processing** is better for CPU-bound tasks with isolation needs";
    }

    return `Great question! Let me explain **${userText.slice(0, 40)}**…\n\nThis is a topic covered in your Semester 5 curriculum. To give you the most accurate explanation, could you specify which subject this relates to?\n\n- **Data Structures** (Trees, Graphs, Hashing)\n- **Algorithms** (DP, Greedy, Divide & Conquer)\n- **Database Systems** (SQL, Normalization, Transactions)\n- **Operating Systems** (Processes, Memory, File Systems)`;
  }

  // ── Send Message ────────────────────────────────────────────
  function sendMessage() {
    const text = inputEl.value.trim();
    if (!text || isBotTyping) return;

    renderMessage("user", text);
    inputEl.value = "";
    inputEl.style.height = "auto";
    sendBtn.disabled = true;

    showTyping();
    const delay = 800 + Math.random() * 1000;
    setTimeout(() => {
      hideTyping();
      const response = getBotResponse(text);
      renderMessage("bot", response);
      sendBtn.disabled = false;
      if (ttsEnabled) speakText(response);
    }, delay);
  }

  sendBtn?.addEventListener("click", sendMessage);

  inputEl?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // ── Web Speech API — STT ────────────────────────────────────
  function setupSTT() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      micBtn?.addEventListener("click", () => Utils.showToast("Speech recognition not supported in this browser.", "warning"));
      return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous     = false;
    recognition.interimResults = true;
    recognition.lang           = "en-IN";

    recognition.onstart = () => {
      isListening = true;
      micBtn.classList.add("listening");
      micIcon.textContent = "mic";
      if (speechStatusEl) speechStatusEl.classList.add("visible");
    };

    recognition.onresult = (e) => {
      let transcript = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      inputEl.value = transcript;
    };

    recognition.onend = () => {
      isListening = false;
      micBtn.classList.remove("listening");
      micIcon.textContent = "mic";
      if (speechStatusEl) speechStatusEl.classList.remove("visible");
      if (inputEl.value.trim()) setTimeout(sendMessage, 300);
    };

    recognition.onerror = () => {
      isListening = false;
      micBtn.classList.remove("listening");
      if (speechStatusEl) speechStatusEl.classList.remove("visible");
    };

    micBtn?.addEventListener("click", () => {
      if (isListening) recognition.stop(); else recognition.start();
    });
  }

  setupSTT();

  // ── Web Speech API — TTS ────────────────────────────────────
  function speakText(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const plain = text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/`(.*?)`/g, "$1").replace(/\n/g, " ");
    const utterance = new SpeechSynthesisUtterance(plain);
    utterance.lang  = "en-IN";
    utterance.rate  = 0.95;
    window.speechSynthesis.speak(utterance);
  }

  window._speakMsg = (id, text) => {
    const btn = document.getElementById(`speak-${id}`);
    if (window.speechSynthesis?.speaking) {
      window.speechSynthesis.cancel();
      btn?.classList.remove("speaking");
      return;
    }
    speakText(text);
    btn?.classList.add("speaking");
    const check = setInterval(() => {
      if (!window.speechSynthesis?.speaking) {
        btn?.classList.remove("speaking");
        clearInterval(check);
      }
    }, 500);
  };

  ttsToggleBtn?.addEventListener("click", () => {
    ttsEnabled = !ttsEnabled;
    ttsToggleBtn.setAttribute("aria-pressed", ttsEnabled);
    ttsIcon.textContent = ttsEnabled ? "volume_up" : "volume_off";
    Utils.showToast(ttsEnabled ? "TTS enabled" : "TTS disabled", "info", 1800);
  });

  // ── Clear Chat (CRUD DELETE) ────────────────────────────────
  function clearChat() {
    CRUDEngine.clearChatHistory();
    messagesEl.innerHTML = "";
    renderMessage("bot", d.chatbotResponses["default"], null, false);
    const swrap = document.getElementById("suggested-prompts-wrap");
    if (swrap) swrap.style.display = "";
    window.speechSynthesis?.cancel();
    Utils.showToast("Chat history cleared (CRUD Delete)", "info");
  }

  clearBtn?.addEventListener("click", clearChat);
  newChatBtn?.addEventListener("click", clearChat);

  // ── Init ────────────────────────────────────────────────────
  loadSavedChat();

})();
