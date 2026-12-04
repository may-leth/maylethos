# MaylethOS XP

> A Windows XP–style desktop where every window is backed by a real Spring Boot API.

[![Backend CI](https://img.shields.io/github/actions/workflow/status/may-leth/maylethos/backend-ci.yml?branch=dev&label=CI&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/may-leth/maylethos/actions/workflows/backend-ci.yml?query=branch%3Adev)
[![API status](https://img.shields.io/website?url=https%3A%2F%2Fmaylethos-api.onrender.com%2Factuator%2Fhealth%2Fliveness&label=API&up_message=online&down_message=asleep&logo=render&logoColor=white&style=flat-square)](https://maylethos-api.onrender.com/api/me)
[![Last commit](https://img.shields.io/github/last-commit/may-leth/maylethos/dev?style=flat-square)](https://github.com/may-leth/maylethos/commits/dev)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-FE5196?style=flat-square&logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)

![Java](https://img.shields.io/badge/Java_21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot_4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![OpenAPI](https://img.shields.io/badge/OpenAPI_3.1-6BA539?style=for-the-badge&logo=openapiinitiative&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)

🇪🇸 [Leer en español](README.es.md)

## Table of contents

1. [Try it](#try-it)
2. [About the project](#about-the-project)
3. [Architecture](#architecture)
4. [Tech stack](#tech-stack)
5. [API](#api)
6. [Getting started](#getting-started)
7. [Configuration](#configuration)
8. [Testing strategy](#testing-strategy)
9. [Technical decisions](#technical-decisions)
10. [How I work](#how-i-work)
11. [Roadmap](#roadmap)
12. [Author](#author)

## Try it

The API is live:

| Endpoint | What you get |
|---|---|
| [`/api/me`](https://maylethos-api.onrender.com/api/me) | My profile |
| [`/api/projects`](https://maylethos-api.onrender.com/api/projects) | My portfolio projects |
| [`/api/projects/document-heartbeat`](https://maylethos-api.onrender.com/api/projects/document-heartbeat) | One project in detail |

> **It may be asleep.** The API runs on a free instance that sleeps after 15 minutes without traffic. The first request wakes it up and takes about a minute; the next ones are immediate.

Responses are in Spanish by default. Ask for English with the `Accept-Language` header:

```bash
curl -H "Accept-Language: en" https://maylethos-api.onrender.com/api/me
```

The whole API is described in the OpenAPI contract: [`api/openapi.yaml`](api/openapi.yaml).

## About the project

Most portfolios are a static page you forget in five minutes. MaylethOS XP is a retro desktop inspired by Windows XP and Messenger: projects open in windows, a media player plays my videos and a mail client sends me a message.

I chose Windows XP for two reasons. Other portfolios styled after Windows 98 inspired me, but above all, XP is where I fell in love with computers as a kid. This desktop is a tribute to that.

Behind the desktop there is a real backend, built the way I would build one at work: contract-first, modular, tested against real databases, deployed with continuous delivery and designed with privacy in mind.

This repository is a monorepo:

| Folder | Content |
|---|---|
| [`api/`](api) | OpenAPI contract, the single source of truth for the API |
| [`backend/`](backend) | Spring Boot API |
| `frontend/` | React desktop (in progress) |

## Architecture

The backend is a **modular monolith** built with Spring Modulith. Each module owns its data and exposes nothing internal; a test verifies those boundaries on every pull request.

```mermaid
flowchart LR
    Client["Client"]

    subgraph API["Spring Boot API"]
        Profile["profile"]
        Projects["projects"]
        Contact["contact"]
        Listener["email listener"]
        Shared["shared"]
    end

    Config[("configuration")]
    PG[("PostgreSQL")]
    Redis[("Redis")]
    SMTP["SMTP (Resend)"]

    Client -- "GET /api/me" --> Profile
    Client -- "GET /api/projects" --> Projects
    Client -- "POST /api/contact" --> Contact
    Profile --> Config
    Projects --> PG
    Contact -- "rate limit" --> Redis
    Contact -- "message + event" --> PG
    Contact -. "after commit" .-> Listener
    Listener --> SMTP
    Profile & Projects & Contact --> Shared
```

| Module | Responsibility |
|---|---|
| `profile` | Profile from validated configuration |
| `projects` | Projects, decisions and videos from PostgreSQL |
| `contact` | Contact form: anti-spam, rate limit, storage, email and retention |
| `shared` | Language resolution and bilingual text |

In production, every service runs in Frankfurt to keep personal data in the EU:

```mermaid
flowchart LR
    GitHub["GitHub (main)"] -- "after CI passes" --> Render["Render<br/>Docker image"]
    Render --> Neon[("Neon<br/>PostgreSQL")]
    Render --> Upstash[("Upstash<br/>Redis")]
    Render --> Resend["Resend<br/>email"]
```

## Tech stack

| Area | Technology |
|---|---|
| Language | Java 21 (records, switch expressions, text blocks) |
| Framework | Spring Boot 4 (Web MVC, Data JPA, Data Redis, Mail, Validation, Actuator) |
| Architecture | Spring Modulith (modules, event publication registry) |
| API | OpenAPI 3.1, contract-first with OpenAPI Generator |
| Data | PostgreSQL 17, Flyway, Hibernate 7, Redis |
| Testing | JUnit 5, Mockito, AssertJ, MockMvcTester, Testcontainers, JaCoCo |
| Containers | Docker (multi-stage, non-root, Class Data Sharing), Docker Compose, Mailpit |
| CI/CD | GitHub Actions, Render (deploys from `main` after CI passes) |
| Security | Dependabot, CodeQL, secret scanning with push protection |

## API

| Method | Endpoint | Description | Responses |
|---|---|---|---|
| `GET` | `/api/me` | Profile | `200` |
| `GET` | `/api/projects` | Projects, in my chosen order | `200` |
| `GET` | `/api/projects/{slug}` | Project details, decisions and videos | `200` · `404` |
| `POST` | `/api/contact` | Sends me a message | `202` · `400` · `429` with `Retry-After` |

Every error uses `application/problem+json` ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)):

```json
{
  "title": "Project not found",
  "status": 404,
  "detail": "Project 'unknown-project' not found"
}
```

## Getting started

**Requirements:** Java 21 and Docker.

```bash
cd backend
./mvnw spring-boot:run
```

Spring Boot starts PostgreSQL, Redis and [Mailpit](https://mailpit.axllent.org) with Docker Compose. The API runs on `http://localhost:8080`, and every email the contact form sends appears in Mailpit at `http://localhost:8025`. Nothing is really sent.

Run the tests (Docker must be running):

```bash
./mvnw clean verify
```

Build the production image, from the repository root:

```bash
docker build -f backend/Dockerfile -t maylethos-api .
```

## Configuration

Everything comes from environment variables, so no credentials live in the repository. Locally, the defaults work with Docker Compose.

| Variable | Description |
|---|---|
| `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` | PostgreSQL connection |
| `SPRING_DATA_REDIS_URL` | Redis URL (`rediss://` for TLS) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_STARTTLS` | SMTP server |
| `CONTACT_NOTIFICATION_RECIPIENT`, `CONTACT_NOTIFICATION_SENDER` | Who receives the contact emails, and from which address |
| `CORS_ALLOWED_ORIGINS` | Web origins allowed to call the API, comma-separated (`http://localhost:5173` by default) |
| `PORT` | HTTP port (8080 by default) |

The contact limits (3 messages per hour per client) and the retention period (30 days) are in [`application.yaml`](backend/src/main/resources/application.yaml).

## Testing strategy

* **Unit tests** (JUnit 5, Mockito) where there is decision logic: the honeypot, the rate limit and the email content.
* **Integration tests** (Testcontainers) against real PostgreSQL and Redis: what a mock cannot prove, such as the atomic Redis script, the database constraints, the JSON returned by each endpoint and the email sent after the transaction commits.
* **Architecture test:** Spring Modulith verifies that no module uses another module's internals.
* **Coverage gate:** JaCoCo fails the build below 90% of lines or 85% of branches, and every pull request gets a coverage report as a comment.

## Technical decisions

### Contract-first API
The OpenAPI contract generates the controller interfaces and the DTOs. The code cannot drift from the documentation: if the contract changes, the build tells me what to update.

### Content as data
Projects live in PostgreSQL, loaded by a repeatable Flyway migration. Changing a project is a reviewed commit with its own history, and the schema enforces the same rules as the contract (slug format, YouTube id, allowed values).

### Bilingual without errors
`Accept-Language` picks Spanish or English, including real browser headers such as `es-ES,es;q=0.9`. An unsupported or malformed header never fails: the API answers in Spanish.

### Privacy by design in the contact form
* A **honeypot** field discards bots silently.
* The **rate limit** uses an atomic Lua script in Redis, keyed by a hash of the IP, never the raw IP, and keys expire after one hour.
* The **event** published after saving a message carries only its id, so no personal data is copied elsewhere.
* Messages are **deleted after 30 days**.
* The email is **plain text** with `Reply-To` set to the sender, and the subject is stripped of line breaks to prevent header injection.

### Reliable asynchronous email
The message and its event are saved in one transaction, and the email is sent after commit. If sending fails, the event stays in Spring Modulith's publication registry and is retried on restart. SMTP calls have timeouts, so a blocked mail server shows up as an error instead of a hung thread.

### Fast startup on a tiny instance
Startup on the free instance went from about 170 s to 44 s, measured after each change: I removed modules that analysed the code on every start and enabled **Class Data Sharing**, with a training run while building the Docker image.

### Health checks that do not over-react
The platform checks `/actuator/health/liveness`, so a temporary Redis or database problem does not restart the whole API.

## How I work

* `dev` and `main` are protected: every change goes through a pull request with green CI.
* One pull request per topic, with small [Conventional Commits](https://www.conventionalcommits.org).
* Merging into `main` is a release: Render deploys it automatically once CI passes.
* Dependabot keeps dependencies, actions and images up to date; CodeQL scans every pull request.
* Security issues are reported privately, as explained in [SECURITY.md](SECURITY.md).

## Roadmap

- [x] Profile, projects and contact API
- [x] Deployment with continuous delivery
- [x] Startup optimisation
- [ ] MaylethOS XP desktop in React
- [ ] Project videos in Spanish and English, with subtitles and transcripts
- [ ] Interactive API documentation

## Author

**Mayleth Carrascal Molina** · Java Backend Developer

[![GitHub](https://img.shields.io/badge/GitHub-may--leth-181717?style=flat-square&logo=github)](https://github.com/may-leth)

---

© Mayleth Carrascal Molina. All rights reserved. The code is public so it can be reviewed, but it is not licensed for reuse.
