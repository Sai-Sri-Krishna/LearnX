/**
 * LearnX Mock Data
 * Centralized mock data for all pages (no server calls in this phase)
 */

const LearnXData = {

  // ─── CURRENT USER ─────────────────────────────────────────────────────────
  student: {
    id: "stu_001",
    name: "Arjun Sharma",
    email: "arjun.sharma@learnx.edu",
    avatar: null,
    initials: "AS",
    course: "B.Tech Computer Science",
    semester: 5,
    rollNo: "CS21B047",
    streak: 14,
    totalXP: 4820,
    rank: 12,
    joinedDate: "2021-08-15"
  },

  faculty: {
    id: "fac_001",
    name: "Dr. Priya Menon",
    email: "priya.menon@learnx.edu",
    initials: "PM",
    department: "Computer Science",
    subjects: ["Data Structures", "Algorithms", "Database Systems"],
    totalStudents: 142
  },

  // ─── STUDENT DASHBOARD ────────────────────────────────────────────────────
  studyPlan: [
    { time: "09:00 AM", subject: "Data Structures", topic: "AVL Trees & Rotations", duration: 60, status: "completed", color: "#6C63FF" },
    { time: "10:30 AM", subject: "Algorithms", topic: "Dynamic Programming — Knapsack", duration: 90, status: "in-progress", color: "#00D9A5" },
    { time: "12:00 PM", subject: "Database Systems", topic: "Normalization (3NF, BCNF)", duration: 60, status: "upcoming", color: "#FF6B6B" },
    { time: "02:00 PM", subject: "Operating Systems", topic: "Process Scheduling Algorithms", duration: 75, status: "upcoming", color: "#F59E0B" },
    { time: "04:00 PM", subject: "Computer Networks", topic: "TCP/IP Model & Protocols", duration: 60, status: "upcoming", color: "#3B82F6" }
  ],

  upcomingExams: [
    { subject: "Data Structures", date: "2026-08-05", daysLeft: 5, type: "Mid-Term", syllabus: ["Arrays", "Linked Lists", "Trees", "Graphs"], difficulty: "High" },
    { subject: "Algorithms", date: "2026-08-10", daysLeft: 10, type: "Quiz", syllabus: ["Sorting", "Searching", "DP"], difficulty: "Medium" },
    { subject: "Database Systems", date: "2026-08-18", daysLeft: 18, type: "Mid-Term", syllabus: ["ER Model", "SQL", "Normalization"], difficulty: "Medium" },
    { subject: "Operating Systems", date: "2026-08-25", daysLeft: 25, type: "Assignment", syllabus: ["Processes", "Memory", "File Systems"], difficulty: "Low" }
  ],

  subjectProgress: [
    { subject: "Data Structures", progress: 78, topics: 18, completed: 14, color: "#6C63FF" },
    { subject: "Algorithms", progress: 62, topics: 22, completed: 14, color: "#00D9A5" },
    { subject: "Database Systems", progress: 55, topics: 16, completed: 9, color: "#FF6B6B" },
    { subject: "Operating Systems", progress: 40, topics: 20, completed: 8, color: "#F59E0B" },
    { subject: "Computer Networks", progress: 30, topics: 24, completed: 7, color: "#3B82F6" }
  ],

  streakData: {
    current: 14,
    longest: 21,
    thisMonth: [
      true, true, false, true, true, true, true,
      true, true, true, false, false, true, true,
      true, true, true, true, false, true, true,
      true, true, true, true, true, true, true,
      true, true, true
    ]
  },

  recentActivity: [
    { type: "quiz", icon: "quiz", text: "Completed Algorithms Quiz — Scored 85%", time: "2 hours ago", badge: "85%" },
    { type: "study", icon: "book", text: "Studied AVL Trees for 45 mins", time: "3 hours ago", badge: "+45 XP" },
    { type: "assignment", icon: "assignment", text: "Submitted OS Assignment 3", time: "Yesterday", badge: "Submitted" },
    { type: "achievement", icon: "emoji_events", text: "Earned 'Consistency King' badge — 14 day streak!", time: "Yesterday", badge: "🏆" },
    { type: "resource", icon: "video_library", text: "Watched: Dynamic Programming Masterclass", time: "2 days ago", badge: "1h 20m" }
  ],

  studyMaterials: [
    { title: "Dynamic Programming Cheat Sheet", type: "PDF", subject: "Algorithms", time: "10 mins read", icon: "picture_as_pdf", color: "var(--color-primary)" },
    { title: "Process Scheduling Algorithms", type: "Video", subject: "Operating Systems", time: "25 mins watch", icon: "play_circle", color: "var(--color-accent)" },
    { title: "Normal Forms Explained (1NF to BCNF)", type: "Article", subject: "Database Systems", time: "15 mins read", icon: "article", color: "var(--color-secondary)" },
    { title: "TCP/IP vs OSI Model", type: "Interactive", subject: "Computer Networks", time: "20 mins", icon: "touch_app", color: "var(--color-warning)" }
  ],

  // ─── QUIZ DATA ────────────────────────────────────────────────────────────
  quizzes: {
    "ds-avl": {
      id: "ds-avl",
      title: "Data Structures — AVL Trees",
      subject: "Data Structures",
      totalQuestions: 10,
      timeLimit: 600, // seconds
      difficulty: "Medium",
      questions: [
        {
          id: 1,
          question: "What is the maximum height difference (balance factor) allowed in an AVL tree?",
          options: ["0", "1", "2", "3"],
          correct: 1,
          explanation: "In an AVL tree, the balance factor (height difference between left and right subtrees) must be -1, 0, or +1 at every node. So the maximum absolute difference is 1."
        },
        {
          id: 2,
          question: "Which rotation is performed when a node is inserted into the right subtree of the right child (RR imbalance)?",
          options: ["Left rotation", "Right rotation", "Left-Right rotation", "Right-Left rotation"],
          correct: 0,
          explanation: "RR imbalance (right-right case) is fixed by a single left rotation at the unbalanced node."
        },
        {
          id: 3,
          question: "What is the time complexity of search in an AVL tree?",
          options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
          correct: 1,
          explanation: "AVL trees maintain O(log n) height, so search is O(log n) in worst case — unlike a skewed BST which degrades to O(n)."
        },
        {
          id: 4,
          question: "An AVL tree with n nodes has height at most:",
          options: ["O(n)", "O(log n)", "O(√n)", "O(n²)"],
          correct: 1,
          explanation: "The height of an AVL tree is bounded by 1.44 log₂(n+2) − 0.328, which is O(log n)."
        },
        {
          id: 5,
          question: "Which of the following operations can violate AVL tree property?",
          options: ["Search", "Traversal", "Insertion and Deletion", "Height calculation"],
          correct: 2,
          explanation: "Only insertion and deletion can change the structure and potentially violate the AVL balance property, requiring rebalancing."
        },
        {
          id: 6,
          question: "What is the balance factor of a leaf node?",
          options: ["-1", "0", "1", "Undefined"],
          correct: 1,
          explanation: "A leaf node has no children. Height of both left and right subtrees is -1 (or treated as 0), so balance factor = 0."
        },
        {
          id: 7,
          question: "In a Left-Right (LR) rotation, which two rotations are performed?",
          options: [
            "Left on child, then right on grandparent",
            "Right on child, then left on grandparent",
            "Two left rotations",
            "Two right rotations"
          ],
          correct: 1,
          explanation: "LR rotation: first perform a right rotation on the left child, then a left rotation on the unbalanced node (grandparent)."
        },
        {
          id: 8,
          question: "What is the minimum number of nodes in an AVL tree of height 3?",
          options: ["4", "6", "7", "8"],
          correct: 2,
          explanation: "Using the AVL Fibonacci-like formula: N(h) = N(h-1) + N(h-2) + 1. N(0)=1, N(1)=2, N(2)=4, N(3)=7."
        },
        {
          id: 9,
          question: "Which data structure is an AVL tree most similar to in terms of balancing guarantee?",
          options: ["Heap", "Red-Black Tree", "B-Tree", "Trie"],
          correct: 1,
          explanation: "Both AVL trees and Red-Black trees are self-balancing BSTs. AVL trees are more strictly balanced (max height diff = 1), while Red-Black trees have a looser guarantee."
        },
        {
          id: 10,
          question: "After inserting 5 nodes into an empty AVL tree in the order 10, 20, 30, 40, 50, how many rotations occur in total?",
          options: ["1", "2", "3", "4"],
          correct: 1,
          explanation: "Inserting 10, 20 (no rotation), 30 → LL triggers left rotation (1st). Inserting 40 (no rotation), 50 → LL triggers left rotation (2nd). Total: 2 rotations."
        }
      ]
    },
    "os-scheduling": {
      id: "os-scheduling",
      title: "Operating Systems — Process Scheduling",
      subject: "Operating Systems",
      totalQuestions: 5,
      timeLimit: 300,
      difficulty: "Hard",
      questions: [
        {
          id: 1,
          question: "Which algorithm gives minimum average waiting time for a given set of processes?",
          options: ["FCFS", "SJF", "Round Robin", "Priority"],
          correct: 1,
          explanation: "Shortest Job First (SJF) is provably optimal for minimizing average waiting time."
        },
        {
          id: 2,
          question: "What is time quantum in Round Robin scheduling?",
          options: ["Time a process waits", "Max time allowed per process slice", "Total CPU time", "Context switch time"],
          correct: 1,
          explanation: "Time quantum is the slice of CPU time assigned to each process in RR."
        },
        {
          id: 3,
          question: "Starvation is most likely to occur in:",
          options: ["Round Robin", "SJF", "FCFS", "Multilevel Feedback Queue"],
          correct: 1,
          explanation: "SJF can starve long processes if short processes keep arriving."
        },
        {
          id: 4,
          question: "Which scheduling algorithm is non-preemptive?",
          options: ["SRTF", "Round Robin", "FCFS", "Priority (Preemptive)"],
          correct: 2,
          explanation: "First-Come, First-Served (FCFS) runs a process until it terminates or blocks."
        },
        {
          id: 5,
          question: "What causes a context switch?",
          options: ["Interrupt", "System call", "Time quantum expiration", "All of the above"],
          correct: 3,
          explanation: "A context switch can be triggered by hardware interrupts, software system calls, or OS timers."
        }
      ]
    }
  },

  // ─── REPORT / FEEDBACK DATA ───────────────────────────────────────────────
  reportData: {
    student: "Arjun Sharma",
    quiz: "Data Structures — AVL Trees",
    date: "2026-07-30",
    score: 7,
    total: 10,
    percentage: 70,
    timeTaken: "8m 42s",
    avgTime: "10m 00s",

    topicScores: [
      { topic: "AVL Properties", score: 100, max: 100 },
      { topic: "Rotations", score: 67, max: 100 },
      { topic: "Height & Complexity", score: 100, max: 100 },
      { topic: "Insertion/Deletion", score: 50, max: 100 },
      { topic: "Comparison with other DSTs", score: 50, max: 100 }
    ],

    subjectRadar: {
      labels: ["Data Structures", "Algorithms", "Database Systems", "Operating Systems", "Computer Networks", "Mathematics"],
      scores: [78, 62, 55, 40, 30, 68]
    },

    progressOverTime: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"],
      datasets: [
        { label: "Data Structures", data: [45, 52, 60, 67, 73, 78], color: "#6C63FF" },
        { label: "Algorithms", data: [30, 38, 45, 52, 57, 62], color: "#00D9A5" },
        { label: "Database Systems", data: [20, 28, 35, 42, 50, 55], color: "#FF6B6B" }
      ]
    },

    strengths: [
      { topic: "AVL Tree Properties", description: "Strong conceptual understanding of balance factors and height constraints.", icon: "✅" },
      { topic: "Time Complexity Analysis", description: "Correctly identified O(log n) bounds for AVL operations.", icon: "✅" },
      { topic: "Tree Traversals", description: "No errors on traversal-related questions.", icon: "✅" }
    ],

    weaknesses: [
      { topic: "LR/RL Rotations", description: "Confused the order of rotations in LR case. Review double rotation mechanics.", icon: "⚠️", resource: "Watch: Double Rotation Animation" },
      { topic: "Minimum Nodes Formula", description: "Incorrect answer on Fibonacci-based node count. Practice the recurrence N(h) = N(h-1) + N(h-2) + 1.", icon: "⚠️", resource: "Practice: AVL Height Problems" },
      { topic: "Insertion Sequence", description: "Miscounted rotations on sequential insertion. Trace through manually.", icon: "⚠️", resource: "Try: AVL Insertion Simulator" }
    ],

    aiSuggestions: [
      "Focus 20 minutes tomorrow on double rotations (LR and RL). Use a visual simulator.",
      "Re-attempt the minimum nodes recurrence with 3 worked examples before your next quiz.",
      "You are 8% above the class average — keep your current study streak going.",
      "Consider joining the 'Trees & Graphs' study group that meets Thursdays at 5 PM."
    ]
  },

  // ─── CHATBOT DATA ─────────────────────────────────────────────────────────
  chatbotResponses: {
    "avl tree": "An **AVL tree** is a self-balancing Binary Search Tree where the height difference between left and right subtrees (balance factor) is at most 1 for every node.\n\n**Key operations:**\n- Insert: O(log n)\n- Delete: O(log n)\n- Search: O(log n)\n\nWhen balance is violated after insertion/deletion, we use **rotations** (LL, RR, LR, RL) to restore balance. Want me to walk through a rotation example?",
    "dynamic programming": "**Dynamic Programming (DP)** is an algorithmic technique that solves complex problems by breaking them into overlapping subproblems and storing results to avoid redundant computation.\n\n**Two approaches:**\n1. **Memoization** (Top-Down): Recursive + cache\n2. **Tabulation** (Bottom-Up): Iterative + table\n\n**Classic problems:** Fibonacci, Knapsack, Longest Common Subsequence, Matrix Chain Multiplication.\n\nShall I explain any specific DP problem?",
    "normalization": "**Database Normalization** eliminates redundancy and ensures data integrity through normal forms:\n\n- **1NF**: Atomic values, no repeating groups\n- **2NF**: 1NF + no partial dependency on primary key\n- **3NF**: 2NF + no transitive dependency\n- **BCNF**: Stricter 3NF — every determinant is a candidate key\n\nWhich normal form would you like a worked example for?",
    "default": "I'm LearnX AI — your personalized study mentor! I can help you with:\n\n📚 **Concept explanations** (ask me anything from your syllabus)\n🧪 **Problem walkthroughs** (I'll show step-by-step solutions)\n📊 **Study planning** (tell me your exam date and I'll make a plan)\n🔍 **Doubt clearing** (paste your confusion and I'll clarify)\n\nWhat would you like to explore today?"
  },

  suggestedPrompts: [
    "Explain AVL tree rotations with an example",
    "What is dynamic programming? Give me 3 problems",
    "Help me understand database normalization",
    "Create a 7-day study plan for my Data Structures exam",
    "What are the differences between TCP and UDP?",
    "Explain process scheduling algorithms in OS"
  ],

  // ─── FACULTY DASHBOARD ───────────────────────────────────────────────────
  facultyData: {
    assignments: [
      { id: "A001", title: "Implement a Binary Search Tree", subject: "Data Structures", dueDate: "2026-08-02", daysLeft: 2, totalStudents: 48, submitted: 35, graded: 20, avgScore: 72, status: "active" },
      { id: "A002", title: "DP Problem Set — 5 Questions", subject: "Algorithms", dueDate: "2026-08-05", daysLeft: 5, totalStudents: 52, submitted: 28, graded: 0, avgScore: null, status: "active" },
      { id: "A003", title: "ER Diagram for Library System", subject: "Database Systems", dueDate: "2026-07-28", daysLeft: -2, totalStudents: 46, submitted: 44, graded: 44, avgScore: 81, status: "closed" },
      { id: "A004", title: "Process Scheduling Simulation", subject: "Operating Systems", dueDate: "2026-08-10", daysLeft: 10, totalStudents: 48, submitted: 10, graded: 0, avgScore: null, status: "active" },
      { id: "A005", title: "TCP/IP Protocol Analysis Report", subject: "Computer Networks", dueDate: "2026-08-15", daysLeft: 15, totalStudents: 45, submitted: 5, graded: 0, avgScore: null, status: "active" }
    ],

    classProgress: {
      labels: ["Data Structures", "Algorithms", "Database Systems", "Operating Systems", "Computer Networks"],
      classAvg: [72, 65, 78, 55, 60],
      topPerformers: [91, 88, 95, 78, 82]
    },

    atRiskStudents: [
      { name: "Rahul Verma", rollNo: "CS21B023", subject: "Data Structures", lastActive: "5 days ago", score: 38, issue: "Low quiz scores, missed 3 sessions" },
      { name: "Sneha Patel", rollNo: "CS21B031", subject: "Algorithms", lastActive: "3 days ago", score: 42, issue: "Incomplete assignments, attendance 60%" },
      { name: "Karan Mehta", rollNo: "CS21B015", subject: "Operating Systems", lastActive: "7 days ago", score: 30, issue: "No submissions in 2 weeks" },
      { name: "Divya Singh", rollNo: "CS21B038", subject: "Database Systems", lastActive: "2 days ago", score: 45, issue: "Struggling with normalization concepts" }
    ],

    recentSubmissions: [
      { student: "Meera Krishnan", assignment: "BST Implementation", time: "10 mins ago", status: "pending" },
      { student: "Aditya Joshi", assignment: "BST Implementation", time: "25 mins ago", status: "pending" },
      { student: "Pooja Nair", assignment: "BST Implementation", time: "1 hour ago", status: "graded", score: 88 },
      { student: "Rohan Das", assignment: "DP Problem Set", time: "2 hours ago", status: "pending" },
      { student: "Ananya Bose", assignment: "DP Problem Set", time: "3 hours ago", status: "graded", score: 76 }
    ],

    weeklyEngagement: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      data: [78, 82, 71, 89, 75, 45, 38]
    }
  }
};

// Freeze to prevent accidental mutation
Object.freeze(LearnXData);
