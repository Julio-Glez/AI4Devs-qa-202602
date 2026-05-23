# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**LTI (Talent Tracking System)** — a full-stack ATS (Applicant Tracking System) with a React frontend and an Express/TypeScript backend using Prisma ORM with PostgreSQL.

- Backend: `http://localhost:3010`
- Frontend: `http://localhost:3000`

## Development Commands

### Database (must be running before backend)
```sh
# Start PostgreSQL via Docker
docker-compose up -d

# Stop Docker
docker-compose down
```

### Backend (`cd backend`)
```sh
npm run dev          # Development server with hot reload (ts-node-dev)
npm run build        # Compile TypeScript → dist/
npm start            # Run compiled dist/index.js
npm test             # Run Jest tests
npx jest path/to/test.ts   # Run a single test file
```

### Frontend (`cd frontend`)
```sh
npm start            # Start React dev server (port 3000)
npm run build        # Production build
npm test             # Run Jest tests
```

### Database Setup (first time)
```sh
cd backend
npx prisma generate
npx prisma migrate dev
ts-node prisma/seed.ts
```

### Linting (`cd backend`)
```sh
npx eslint src/       # Run ESLint
```

## Architecture

The project follows **Domain-Driven Design (DDD)** layered architecture in the backend:

```
backend/src/
├── domain/models/       ← Entities: Candidate, Position, Application, etc.
│                          Each model owns its Prisma DB operations (save/findOne)
├── application/
│   ├── services/        ← Use cases: candidateService, positionService
│   └── validator.ts     ← Input validation for candidate data
├── presentation/
│   └── controllers/     ← HTTP request/response handling
├── routes/              ← Express router definitions
└── index.ts             ← Express app setup, middleware, PrismaClient init
```

### Key Architectural Decisions

**Domain models contain DB logic**: Unlike a pure repository pattern, the domain model classes (e.g., `Candidate`) contain Prisma operations directly in their `save()` and static `findOne()` methods. The Good Practices guide ([ManifestoBuenasPracticas.md](backend/ManifestoBuenasPracticas.md)) acknowledges this as a known deviation from SRP/DDD and suggests eventually adding a repository layer.

**Prisma attached to request**: In `index.ts`, a middleware attaches the PrismaClient instance to `req.prisma`. However, services currently instantiate their own `new PrismaClient()` directly rather than using this middleware attachment.

**Request flow**: `routes/` → `presentation/controllers/` → `application/services/` → `domain/models/` → Prisma → PostgreSQL

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/candidates` | Add new candidate with education, experience, CV |
| GET | `/candidates/:id` | Get candidate by ID |
| PUT | `/candidates/:id` | Update candidate interview stage |
| POST | `/upload` | Upload CV file |
| GET | `/positions` | Get all positions |
| GET | `/positions/:id/candidates` | Get candidates for a position |
| GET | `/positions/:id/interviewflow` | Get interview flow for a position |

Full API spec: [backend/api-spec.yaml](backend/api-spec.yaml)

### Frontend Routes

| Path | Component |
|------|-----------|
| `/` | RecruiterDashboard |
| `/add-candidate` | AddCandidateForm |
| `/positions` | Positions |
| `/positions/:id` | PositionDetails (kanban board for candidate stages) |

### Data Model

The core entities and their relationships (see [backend/ModeloDatos.md](backend/ModeloDatos.md)):
- **Candidate** → has Education, WorkExperience, Resume, Application(s)
- **Position** → belongs to Company, has InterviewFlow, has Application(s)
- **Application** → links Candidate ↔ Position, tracks `currentInterviewStep`
- **InterviewFlow** → has ordered InterviewSteps (each linked to an InterviewType)
- **Interview** → links Application + InterviewStep + Employee (interviewer)

### Testing

Backend tests use Jest with `ts-jest`. Tests mock `@prisma/client` using `jest.mock()`. Test files are co-located with the source they test (e.g., `candidateService.test.ts` next to `candidateService.ts`).

Controller tests are in `presentation/controllers/*.test.ts`.

### Environment

Backend requires `backend/.env` with:
```
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
```

The Prisma schema (`backend/prisma/schema.prisma`) also contains a hardcoded `url` fallback — update it if `.env` resolution fails.
