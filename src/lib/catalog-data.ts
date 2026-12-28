import type { CoreSubject, RoadmapDefinition } from "@/lib/types";

export const CORE_SUBJECTS: CoreSubject[] = [
  {
    slug: "dbms",
    title: "Database Management Systems",
    shortTitle: "DBMS",
    category: "Core CS",
    description:
      "Relational modeling, ACID transactions, normalization, indexing, concurrency control, and query optimization.",
    topics: [
      {
        slug: "acid-properties",
        title: "ACID Properties & Transactions",
        summary: "Atomicity, Consistency, Isolation, Durability and transaction lifecycle states.",
        readTime: "8 min",
      },
      {
        slug: "normalization",
        title: "Normalization (1NF to BCNF)",
        summary: "Functional dependencies, anomalies, lossless joins, and decomposition rules.",
        readTime: "12 min",
      },
      {
        slug: "indexing",
        title: "Indexing & B+ Trees",
        summary: "Clustered vs non-clustered indexes, hash indexes, and B+ tree traversal.",
        readTime: "10 min",
      },
      {
        slug: "concurrency-control",
        title: "Concurrency & Deadlocks",
        summary: "Two-phase locking, isolation levels, serializability, and deadlock prevention.",
        readTime: "11 min",
      },
    ],
    interviewQuestions: [
      {
        id: "dbms-q1",
        question: "What are ACID properties in a database transaction?",
        shortAnswer:
          "ACID stands for Atomicity (all-or-nothing), Consistency (preserves invariants), Isolation (concurrent transactions don't interfere), and Durability (committed changes survive crashes).",
        detailedExplanation:
          "Transactions group one or more read/write operations into a single logical unit of work. Atomicity relies on undo logs, Durability relies on write-ahead logging (WAL), Isolation relies on locking or MVCC, and Consistency is enforced via schema constraints and application rules.",
        example:
          "In a bank transfer of ₹1,000 from A to B, debiting A and crediting B must both succeed (Atomicity) so total balance remains constant (Consistency).",
        importantPoints: [
          "WAL (Write-Ahead Logging) enables both Atomicity and Durability.",
          "Isolation levels trade strictness for higher concurrency throughput.",
        ],
        difficulty: 2,
      },
      {
        id: "dbms-q2",
        question: "Explain the difference between a Primary Key and a Foreign Key.",
        shortAnswer:
          "A Primary Key uniquely identifies every row in a table (NOT NULL + UNIQUE). A Foreign Key references a Primary Key in another table to enforce referential integrity.",
        detailedExplanation:
          "A table can have only one primary key (single or composite), whereas it can have multiple foreign keys pointing to parent tables. Foreign keys prevent orphan records via rules like ON DELETE CASCADE or RESTRICT.",
        importantPoints: [
          "Primary keys cannot contain NULL values.",
          "Foreign keys can contain NULLs and duplicate values unless constrained.",
        ],
        difficulty: 1,
      },
      {
        id: "dbms-q3",
        question: "What is Normalization and why is BCNF stricter than 3NF?",
        shortAnswer:
          "Normalization reduces data redundancy and update anomalies by organizing schemas into normal forms. BCNF requires every non-trivial functional dependency X → Y to have X as a superkey.",
        detailedExplanation:
          "3NF allows a dependency X → Y if Y is a prime attribute (part of a candidate key). BCNF removes that exception, ensuring zero functional dependency-based redundancy—though occasionally at the cost of dependency preservation.",
        importantPoints: [
          "1NF: Atomic values only.",
          "2NF: No partial dependency on candidate keys.",
          "3NF: No transitive dependency.",
          "BCNF: Every determinant must be a superkey.",
        ],
        difficulty: 3,
      },
    ],
  },
  {
    slug: "operating-systems",
    title: "Operating Systems",
    shortTitle: "OS",
    category: "Core CS",
    description:
      "Processes, threads, CPU scheduling, synchronization, deadlocks, virtual memory, and file systems.",
    topics: [
      {
        slug: "processes-vs-threads",
        title: "Processes & Threads",
        summary: "Address spaces, PCB, context switching overhead, and multithreading models.",
        readTime: "7 min",
      },
      {
        slug: "cpu-scheduling",
        title: "CPU Scheduling Algorithms",
        summary: "FCFS, SJF, SRTF, Round Robin, Priority Scheduling, and starvation.",
        readTime: "10 min",
      },
      {
        slug: "virtual-memory",
        title: "Paging & Virtual Memory",
        summary: "Page tables, TLB, page faults, LRU replacement, and thrashing.",
        readTime: "12 min",
      },
    ],
    interviewQuestions: [
      {
        id: "os-q1",
        question: "What is the difference between a process and a thread?",
        shortAnswer:
          "A process is an independent program in execution with its own memory space. A thread is a lightweight execution unit within a process sharing heap, code, and file descriptors.",
        detailedExplanation:
          "Because threads share the same virtual address space, context switching between threads is significantly faster than between processes, though synchronization primitives are required to avoid race conditions.",
        importantPoints: [
          "Each thread keeps its own stack, registers, and program counter.",
          "Inter-process communication (IPC) uses pipes, sockets, or shared memory.",
        ],
        difficulty: 2,
      },
      {
        id: "os-q2",
        question: "What are the four Coffman conditions for a deadlock?",
        shortAnswer:
          "Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait must all hold simultaneously for a deadlock to occur.",
        detailedExplanation:
          "Breaking any single condition prevents deadlocks. Practical OS kernels often use detection/recovery or banker's algorithm concepts in constrained environments.",
        importantPoints: [
          "Circular wait is commonly prevented via strict lock ordering.",
        ],
        difficulty: 2,
      },
    ],
  },
  {
    slug: "computer-networks",
    title: "Computer Networks",
    shortTitle: "CN",
    category: "Core CS",
    description:
      "OSI & TCP/IP models, routing, HTTP/HTTPS, DNS, congestion control, and socket fundamentals.",
    topics: [
      {
        slug: "osi-tcp-ip",
        title: "OSI & TCP/IP Models",
        summary: "Responsibilities and protocols across all 7 OSI and 4 TCP/IP layers.",
        readTime: "9 min",
      },
      {
        slug: "tcp-vs-udp",
        title: "TCP vs UDP & 3-Way Handshake",
        summary: "Reliability, flow control, congestion control, and connection setup.",
        readTime: "8 min",
      },
    ],
    interviewQuestions: [
      {
        id: "cn-q1",
        question: "What happens when you type a URL in your browser and press Enter?",
        shortAnswer:
          "Browser checks cache → DNS lookup resolves IP → TCP 3-way handshake → TLS handshake (for HTTPS) → HTTP request/response → DOM/CSSOM rendering.",
        detailedExplanation:
          "This classic interview question evaluates end-to-end understanding of DNS, transport protocols, TLS encryption, HTTP semantics, and browser rendering pipelines.",
        importantPoints: [
          "Mention DNS caching layers: browser, OS, router, ISP resolver.",
          "Mention HTTP/2 multiplexing or HTTP/3 QUIC over UDP if relevant.",
        ],
        difficulty: 3,
      },
    ],
  },
  {
    slug: "oops",
    title: "Object-Oriented Programming",
    shortTitle: "OOPS",
    category: "Core CS",
    description:
      "Encapsulation, abstraction, inheritance, polymorphism, SOLID principles, and core design patterns.",
    topics: [
      {
        slug: "four-pillars",
        title: "The Four Pillars of OOP",
        summary: "Practical examples of encapsulation, abstraction, inheritance, and polymorphism.",
        readTime: "8 min",
      },
      {
        slug: "solid-principles",
        title: "SOLID Design Principles",
        summary: "Writing maintainable, extensible object-oriented architectures.",
        readTime: "10 min",
      },
    ],
    interviewQuestions: [
      {
        id: "oops-q1",
        question: "What is the difference between compile-time and runtime polymorphism?",
        shortAnswer:
          "Compile-time polymorphism (method overloading) is resolved by the compiler. Runtime polymorphism (method overriding) is resolved dynamically via virtual dispatch.",
        detailedExplanation:
          "Overloading uses identical method names with different parameter signatures. Overriding redefines a superclass method in a subclass and relies on vtable/dynamic binding at runtime.",
        importantPoints: [
          "Return type alone cannot distinguish overloaded methods.",
        ],
        difficulty: 2,
      },
    ],
  },
  {
    slug: "computer-architecture",
    title: "Computer Architecture",
    shortTitle: "COA",
    category: "Systems",
    description: "Instruction pipelines, caches, memory hierarchy, ALU design, and CPU performance.",
    topics: [
      {
        slug: "cache-memory",
        title: "Cache Memory & Locality",
        summary: "Temporal/spatial locality, direct vs associative mapping, and write policies.",
        readTime: "9 min",
      },
    ],
    interviewQuestions: [],
  },
  {
    slug: "software-engineering",
    title: "Software Engineering",
    shortTitle: "SE",
    category: "Engineering",
    description: "SDLC models, Agile/Scrum, testing pyramids, CI/CD, and system maintainability.",
    topics: [
      {
        slug: "sdlc-agile",
        title: "SDLC & Agile Methodologies",
        summary: "Waterfall vs Agile, sprints, code reviews, and iterative delivery.",
        readTime: "7 min",
      },
    ],
    interviewQuestions: [],
  },
  {
    slug: "sql",
    title: "Structured Query Language",
    shortTitle: "SQL",
    category: "Core CS",
    description: "Joins, aggregations, window functions, CTEs, subqueries, and query tuning.",
    topics: [
      {
        slug: "joins-and-window-functions",
        title: "Joins & Window Functions",
        summary: "INNER, LEFT, RIGHT, FULL OUTER joins plus RANK, DENSE_RANK, and ROW_NUMBER.",
        readTime: "10 min",
      },
    ],
    interviewQuestions: [
      {
        id: "sql-q1",
        question: "What is the difference between WHERE and HAVING?",
        shortAnswer:
          "WHERE filters individual rows before grouping; HAVING filters aggregated groups after GROUP BY.",
        detailedExplanation:
          "Aggregate functions like COUNT() or SUM() cannot be used inside a WHERE clause because grouping has not occurred yet.",
        importantPoints: [
          "SQL execution order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.",
        ],
        difficulty: 2,
      },
    ],
  },
  {
    slug: "compiler-design",
    title: "Compiler Design",
    shortTitle: "CD",
    category: "Systems",
    description: "Lexical analysis, parsing (LL/LR), syntax trees, intermediate code, and optimization.",
    topics: [
      {
        slug: "phases-of-compiler",
        title: "Phases of a Compiler",
        summary: "From source characters to tokens, AST, IR, and target machine code.",
        readTime: "8 min",
      },
    ],
    interviewQuestions: [],
  },
];

export const PLACEMENT_COMPANIES = [
  {
    slug: "accenture",
    name: "Accenture",
    overview: "Cognitive & technical assessment followed by coding and communication rounds.",
    focusAreas: ["DSA Basics", "Pseudocode", "SQL", "Core CS", "Behavioral"],
  },
  {
    slug: "cognizant",
    name: "Cognizant",
    overview: "GenC aptitude, SQL/coding evaluation, and technical + HR interview panel.",
    focusAreas: ["Arrays & Strings", "SQL Queries", "OOPS", "DBMS"],
  },
  {
    slug: "tcs",
    name: "TCS",
    overview: "NQT Ninja/Digital/Prime tracks evaluating quantitative aptitude, coding, and core CS.",
    focusAreas: ["Problem Solving", "Strings", "DBMS", "OS", "CN"],
  },
  {
    slug: "infosys",
    name: "Infosys",
    overview: "Online test with reasoning, pseudocode, puzzles, and technical/HR interview.",
    focusAreas: ["Greedy", "DP Basics", "SQL", "OOPS"],
  },
  {
    slug: "wipro",
    name: "Wipro",
    overview: "NLTH coding, essay writing, aptitude, and project-focused interview.",
    focusAreas: ["Arrays", "Basic Math", "Core CS", "Projects"],
  },
  {
    slug: "ltimindtree",
    name: "LTIMindtree",
    overview: "Technical MCQ + coding round followed by deep CS fundamentals interview.",
    focusAreas: ["DSA", "DBMS", "SQL", "Web Basics"],
  },
  {
    slug: "capgemini",
    name: "Capgemini",
    overview: "Pseudocode, game-based aptitude, English assessment, and technical interview.",
    focusAreas: ["Pseudocode", "OOPS", "DBMS", "Networking"],
  },
  {
    slug: "deloitte",
    name: "Deloitte",
    overview: "Analytical aptitude, technical problem solving, case/project discussion, and HR.",
    focusAreas: ["SQL", "DBMS", "System Basics", "Communication"],
  },
];

export const HR_QUESTIONS = [
  {
    question: "Tell me about yourself / Introduce yourself.",
    framework: "Present → Past → Future",
    tip: "Spend 60–90 seconds highlighting your current focus, 1–2 concrete projects or internships, core technical strengths, and why this role fits your trajectory.",
  },
  {
    question: "What are your strengths and weaknesses?",
    framework: "Evidence + Growth Action",
    tip: "Back every strength with a brief example. Choose a genuine, non-fatal weakness and explain the concrete system you use to improve it.",
  },
  {
    question: "Tell me about a time you solved a difficult bug or team conflict.",
    framework: "STAR (Situation, Task, Action, Result)",
    tip: "Focus on your reasoning process, communication, and measurable outcome rather than blaming teammates.",
  },
  {
    question: "Where do you see yourself in 3–5 years?",
    framework: "Skill Depth + Ownership",
    tip: "Emphasize growing into a reliable, high-ownership engineer who understands both systems and product impact.",
  },
];

export const LEARNING_ROADMAPS: RoadmapDefinition[] = [
  {
    slug: "dsa",
    title: "Data Structures & Algorithms",
    subtitle: "The exact 9-phase sequence from the THEOREM Master Sheet — 502 curated problems.",
    duration: "24 weeks",
    level: "Beginner → FAANG",
    stages: [
      {
        id: "dsa-s1",
        title: "Phase 1–2: Fundamentals & Binary Search",
        description: "Build fluency with arrays, matrices, math, strings, and monotonic search spaces.",
        topics: ["Arrays", "2D Arrays", "Basic Maths", "Strings", "Binary Search"],
        projectSuggestion: "Build a visual binary-search step debugger in TypeScript.",
      },
      {
        id: "dsa-s2",
        title: "Phase 3–5: Algorithmic Thinking, OOP & Linear DS",
        description: "Master recursion, sorting, object design, linked lists, stacks, and queues.",
        topics: ["Recursion", "Sorting", "OOPS", "Linkedlist", "Stacks", "Queues"],
        prerequisites: ["Phase 1–2"],
        projectSuggestion: "Implement an LRU Cache and Expression Evaluator from scratch.",
      },
      {
        id: "dsa-s3",
        title: "Phase 6–7: Trees, Tries & Core Techniques",
        description: "Traverse hierarchies, hash efficiently, manage heaps, and master sliding windows.",
        topics: ["Binary Trees", "Binary Search Trees", "Tries", "Hashmaps", "Heaps", "Prefix Sum", "Sliding Window"],
        prerequisites: ["Phase 3–5"],
        projectSuggestion: "Build a CLI autocomplete engine backed by a Trie.",
      },
      {
        id: "dsa-s4",
        title: "Phase 8–9: Graphs, Backtracking & Dynamic Programming",
        description: "Tackle shortest paths, MSTs, state spaces, memoization, and tabulation.",
        topics: ["Greedy", "Graphs", "Backtracking", "Dynamic Programming"],
        prerequisites: ["Phase 6–7"],
        projectSuggestion: "Create a grid pathfinding visualizer comparing BFS, Dijkstra, and A*.",
      },
    ],
  },
  {
    slug: "full-stack",
    title: "Full Stack Development",
    subtitle: "From semantic web foundations to production Next.js, APIs, PostgreSQL, and deployment.",
    duration: "20 weeks",
    level: "Beginner → Production",
    stages: [
      {
        id: "fs-s1",
        title: "Web Foundations & TypeScript",
        description: "HTML5, modern CSS/Tailwind, responsive layout systems, and strict TypeScript.",
        topics: ["Semantic HTML", "Flexbox & Grid", "Tailwind CSS", "Async JS", "TypeScript"],
        projectSuggestion: "Build an accessible personal portfolio with keyboard navigation.",
      },
      {
        id: "fs-s2",
        title: "React & Next.js App Router",
        description: "Component architecture, Server Components, forms, state, and motion.",
        topics: ["Hooks", "App Router", "Server Actions", "Zod Validation", "Caching"],
        prerequisites: ["Web Foundations"],
        projectSuggestion: "Build a multi-page markdown knowledge base with instant search.",
      },
      {
        id: "fs-s3",
        title: "Databases, Auth & Cloud Deployment",
        description: "PostgreSQL schema design, Row Level Security, auth flows, and CI/CD.",
        topics: ["PostgreSQL", "Supabase Auth", "RLS", "REST & Webhooks", "Vercel"],
        prerequisites: ["React & Next.js"],
        projectSuggestion: "Ship a full-stack SaaS tracker with role-based access control.",
      },
    ],
  },
  {
    slug: "backend-development",
    title: "Backend Development",
    subtitle: "APIs, databases, caching, queues, observability, and distributed systems fundamentals.",
    duration: "18 weeks",
    level: "Intermediate",
    stages: [
      {
        id: "be-s1",
        title: "HTTP, APIs & Runtime Mastery",
        description: "REST design, authentication, rate limiting, and structured error handling.",
        topics: ["HTTP/2", "RESTful Design", "JWT & Sessions", "OpenAPI", "Validation"],
        projectSuggestion: "Design a versioned task API with rate limiting and request logs.",
      },
      {
        id: "be-s2",
        title: "Data Modeling & Reliability",
        description: "Transactions, indexing, Redis caching, background workers, and queues.",
        topics: ["PostgreSQL Tuning", "Redis", "Message Queues", "Idempotency", "Testing"],
        prerequisites: ["HTTP, APIs & Runtime"],
        projectSuggestion: "Build an asynchronous webhook delivery service with retries.",
      },
    ],
  },
  {
    slug: "ai-ml",
    title: "AI & Machine Learning",
    subtitle: "Math intuition, classical ML, deep learning, transformers, and applied LLM engineering.",
    duration: "24 weeks",
    level: "Intermediate → Advanced",
    stages: [
      {
        id: "ai-s1",
        title: "Python, Linear Algebra & Probability",
        description: "Vector operations, gradients, distributions, NumPy, and pandas.",
        topics: ["Linear Algebra", "Calculus", "Probability", "NumPy", "pandas"],
        projectSuggestion: "Exploratory analysis notebook on a real public dataset.",
      },
      {
        id: "ai-s2",
        title: "Classical ML & Deep Learning",
        description: "Regression, trees, ensembles, PyTorch, CNNs, and transformers.",
        topics: ["scikit-learn", "Evaluation Metrics", "PyTorch", "Transformers", "RAG"],
        prerequisites: ["Python & Math"],
        projectSuggestion: "Train a classifier and build a grounded document Q&A pipeline.",
      },
    ],
  },
  {
    slug: "data-science",
    title: "Data Science",
    subtitle: "Analytics, experimentation, statistical inference, SQL mastery, and data storytelling.",
    duration: "16 weeks",
    level: "Beginner → Intermediate",
    stages: [
      {
        id: "ds-s1",
        title: "SQL, Statistics & Visualization",
        description: "Analytical SQL, hypothesis testing, confidence intervals, and charting.",
        topics: ["Window Functions", "A/B Testing", "Descriptive Stats", "Dashboards"],
        projectSuggestion: "Create a cohort retention report using real event data.",
      },
    ],
  },
  {
    slug: "cybersecurity",
    title: "Cybersecurity",
    subtitle: "Networking security, OWASP Top 10, secure coding, authentication, and threat modeling.",
    duration: "16 weeks",
    level: "Beginner → Intermediate",
    stages: [
      {
        id: "sec-s1",
        title: "AppSec & Web Vulnerabilities",
        description: "XSS, CSRF, SQL injection, SSRF, broken access control, and hardening.",
        topics: ["OWASP Top 10", "TLS & PKI", "Auth Hardening", "Threat Modeling"],
        projectSuggestion: "Audit an open-source demo app and author remediation patches.",
      },
    ],
  },
  {
    slug: "cloud-computing",
    title: "Cloud Computing",
    subtitle: "Containers, networking, IAM, infrastructure-as-code, CI/CD, and cloud observability.",
    duration: "16 weeks",
    level: "Intermediate",
    stages: [
      {
        id: "cc-s1",
        title: "Containers, IAM & Infrastructure",
        description: "Docker, Kubernetes basics, Terraform, GitHub Actions, and monitoring.",
        topics: ["Docker", "VPC & DNS", "IAM Least Privilege", "CI/CD", "Terraform"],
        projectSuggestion: "Containerize and deploy a multi-service app with health checks.",
      },
    ],
  },
];
