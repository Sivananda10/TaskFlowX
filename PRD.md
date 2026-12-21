# TaskFlowX --- Product Requirements Document (PRD)

**Product:** TaskFlowX\
**Product type:** Distributed task scheduling and execution platform\
**Document version:** 1.0\
**Status:** Build specification\
**Primary audience:** GitHub Copilot / AI coding assistant, project
developers, reviewers\
**Technology stack:** Python, FastAPI, Celery, Redis, PostgreSQL,
Docker, React, TypeScript, and a modern CSS/UI library

------------------------------------------------------------------------

## 1. Product vision

TaskFlowX is a polished, portfolio-ready distributed task processing
platform. It lets authenticated users submit, schedule, monitor, retry,
and inspect background jobs through a modern web dashboard.

The platform demonstrates real backend engineering concepts:
asynchronous job execution, distributed workers, message brokering,
persistent task records, retry handling, failure visibility, and
containerized services.

The application must look like a professional developer tool or cloud
operations dashboard. The UI should use a dark, modern visual style with
clear status indicators, compact data tables, cards, charts, and a
responsive layout.

**Important:** This is a real working application, not a static UI
prototype. Every visible control must perform its stated action or
clearly show why it is unavailable. Do not use fake metrics, fake task
activity, or buttons that do nothing.

## 2. Goals

1.  Provide a public landing page that explains TaskFlowX and its
    architecture.
2.  Provide secure user registration, login, logout, and protected
    application pages.
3.  Let users create and submit background jobs through a FastAPI
    backend.
4.  Execute jobs asynchronously using Celery workers and Redis as the
    broker.
5.  Persist task definitions, ownership, status, attempts, timestamps,
    and execution results in PostgreSQL.
6.  Support scheduled execution, retrying failed jobs, and cancellation
    where technically safe.
7.  Show live or near-real-time task status updates in the dashboard.
8.  Provide a read-only **Live Demo** experience for recruiters and
    hiring teams, with sample data clearly labelled as demo data.
9.  Make the complete application easy to run locally using Docker
    Compose.
10. Include tests, API documentation, setup instructions, and a clear
    architecture explanation.

## 3. Non-goals for the first release

-   Kubernetes orchestration.
-   Multi-region deployment.
-   Guaranteed exactly-once execution. Explain and design for
    at-least-once delivery and idempotent task handlers instead.
-   Arbitrary user-uploaded executable code or shell commands.
-   A production billing or subscription system.
-   A complex workflow visual editor.
-   Public access to private users' tasks or execution logs.

## 4. Target users and roles

### 4.1 Visitor

-   Can view the landing page, features, architecture, technology stack,
    and project documentation.
-   Can open the Live Demo without creating an account.
-   Cannot create, modify, or delete real jobs.

### 4.2 Registered user

-   Can create and manage their own tasks.
-   Can view task status, execution history, and results.
-   Can retry eligible failed tasks and cancel eligible
    pending/scheduled tasks.
-   Cannot access another user's tasks or logs.

### 4.3 Demo user

-   Uses a dedicated demo workspace or seeded read-only dataset.
-   Can explore dashboard screens and task details.
-   Cannot change demo data or submit jobs that consume uncontrolled
    resources.
-   Demo data must be visibly marked **Demo data**.

### 4.4 Administrator (optional for MVP)

-   Can view basic service health and aggregate operational information.
-   Must not be able to view user passwords or raw authentication
    secrets.
-   Admin access must be enforced on the backend, not only hidden in the
    UI.

## 5. Information architecture and routes

Implement the following routes. Use a consistent app shell for
authenticated pages.

### Public routes

-   `/` --- Landing page.
-   `/login` --- Sign-in page.
-   `/register` --- Account creation page.
-   `/live-demo` --- Read-only recruiter demo.
-   `/docs` --- Project overview, architecture, and usage guide.
-   `/health` --- Public, minimal application health page or status
    response. Do not expose secrets or infrastructure internals.

### Authenticated routes

-   `/dashboard` --- Overview and task metrics.
-   `/tasks` --- Task list with filtering and pagination.
-   `/tasks/new` --- Create a task.
-   `/tasks/:taskId` --- Task detail, execution history, and logs.
-   `/settings` --- Profile and account settings.

Unknown routes should show a useful 404 page. Protected routes should
redirect unauthenticated users to `/login`, preserving the intended
destination when appropriate.

## 6. Visual and UX requirements

### 6.1 Overall visual direction

Create a professional SaaS operations dashboard inspired by modern cloud
monitoring and developer tools.

-   Dark navy/charcoal base with restrained accent colors.
-   High-contrast text and accessible status colours.
-   Subtle borders, modest shadows, consistent spacing, and rounded
    cards.
-   Use a readable modern sans-serif font.
-   Avoid excessive gradients, oversized decorative elements, and
    clutter.
-   Responsive layout for desktop, tablet, and mobile.
-   Use loading skeletons, empty states, error states, confirmation
    dialogs, and toast notifications.

### 6.2 Landing page

The landing page must contain:

1.  **Navigation bar**
    -   TaskFlowX logo/wordmark.
    -   Links: Features, How It Works, Architecture, Tech Stack, Live
        Demo.
    -   Sign In and Get Started actions.
    -   Mobile navigation menu that works.
2.  **Hero section**
    -   Headline: "Schedule, execute, and monitor background jobs with
        confidence."
    -   Short explanation of distributed task processing.
    -   Primary CTA: "Explore Live Demo".
    -   Secondary CTA: "Create Account" or "Get Started".
    -   A dashboard preview image or a real UI preview built from the
        application components. Do not use a broken placeholder image.
3.  **Key capability section**
    -   Distributed workers.
    -   Asynchronous task queues.
    -   Automatic retries.
    -   Execution monitoring.
    -   Persistent task history.
    -   Containerized deployment.
4.  **How it works**
    -   User submits a task.
    -   FastAPI validates and stores the task.
    -   Celery dispatches work through Redis.
    -   A worker executes the task.
    -   PostgreSQL stores status and execution details.
    -   Dashboard reflects the updated state.
5.  **Architecture section**
    -   Show a clear diagram with Web UI → FastAPI → PostgreSQL and
        Redis → Celery Workers.
    -   Explain each component in plain language.
    -   Do not imply Redis is the permanent source of task history;
        PostgreSQL is the durable application record.
6.  **Technology stack section**
    -   Python, FastAPI, Celery, Redis, PostgreSQL, Docker, React,
        TypeScript.
    -   Use accurate descriptions, not unsupported performance claims.
7.  **Live Demo CTA**
    -   Explain that visitors can explore a read-only seeded workspace.
    -   Button opens `/live-demo`.
8.  **Footer**
    -   Project name, GitHub repository link (configurable),
        documentation, and a short educational-project disclaimer.
    -   Do not invent a GitHub URL or contact address.

### 6.3 Authenticated dashboard

Use a left sidebar on desktop and a collapsible menu on smaller screens.

Sidebar: - Overview - Tasks - Create Task - Settings - Logout

Dashboard content: - Page title and short greeting. - Summary cards:
Total Tasks, Queued, Running, Completed, Failed. - Recent task activity
table. - Worker/service status panel showing data from real health
checks where available. - Task status distribution chart using real API
data. - "Create Task" CTA. - Refresh action and last-updated timestamp.

Do not show fabricated worker counts or pretend a service is healthy if
its status cannot be verified. Show **Unknown** or **Unavailable** when
the backend cannot confirm status.

### 6.4 Task list

Display: - Task name. - Task type. - Status. - Priority (if
implemented). - Created time. - Scheduled time. - Last updated. -
Attempt count. - Actions menu.

Include: - Search by task name or ID. - Filters by status and task
type. - Sort by created time or updated time. - Pagination. -
Clear-filters action. - Empty state with a Create Task CTA.

### 6.5 Create task page

Provide a form with: - Task name (required, length-limited). - Task type
(select from supported safe task types). - Input parameters (validated
fields or JSON editor with schema validation). - Execution option: Run
now or Schedule for later. - Scheduled date/time when scheduling is
selected. - Optional maximum retry count within a safe configured
limit. - Submit and Cancel actions.

For the MVP, implement a controlled set of safe built-in task types, for
example: - `send_demo_notification`: simulate sending a notification and
return a result; do not send real email/SMS. - `generate_report`:
generate a small report from safe sample data. - `process_records`:
process a bounded number of sample records. - `wait_and_complete`: wait
for a configurable short duration within strict limits, then return a
result.

Never accept arbitrary Python, shell commands, SQL, or executable code
from users. Validate all inputs server-side. Show a clear success
message and navigate to the task detail page after submission.

### 6.6 Task detail page

Show: - Task ID and name. - Current status and status timeline. - Task
type and sanitized input parameters. - Created, scheduled, started, and
completed timestamps. - Attempt count and maximum attempts. - Result or
sanitized error message. - Execution history. - Logs/events, with
sensitive values redacted. - Actions appropriate to the current state:
Retry, Cancel, Refresh.

Retry and Cancel must be protected by backend state checks and ownership
checks. Ask for confirmation before destructive or potentially confusing
actions.

### 6.7 Live Demo

The Live Demo must be reachable from the public landing page without
authentication.

Requirements: - Use a dedicated demo dataset or demo tenant. - Display a
persistent banner: **Read-only recruiter demo --- sample data**. - Show
realistic but clearly identified sample tasks across queued, running,
completed, and failed states. - Allow safe exploration of task list,
filters, task detail, status timeline, and architecture. - Disable
mutations with an explanation, not a dead button. - Never expose real
user records, private logs, secrets, or production task data. - If demo
data is unavailable, show a useful error and retry action. - Do not
claim the demo is live or real-time unless it is connected to actual
running services. State whether the displayed sample data is static or
refreshed.

## 7. Functional requirements

### FR-01: Registration

-   Register with name, email, and password.
-   Validate email format and password strength.
-   Enforce unique email addresses.
-   Hash passwords using a suitable password-hashing algorithm such as
    Argon2id or bcrypt.
-   Never store plaintext passwords.
-   Return useful validation errors without exposing internal details.

### FR-02: Authentication

-   Login with email and password.
-   Logout and invalidate/clear the client session appropriately.
-   Protect all user-specific APIs.
-   Use secure token/session handling. Prefer secure, HttpOnly, SameSite
    cookies where the deployment architecture supports them. If bearer
    tokens are used, document secure storage and expiry; do not store
    long-lived secrets in localStorage.
-   Configure CORS with explicit allowed frontend origins from
    environment variables.
-   Rate-limit authentication endpoints.
-   Do not log passwords, tokens, or secret keys.

### FR-03: Task submission

-   Validate task type and payload.
-   Verify user identity.
-   Create a durable task record in PostgreSQL before dispatching it.
-   Dispatch a Celery job using a stable task identifier.
-   Handle broker/dispatch errors and mark the task as dispatch-failed
    or otherwise recoverable.
-   Return the application task ID, not only a Celery internal ID.

### FR-04: Task execution

-   Execute supported task types in Celery workers.
-   Update task status and timestamps.
-   Persist results or sanitized error information.
-   Ensure workers can safely update task records.
-   Use idempotency safeguards where appropriate because distributed
    queues may deliver a task more than once.

### FR-05: Status lifecycle

Use a documented state machine, for example:

`scheduled → queued → running → completed`

Failure path:

`queued/running → retrying → queued → running`

Terminal failure:

`running → failed`

Cancellation:

`scheduled/queued → cancelled`

Rules: - Only valid transitions are allowed. - A completed, failed, or
cancelled task cannot be silently changed to running. - A retry creates
a new attempt record or clearly increments the attempt history. - Store
timestamps for each meaningful transition. - Define how stale running
tasks are detected and recovered.

### FR-06: Retry handling

-   Configure maximum attempts per task within server-defined limits.
-   Use Celery retry/backoff settings.
-   Store attempt number, start/end time, outcome, and safe error
    summary.
-   Use exponential backoff with a maximum delay.
-   Avoid retrying non-retryable validation errors.
-   Make retry behaviour visible in the UI.

### FR-07: Scheduling

-   Support run-now and future scheduled tasks.
-   Validate that scheduled times are in the future.
-   Store timestamps consistently in UTC and display them in the user's
    local timezone.
-   Use Celery ETA/countdown or a suitable scheduler for the MVP,
    documenting operational limitations.
-   If using Celery Beat, configure it explicitly and ensure scheduled
    jobs are not duplicated by multiple schedulers.

### FR-08: Cancellation

-   Allow cancellation of scheduled or queued tasks where possible.
-   Explain that a running task may not be safely stoppable unless the
    task type supports cooperative cancellation.
-   Do not show a successful cancellation response if the worker has
    already completed the job.
-   Record cancellation requests and final state.

### FR-09: Task history and logs

-   Store task and attempt history in PostgreSQL.
-   Paginate task lists and log/event history.
-   Redact secrets and sensitive payload values.
-   Apply size limits to stored output and logs.
-   Ensure each user can access only their own records.

### FR-10: Live updates

-   Provide polling initially (for example, every 3--5 seconds on
    visible task screens) or Server-Sent Events if implemented reliably.
-   Stop or reduce polling when the page is hidden.
-   Show a last-updated timestamp.
-   Handle network failures and reconnect gracefully.
-   Do not create unbounded polling or websocket connections.

### FR-11: Health and service status

-   Provide an API health endpoint for application readiness.
-   Check PostgreSQL and Redis connectivity safely.
-   If worker status is shown, derive it from a real Celery
    inspection/heartbeat mechanism with timeouts.
-   Distinguish application health from worker availability.
-   Do not expose credentials, connection strings, stack traces, or
    infrastructure details publicly.

## 8. Backend architecture

### 8.1 Main components

-   **React frontend:** Landing page, authentication, dashboard, task
    management, and live demo.
-   **FastAPI:** REST API, validation, authentication, authorization,
    task submission, and read endpoints.
-   **PostgreSQL:** Durable storage for users, tasks, attempts, and task
    events.
-   **Redis:** Celery message broker; optional cache only where
    justified.
-   **Celery workers:** Execute approved background task types.
-   **Celery Beat (optional):** Scheduler for recurring tasks if
    recurring schedules are implemented.
-   **Docker Compose:** Local orchestration for frontend, API, worker,
    Redis, and PostgreSQL.

### 8.2 Task submission flow

1.  User submits a task in the frontend.
2.  FastAPI authenticates the user and validates the request.
3.  FastAPI inserts the task record into PostgreSQL with a queued or
    scheduled state.
4.  FastAPI dispatches a Celery message containing the application task
    ID.
5.  Redis brokers the message.
6.  A Celery worker receives and executes the task.
7.  Worker updates task and attempt records in PostgreSQL.
8.  Frontend retrieves updated state through polling or SSE.

**Reliability note:** A database write and broker publish are not one
atomic transaction. For a stronger implementation, use a transactional
outbox table and a dispatcher process. If the MVP does not implement an
outbox, document the failure window and provide a recovery mechanism for
tasks stored but not dispatched.

### 8.3 Suggested database entities

**users** - `id` UUID primary key - `name` - `email` unique -
`password_hash` - `created_at` - `updated_at`

**tasks** - `id` UUID primary key - `user_id` foreign key - `name` -
`task_type` - `payload` JSONB - `status` - `priority` (optional) -
`scheduled_at` nullable - `created_at` - `updated_at` - `started_at`
nullable - `completed_at` nullable - `max_attempts` - `attempt_count` -
`result` JSONB nullable - `error_summary` nullable - `celery_task_id`
nullable - `idempotency_key` nullable

**task_attempts** - `id` UUID primary key - `task_id` foreign key -
`attempt_number` - `status` - `started_at` - `finished_at` -
`duration_ms` - `result` JSONB nullable - `error_summary` nullable

**task_events** - `id` UUID primary key - `task_id` foreign key -
`event_type` - `message` - `metadata` JSONB - `created_at`

Use migrations (Alembic). Add indexes for common access patterns,
especially `tasks(user_id, created_at)`, `tasks(status, created_at)`,
and foreign keys. Validate index choices with query patterns rather than
adding indexes indiscriminately.

## 9. API requirements

Use versioned routes under `/api/v1`. Publish OpenAPI documentation
through FastAPI.

Suggested endpoints:

### Authentication

-   `POST /api/v1/auth/register`
-   `POST /api/v1/auth/login`
-   `POST /api/v1/auth/logout`
-   `GET /api/v1/auth/me`

### Tasks

-   `POST /api/v1/tasks`
-   `GET /api/v1/tasks`
-   `GET /api/v1/tasks/{task_id}`
-   `POST /api/v1/tasks/{task_id}/retry`
-   `POST /api/v1/tasks/{task_id}/cancel`
-   `GET /api/v1/tasks/{task_id}/attempts`
-   `GET /api/v1/tasks/{task_id}/events`

### Dashboard and health

-   `GET /api/v1/dashboard/summary`
-   `GET /api/v1/health/live`
-   `GET /api/v1/health/ready`
-   `GET /api/v1/health/workers` (protected or suitably restricted)

### Demo

-   `GET /api/v1/demo/summary`
-   `GET /api/v1/demo/tasks`
-   `GET /api/v1/demo/tasks/{task_id}`

Demo endpoints must return only seeded demo data and must not accept
mutation requests.

For list endpoints, implement pagination, filtering, and stable
ordering. Use consistent response schemas and HTTP status codes. Return
structured errors with a safe message and a trace/request ID where
practical.

## 10. Frontend implementation requirements

Recommended frontend stack: - React with TypeScript. - Vite. - React
Router. - TanStack Query or an equivalent data-fetching/cache library. -
React Hook Form plus Zod (or equivalent) for form validation. - Recharts
or another maintained chart library for dashboard visualizations. -
Tailwind CSS or another consistent component styling system.

Requirements: - Build reusable components for buttons, inputs, cards,
badges, tables, dialogs, alerts, and loading states. - Use typed API
clients and centralize API base URL configuration. - Handle 401, 403,
404, 422, 429, and 5xx responses meaningfully. - Prevent double
submission while a request is pending. - Show inline validation and
accessible labels. - Ensure keyboard navigation and visible focus
states. - Use real API data for authenticated screens. - Keep demo mode
separate from authenticated user mode.

## 11. Security and privacy

-   Hash passwords with Argon2id or bcrypt.
-   Use environment variables for secrets and connection strings.
-   Provide `.env.example` containing placeholders only.
-   Never commit `.env`, private keys, real credentials, or production
    database URLs.
-   Validate and limit all request payloads.
-   Enforce user ownership on every task read or mutation.
-   Apply rate limits to login, registration, and task creation.
-   Configure trusted CORS origins explicitly.
-   Protect against mass assignment and unsafe deserialization.
-   Never execute user-supplied code or shell commands.
-   Redact tokens, passwords, and sensitive fields from logs.
-   Use secure cookie settings in production.
-   Use non-root containers where practical.
-   Pin or constrain dependencies and document update procedures.

## 12. Non-functional requirements

### Reliability

-   API and worker failures must produce understandable states.
-   Retry only eligible failures.
-   Preserve task history after worker restarts.
-   Provide a documented recovery path for queued tasks not dispatched.

### Performance

-   Paginate all potentially large lists.
-   Avoid N+1 database queries.
-   Add indexes for measured/common query patterns.
-   Keep task execution out of synchronous API request handlers.
-   Set sensible request and task timeouts.

### Maintainability

-   Use modular code with clear separation between routes, schemas,
    models, services, and worker tasks.
-   Add type hints and meaningful docstrings.
-   Use configuration settings rather than hard-coded values.
-   Keep frontend components reusable.

### Accessibility and responsiveness

-   Meet practical WCAG AA contrast targets.
-   Support keyboard interaction.
-   Provide accessible form labels and error messages.
-   Work on common desktop and mobile viewport sizes.

### Observability

-   Use structured logs with request/task IDs.
-   Record task lifecycle events.
-   Avoid logging sensitive payloads.
-   Expose basic health checks.

## 13. Suggested repository structure

``` text
taskflowx/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── tasks/
│   │   │   └── demo/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── main.tsx
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── backend/
│   ├── app/
│   │   ├── api/v1/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── workers/
│   │   ├── tasks/
│   │   └── main.py
│   ├── migrations/
│   ├── tests/
│   ├── requirements.txt
│   └── Dockerfile
├── docs/
│   ├── architecture.md
│   └── screenshots/
├── scripts/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── README.md
└── PRD.md
```

The coding assistant may adjust this structure when there is a clear
technical reason, but it must document the change and keep the project
modular.

## 14. Docker and local development

Provide Docker Compose services for: - `frontend` - `api` - `worker` -
`redis` - `postgres`

Add health checks and service dependencies. Persist PostgreSQL data with
a named volume. Redis persistence may be enabled if needed, but
PostgreSQL remains the durable record for application task data.

Provide commands in README for: - Copying `.env.example` to `.env`. -
Starting all services. - Running database migrations. - Creating a demo
user or seeding demo data. - Running tests. - Viewing API docs. -
Stopping services and optionally resetting local volumes.

Do not place actual secrets in Compose files. Ensure the worker uses the
same database and broker configuration as the API.

## 15. Testing requirements

### Backend

-   Unit tests for task validation and state transitions.
-   Authentication and authorization tests.
-   Tests that verify users cannot access another user's tasks.
-   API tests for task creation, listing, detail, retry, and
    cancellation.
-   Worker tests for successful execution and failure/retry paths.
-   Tests for malformed payloads and unsupported task types.

### Frontend

-   Component tests for forms, task status badges, and error states.
-   Route protection tests.
-   Tests for demo read-only behaviour.
-   Tests for loading, empty, and API failure states.

### Integration

-   Verify API → PostgreSQL task persistence.
-   Verify API → Redis → Celery worker execution.
-   Verify worker updates are visible through the API.
-   Verify restart/recovery behaviour for documented failure scenarios.

Tests must be repeatable and must not depend on real third-party
services.

## 16. Demo data

Create safe, deterministic seed data for the Live Demo: - Several
completed tasks. - A few failed tasks with sanitized example errors. -
Queued and scheduled tasks. - At least one task with multiple
attempts. - Execution durations and timestamps that are clearly sample
data.

Do not seed personal information or real credentials. Make demo
reset/reseed instructions available to the developer. Demo users must be
read-only.

## 17. Deployment and live demo

Prepare the project for deployment using environment-based
configuration.

-   Frontend and API base URLs must be configurable.
-   Configure production CORS with exact deployed frontend origins.
-   Use managed PostgreSQL and Redis or appropriately secured hosted
    services for deployment.
-   Do not assume local Docker hostnames work in a cloud deployment.
-   Provide deployment instructions and required environment variables.
-   Use HTTPS in production.
-   Ensure the Live Demo remains read-only and has resource limits.
-   Include a graceful unavailable state if any service is down.

The README must contain a **Live Demo** link placeholder that the
developer can replace after deployment. Never invent a deployed URL.

## 18. Environment variables

Create `.env.example` with documented placeholders such as:

``` env
APP_ENV=development
APP_NAME=TaskFlowX
SECRET_KEY=replace-with-a-long-random-secret
DATABASE_URL=postgresql+psycopg://taskflowx:taskflowx@postgres:5432/taskflowx
REDIS_URL=redis://redis:6379/0
FRONTEND_ORIGIN=http://localhost:5173
ACCESS_TOKEN_EXPIRE_MINUTES=30
DEMO_MODE_ENABLED=true
LOG_LEVEL=INFO
```

Adjust names and database driver to match the actual implementation. Do
not commit a populated `.env` file.

## 19. Acceptance criteria

The MVP is complete only when all the following are true:

1.  A visitor can open the landing page and navigate to all public
    sections.
2.  The Live Demo can be opened without logging in and is clearly
    read-only.
3.  A visitor can register, log in, view their profile, and log out.
4.  Unauthenticated users cannot access protected pages or APIs.
5.  A user can submit a supported task and receive a persistent task ID.
6.  A Celery worker can receive and execute the task through Redis.
7.  Task state and attempt history are stored in PostgreSQL.
8.  The dashboard and task detail page show real task states from the
    API.
9.  Failed eligible tasks can be retried within configured limits.
10. Scheduled tasks execute according to the documented scheduling
    approach.
11. Users cannot view or modify another user's tasks.
12. All visible controls work or are explicitly disabled with an
    explanation.
13. The application starts using the documented Docker Compose workflow.
14. Backend and frontend tests pass.
15. No secrets are committed to the repository.
16. README includes architecture, setup, API docs, testing, screenshots,
    and deployment guidance.
17. No fabricated metrics or misleading claims appear in the UI or
    documentation.

## 20. Implementation phases

### Phase 1 --- Project foundation

-   Create repository structure.
-   Configure React/TypeScript frontend and FastAPI backend.
-   Configure PostgreSQL, Redis, Celery, and Docker Compose.
-   Add health endpoints and environment configuration.

### Phase 2 --- Authentication and database

-   Implement user model and migrations.
-   Implement registration, login, logout, and current-user endpoint.
-   Add authorization tests.

### Phase 3 --- Task engine

-   Implement task model, schemas, services, and state machine.
-   Implement safe built-in task types.
-   Integrate Celery and Redis.
-   Add retries, attempt history, and scheduling.
-   Add integration tests.

### Phase 4 --- User interface

-   Build landing page and responsive navigation.
-   Build login and registration.
-   Build dashboard, task list, create task, and task detail screens.
-   Connect every screen to real APIs.
-   Add loading, empty, error, and success states.

### Phase 5 --- Recruiter Live Demo

-   Seed demo records.
-   Implement read-only demo APIs and UI.
-   Add clear demo-data labels.
-   Verify no mutation path is available in demo mode.

### Phase 6 --- Quality and deployment

-   Complete tests and security checks.
-   Add architecture diagram and screenshots.
-   Write README and deployment guide.
-   Deploy frontend and backend, configure services and CORS.
-   Verify the public Live Demo end-to-end.

## 21. Instructions for the AI coding assistant

Build the complete TaskFlowX application according to this PRD.

1.  First inspect the existing repository and preserve any working code.
    Do not overwrite files blindly.
2.  If the repository is empty, create the proposed structure.
3.  Before implementation, provide a concise plan and identify any
    assumptions.
4.  Implement the backend, frontend, database models/migrations, Celery
    worker, Redis integration, Docker Compose, tests, and documentation.
5.  Build a cohesive, polished interface consistent with the visual
    requirements. The landing page and dashboard must feel like one
    product.
6.  Every button, link, menu, form, filter, and action must work. If a
    feature is not implemented, do not display a misleading active
    control; show it as unavailable with an explanation.
7.  Use real API calls for application data. Do not hard-code dashboard
    metrics as if they were live.
8.  Implement authentication and server-side authorization. Frontend
    route guards alone are not security.
9.  Implement the recruiter Live Demo as read-only and isolated from
    real user data.
10. Never execute arbitrary user-provided code or commands.
11. Add meaningful tests and run them. Fix errors rather than hiding or
    bypassing them.
12. Create `.env.example`, `.gitignore`, Dockerfiles, and Docker Compose
    configuration. Never create or commit real secrets.
13. Keep dependencies maintained and avoid unnecessary libraries.
14. Update README with exact setup, run, test, migration, demo-seeding,
    and deployment commands.
15. At the end, report:
    -   Features implemented.
    -   Files and major architecture decisions.
    -   Commands to run the application.
    -   Environment variables the developer must configure.
    -   Tests run and their results.
    -   Any incomplete feature or known limitation.

**Do not claim the application is complete, deployed, tested, secure, or
scalable unless the corresponding work has actually been implemented and
verified.**

------------------------------------------------------------------------

## 22. Final product definition

TaskFlowX should be a complete, demonstrable software engineering
project that shows how a web API can submit work to a distributed queue,
how workers execute jobs asynchronously, how task state is persisted and
observed, and how failures are handled.

The finished product must provide: - A polished public landing page. -
Working user authentication. - A real task scheduling and execution
workflow. - A real dashboard backed by the API and database. - A
read-only recruiter Live Demo. - Clear architecture and technical
documentation. - Automated tests and reproducible Docker-based setup.

The priority is correctness, clarity, and demonstrable engineering
depth---not simply the number of features.
