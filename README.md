# QuizHub — Role-Based Quiz Application

> A production-grade full-stack quiz platform with role-based access (Teacher/Student), dynamic per-question timer, automated Playwright E2E testing, Jira autonomous bug tracking, and an in-memory database fallback.

---

## ✨ Features

### For Teachers
- **Quiz CRUD** — Create, edit, delete, and manage quizzes with a rich form UI
- **Per-Question Timer** — Set time per question (10–600s, default 30s); total time = questions × timePerQuestion
- **Draft / Publish Workflow** — Control quiz visibility; validation prevents publishing incomplete quizzes
- **Student Submissions** — View all submissions with scores, percentages, and per-question answer breakdown
- **Results Dashboard** — Stats cards (total, published, drafts) and full submission history

### For Students
- **Available Quizzes** — Browse published quizzes with estimated time and question count
- **Take Quiz** — Dynamic countdown timer with progress bar, color-coded warnings (orange ≤60s, red pulse ≤30s), auto-submit on expiry
- **Unanswered Questions Modal** — Review unanswered questions before submitting; jump to any question
- **Instant Results** — Score, percentage, and per-question ✅/❌ breakdown after submission
- **My Results** — History of all attempts with detailed answer review
- **One-Attempt Enforcement** — Each quiz can be attempted only once

### Technical Highlights
- **In-Memory Database Fallback** — Zero-dependency `MemoryStore` kicks in automatically if MongoDB is unavailable
- **Jira Autonomous Workflow** — Test failures auto-create Jira bugs with screenshots, duplicate prevention, and parent-linking
- **Security Hardened** — Helmet headers, rate limiting (200 req/15min), input validation on all endpoints
- **Dark Glassmorphism UI** — Polished dark theme with backdrop blur, gradient accents, and smooth animations

---

## 🏗 Architecture

```
root/
├── client/               # React 18 + Vite + TypeScript + Tailwind CSS
│   └── src/
│       ├── pages/        # LoginPage, CreateQuiz, TakeQuiz, Dashboard, etc.
│       ├── components/   # Sidebar
│       ├── hooks/        # useAuth (JWT context)
│       ├── types/        # TypeScript interfaces
│       └── utils/        # Axios API client with JWT interceptor
├── server/               # Node.js + Express + TypeScript + Mongoose
│   └── src/
│       ├── controllers/  # quizController, auth logic
│       ├── models/       # User, Quiz, Submission + dbProxy adapter
│       ├── routes/       # authRoutes, quizRoutes
│       ├── middleware/   # authMiddleware, teacherOnly guard
│       ├── utils/        # MemoryStore (in-memory DB), modelAdapter
│       └── types/        # Shared TypeScript interfaces
├── tests/                # Playwright E2E test suite (9 tests)
├── playwright/           # Playwright configuration
├── jira/                 # Jira integration service + autonomous workflow
│   ├── config.ts         # Jira environment loader
│   ├── types.ts          # BugPayload, JiraIssue interfaces
│   ├── service.ts        # Full Jira REST API client
│   ├── create-bug.ts     # CLI bug creation with duplicate detection
│   └── autonomous-workflow.ts # AI-driven CI orchestrator
├── scripts/              # PowerShell helper scripts
│   ├── start-dev.ps1     # Dev environment launcher
│   └── run-tests.ps1     # Test runner with Jira integration
├── reports/              # HTML test reports
└── screenshots/          # Failure screenshots (Playwright)
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- npm >= 9
- MongoDB (local or remote — optional; in-memory fallback works without it)

### Setup

```bash
# 1. Install all dependencies (root + client + server)
npm run setup

# 2. Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, and Jira credentials (optional)

# 3. Seed demo data (optional)
npm run seed
# Creates: teacher@quizhub.com / student@quizhub.com (password: password123)
# + 10 quizzes (20 questions each)

# 4. Start development servers
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:5000
- **Health:** http://localhost:5000/api/health

---

## 🧪 Testing

### Run E2E Tests

```bash
# Headless (CI mode)
npm test

# Headed browser (debugging)
npm run test:headed

# View HTML report
npm run test:report
```

### Test Coverage (9 Tests)

| Test | Scenario |
|------|----------|
| **US0** | Login inline error for wrong credentials (no page refresh) |
| **US1** | Teacher full workflow: register → create draft → publish → edit |
| **US2** | Student perfect score: register → take quiz → 100% |
| **US3** | Unanswered questions modal → jump to question → submit anyway |
| **US4** | My Results with detailed answer review |
| **US5** | One-attempt enforcement (Already Attempted screen) |
| **US6** | Sidebar collapse/expand |
| **US7** | Review Answers from quiz card |
| **US8** | Teacher views detailed student submission |

---

## 🔐 Jira Integration

### Setup

```env
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@example.com
JIRA_API_TOKEN=your-api-token
JIRA_PROJECT_KEY=PROJ
```

### Jira Service Module (`jira/`)

| File | Purpose |
|------|---------|
| `config.ts` | Loads and validates Jira environment variables |
| `types.ts` | TypeScript interfaces (BugPayload, JiraIssue, TestResult) |
| `service.ts` | REST API v3 client — create, transition, comment, attach, link |
| `create-bug.ts` | CLI: `npx ts-node jira/create-bug.ts "Scenario" "Error"` |
| `autonomous-workflow.ts` | Full CI orchestrator: test → fix → report |

### Service Capabilities

- `createIssue` / `getIssue` / `updateIssueFields`
- `transitionIssue` / `getAvailableTransitions`
- `findExistingBug` — Duplicate detection via JQL
- `addComment` / `addAttachment` / `linkIssues`

### Create a Bug Manually

```bash
npx ts-node jira/create-bug.ts "Scenario Name" "Error log text"
npx ts-node jira/create-bug.ts "Scenario" "Error" "Expected" "Actual" "screenshots/" PROJ-123
```

### Autonomous Workflow

```bash
# Full workflow (ticket → test → fix → report)
npx ts-node jira/autonomous-workflow.ts PROJ-123

# With parent epic/story
npx ts-node jira/autonomous-workflow.ts PROJ-123 PROJ-100

# Standalone (tests only, no Jira)
npx ts-node jira/autonomous-workflow.ts
```

**Workflow:**
1. Run Playwright E2E tests
2. All pass → Transition Jira ticket to **Done**
3. Fail → Self-fix attempt → re-run
4. Still fail → Create Jira bug (with screenshot, duplicate prevention, parent link)

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 5, TypeScript, Tailwind CSS 3, React Router 6, Axios |
| **Backend** | Node.js, Express 4, TypeScript, Mongoose 8 |
| **Database** | MongoDB Atlas + In-Memory `MemoryStore` fallback |
| **Auth** | JWT (jsonwebtoken + bcryptjs) |
| **Testing** | Playwright 1.45 (9 E2E tests) |
| **Security** | Helmet, express-rate-limit, input validation |
| **Automation** | Jira REST API v3 (autonomous CI workflow) |
| **Dev Tools** | ts-node-dev, concurrently, dotenv |

---

## 📁 Key Endpoints

### Auth (`/api/auth`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | — | Register (name, email, password, role) |
| POST | `/login` | — | Login, returns JWT |
| GET | `/me` | JWT | Get current user profile |

### Quizzes (`/api/quizzes`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/` | Teacher | Create quiz |
| GET | `/teacher` | Teacher | Get my quizzes |
| GET | `/published` | Any | Get all published quizzes |
| GET | `/:id` | Any | Get quiz by ID (draft hidden from non-owners) |
| PUT | `/:id` | Teacher | Update quiz (with validation) |
| DELETE | `/:id` | Teacher | Delete quiz |
| PATCH | `/:id/status` | Teacher | Toggle draft/published |
| POST | `/submit` | Student | Submit answers (one-attempt enforced) |
| GET | `/submissions/all` | Teacher | All submissions |
| GET | `/submissions/my` | Student | My submissions |
| GET | `/submissions/:id/details` | Any | Submission detail with answer breakdown |
| GET | `/:quizId/submissions` | Teacher | Submissions per quiz |

---

## 📄 License

MIT
