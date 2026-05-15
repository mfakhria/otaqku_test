# otaQku Quiz & Report

otaQku Quiz & Report is a full-stack quiz application with authentication, quiz attempt history, performance analysis, chart visualization, and server-side PDF report export.

## Product Thinking

### Who will use this product

- Students or candidates who need to take structured quizzes and review their performance.
- Teachers, mentors, or recruiters who want a simple way to evaluate quiz results.
- Internal training teams that need a lightweight assessment and reporting tool.

### What problems are you solving

- Users need more than a final score; they need per-question feedback and category-level insights.
- Quiz results should be persistent so users can retake quizzes and compare attempts over time.
- Reports should be downloadable and consistent, so PDF generation is handled on the server side.
- Private quiz attempts must be protected so users can only access their own results.

## Technical Documentation

### Architecture

This repository uses a simple monorepo structure:

- `apps/api` — NestJS backend API.
- `apps/web` — Next.js frontend application.
- `docker-compose.yml` — PostgreSQL, API, and web orchestration.

Core backend modules:

- `AuthModule` — register, login, JWT authentication, and current user endpoint.
- `QuizModule` — quiz listing, quiz detail, submission, attempt history, result detail, and PDF export.
- `PrismaModule` — shared Prisma database service.

Main API endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/quizzes`
- `GET /api/quizzes/:id`
- `POST /api/quizzes/:id/submit`
- `GET /api/attempts`
- `GET /api/attempts/:id`
- `GET /api/attempts/:id/pdf`

### Why this stack

- **NestJS**: modular backend architecture, strong TypeScript support, decorators, validation pipes, guards, and clean separation between controllers/services.
- **Next.js**: modern React framework with App Router, fast routing, production build optimization, and good developer experience.
- **PostgreSQL**: reliable relational database for users, quizzes, questions, attempts, and answers.
- **Prisma**: type-safe database access, readable schema, and fast development workflow.
- **Tailwind CSS**: quick UI iteration and consistent Neubrutalism styling.
- **PDFKit**: server-side PDF generation without depending on client rendering.
- **Docker Compose**: single-command startup for database, API, and frontend.

## How to Run Locally

### Single-command startup

```sh
docker compose up --build
```

Apps:

- Web: http://localhost:3000
- API: http://localhost:4000

Demo account:

- Email: `demo@otaqku.test`
- Password: `password123`

### Local development

```sh
npm install
npm run dev
```

Run database schema sync locally after PostgreSQL is running:

```sh
npm run prisma:generate -w @otaqku/api
npm run seed -w @otaqku/api
```

Useful commands:

```sh
npm run build
npm test
docker compose up -d --build
docker compose logs -f api
docker compose logs -f web
```

## Known Limitations, Shortcuts, and Tradeoffs

- Prisma uses `db push` during Docker startup for simplicity. For production, versioned migrations should be used instead.
- PDF generation uses PDFKit drawing primitives. This is reliable server-side, but less flexible than HTML-to-PDF rendering with a browser engine.
- Authentication uses JWT bearer tokens stored in `localStorage` for speed of implementation. A production app should consider secure HTTP-only cookies and refresh tokens.
- The seeded quizzes are static. An admin quiz-management UI is not included.
- Test coverage is minimal and focused on validating the basic service setup. More unit and integration tests should be added for scoring, authorization, and PDF export.
- The app is optimized for the technical test scope, not for multi-tenant production deployment.

## Copyright

© 2026 Muhammad Fakhri Alauddin. All rights reserved.

- Website: https://mfkhria.me/
- GitHub: https://github.com/mfakhria
