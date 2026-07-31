/**
 * LearnX — CRUD Data Engine
 * Manages persistent state in localStorage with full CRUD operations for:
 * - Study Plan (Create, Read, Update, Delete)
 * - Profile Data (Read, Update)
 * - Assignments (Create, Read, Update, Delete)
 * - At-Risk Nudges (Update)
 * - Chat Messages (Create, Read, Delete)
 */

const CRUDEngine = (function () {
  "use strict";

  const STORAGE_KEY = "learnx_db_v1";

  // Default state cloned from mock-data
  function getInitialData() {
    return {
      student: {
        id: "stu_001",
        name: "Arjun Sharma",
        email: "arjun.sharma@learnx.edu",
        course: "B.Tech Computer Science",
        semester: 5,
        rollNo: "CS21B047",
        institution: "Indian Institute of Technology",
        bio: "Passionate about Data Structures, AI, and Distributed Systems.",
        streak: 14,
        totalXP: 4820,
        rank: 12,
        studyGoal: "Master AVL Trees & DP before Mid-Terms"
      },
      faculty: {
        id: "fac_001",
        name: "Dr. Priya Menon",
        email: "priya.menon@learnx.edu",
        department: "Computer Science",
        subjects: ["Data Structures", "Algorithms", "Database Systems"],
        totalStudents: 142
      },
      studyPlan: [
        { id: "sp_1", time: "09:00 AM", subject: "Data Structures", topic: "AVL Trees & Rotations", duration: 60, status: "completed", color: "#6C63FF" },
        { id: "sp_2", time: "10:30 AM", subject: "Algorithms", topic: "Dynamic Programming — Knapsack", duration: 90, status: "in-progress", color: "#00D9A5" },
        { id: "sp_3", time: "12:00 PM", subject: "Database Systems", topic: "Normalization (3NF, BCNF)", duration: 60, status: "upcoming", color: "#FF6B6B" },
        { id: "sp_4", time: "02:00 PM", subject: "Operating Systems", topic: "Process Scheduling Algorithms", duration: 75, status: "upcoming", color: "#F59E0B" },
        { id: "sp_5", time: "04:00 PM", subject: "Computer Networks", topic: "TCP/IP Model & Protocols", duration: 60, status: "upcoming", color: "#3B82F6" }
      ],
      assignments: [
        { id: "A001", title: "Implement a Binary Search Tree", subject: "Data Structures", dueDate: "2026-08-02", daysLeft: 2, totalStudents: 48, submitted: 35, graded: 20, avgScore: 72, status: "active", desc: "Write clean C++/Java code implementing BST insertion, deletion, and tree traversals." },
        { id: "A002", title: "DP Problem Set — 5 Questions", subject: "Algorithms", dueDate: "2026-08-05", daysLeft: 5, totalStudents: 52, submitted: 28, graded: 0, avgScore: null, status: "active", desc: "Solve 5 DP problems: 0/1 Knapsack, LCS, LIS, Coin Change, Edit Distance." },
        { id: "A003", title: "ER Diagram for Library System", subject: "Database Systems", dueDate: "2026-07-28", daysLeft: -2, totalStudents: 46, submitted: 44, graded: 44, avgScore: 81, status: "closed", desc: "Design ER diagram identifying key entities, relationships, cardinalities, and constraints." },
        { id: "A004", title: "Process Scheduling Simulation", subject: "Operating Systems", dueDate: "2026-08-10", daysLeft: 10, totalStudents: 48, submitted: 10, graded: 0, avgScore: null, status: "active", desc: "Simulate FCFS, SJF, Round Robin scheduling algorithms in Python or C." },
        { id: "A005", title: "TCP/IP Protocol Analysis Report", subject: "Computer Networks", dueDate: "2026-08-15", daysLeft: 15, totalStudents: 45, submitted: 5, graded: 0, avgScore: null, status: "active", desc: "Use Wireshark to capture and analyze TCP 3-way handshake and HTTP packets." }
      ],
      atRiskStudents: [
        { id: "ar_1", name: "Rahul Verma", rollNo: "CS21B023", subject: "Data Structures", lastActive: "5 days ago", score: 38, issue: "Low quiz scores, missed 3 sessions", nudged: false },
        { id: "ar_2", name: "Sneha Patel", rollNo: "CS21B031", subject: "Algorithms", lastActive: "3 days ago", score: 42, issue: "Incomplete assignments, attendance 60%", nudged: false },
        { id: "ar_3", name: "Karan Mehta", rollNo: "CS21B015", subject: "Operating Systems", lastActive: "7 days ago", score: 30, issue: "No submissions in 2 weeks", nudged: false },
        { id: "ar_4", name: "Divya Singh", rollNo: "CS21B038", subject: "Database Systems", lastActive: "2 days ago", score: 45, issue: "Struggling with normalization concepts", nudged: false }
      ],
      chatHistory: []
    };
  }

  let cachedDB = null;

  // Load from Storage or injected state
  function loadDB() {
    if (cachedDB) return cachedDB;

    if (window.LearnXDatabaseState) {
      cachedDB = window.LearnXDatabaseState;
      return cachedDB;
    }

    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        const init = getInitialData();
        saveDB(init);
        cachedDB = init;
        return init;
      }
      cachedDB = JSON.parse(data);
      return cachedDB;
    } catch {
      const init = getInitialData();
      cachedDB = init;
      return init;
    }
  }

  // Save to Storage (fallback)
  function saveDB(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error("Storage save error", e);
    }
  }

  return {
    // ── Student Profile CRUD ──────────────────────────────────
    getProfile() {
      const db = loadDB();
      // Check active user role from session
      const userSession = Utils.session.get("user");
      if (userSession && userSession.role === "faculty") {
        return { ...db.faculty, role: "faculty" };
      }
      return { ...db.student, role: "student" };
    },

    updateProfile(updatedFields) {
      const db = loadDB();
      const userSession = Utils.session.get("user");
      const isFaculty = userSession && userSession.role === "faculty";
      const role = isFaculty ? "faculty" : "student";

      if (isFaculty) {
        db.faculty = { ...db.faculty, ...updatedFields };
      } else {
        db.student = { ...db.student, ...updatedFields };
      }
      saveDB(db);

      // Sync backend
      fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, ...updatedFields })
      }).catch(err => console.error("Backend sync failed", err));

      return isFaculty ? db.faculty : db.student;
    },

    // ── Study Plan CRUD ───────────────────────────────────────
    getStudyPlan() {
      return loadDB().studyPlan;
    },

    addStudyPlanItem(item) {
      const db = loadDB();
      const newItem = {
        id: "sp_" + Date.now(),
        time: item.time || "12:00 PM",
        subject: item.subject || "General Study",
        topic: item.topic || "Self Study Topic",
        duration: parseInt(item.duration) || 60,
        status: item.status || "upcoming",
        color: item.color || "#6C63FF"
      };
      db.studyPlan.push(newItem);
      saveDB(db);

      // Sync backend
      fetch('/api/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      }).catch(err => console.error("Backend sync failed", err));

      return newItem;
    },

    updateStudyPlanStatus(id, newStatus) {
      const db = loadDB();
      const item = db.studyPlan.find(s => s.id === id);
      if (item) {
        item.status = newStatus;
        saveDB(db);

        // Sync backend
        fetch(`/api/study-plan/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus })
        }).catch(err => console.error("Backend sync failed", err));
      }
      return item;
    },

    deleteStudyPlanItem(id) {
      const db = loadDB();
      db.studyPlan = db.studyPlan.filter(s => s.id !== id);
      saveDB(db);

      // Sync backend
      fetch(`/api/study-plan/${id}`, {
        method: 'DELETE'
      }).catch(err => console.error("Backend sync failed", err));
    },

    // ── Assignments CRUD ──────────────────────────────────────
    getAssignments() {
      return loadDB().assignments;
    },

    addAssignment(asgn) {
      const db = loadDB();
      const newAsgn = {
        id: "A" + (db.assignments.length + 1).toString().padStart(3, '0'),
        title: asgn.title,
        subject: asgn.subject,
        dueDate: asgn.dueDate,
        daysLeft: Utils.daysUntil(asgn.dueDate),
        totalStudents: 48,
        submitted: 0,
        graded: 0,
        avgScore: null,
        status: "active",
        desc: asgn.desc || "Standard coursework assignment."
      };
      db.assignments.unshift(newAsgn);
      saveDB(db);

      // Sync backend
      fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAsgn)
      }).catch(err => console.error("Backend sync failed", err));

      return newAsgn;
    },

    updateAssignment(id, updatedFields) {
      const db = loadDB();
      const idx = db.assignments.findIndex(a => a.id === id);
      if (idx !== -1) {
        db.assignments[idx] = { ...db.assignments[idx], ...updatedFields };
        saveDB(db);
        // Put backend sync if needed, currently not actively called in frontend
        return db.assignments[idx];
      }
      return null;
    },

    deleteAssignment(id) {
      const db = loadDB();
      db.assignments = db.assignments.filter(a => a.id !== id);
      saveDB(db);

      // Sync backend
      fetch(`/api/assignments/${id}`, {
        method: 'DELETE'
      }).catch(err => console.error("Backend sync failed", err));
    },

    // ── At-Risk Students Nudge CRUD ───────────────────────────
    getAtRiskStudents() {
      return loadDB().atRiskStudents;
    },

    nudgeStudent(id) {
      const db = loadDB();
      const s = db.atRiskStudents.find(item => item.id === id);
      if (s) {
        s.nudged = true;
        saveDB(db);

        // Sync backend
        fetch(`/api/nudge/${id}`, {
          method: 'POST'
        }).catch(err => console.error("Backend sync failed", err));
      }
      return s;
    },

    // ── Chat History CRUD ─────────────────────────────────────
    getChatHistory() {
      return loadDB().chatHistory || [];
    },

    saveChatMessage(role, text) {
      const db = loadDB();
      if (!db.chatHistory) db.chatHistory = [];
      const msg = {
        id: "msg_" + Date.now(),
        role,
        text,
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      };
      db.chatHistory.push(msg);
      saveDB(db);

      // Sync backend
      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(msg)
      }).catch(err => console.error("Backend sync failed", err));

      return msg;
    },

    clearChatHistory() {
      const db = loadDB();
      db.chatHistory = [];
      saveDB(db);

      // Sync backend
      fetch('/api/chat', {
        method: 'DELETE'
      }).catch(err => console.error("Backend sync failed", err));
    },

    // Reset DB to default
    resetDB() {
      const init = getInitialData();
      saveDB(init);
      cachedDB = init;
      return init;
    }
  };

})();
