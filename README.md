# cqrs-ddd

NestJS library app organised into API, Application, Domain, Infrastructure and Shared layers.

## Structure

```
src/
├── api/              controllers, filters
├── application/      use cases, feature-first (Request/Response/Service)
├── domain/           aggregates, entities
├── infrastructure/   persistence, external systems
└── shared/           common errors, helpers
```

Request flow: `Request -> API -> Application -> Domain + Infrastructure`

## Getting started

```bash
npm install
cp .env.example .env
docker compose up -d      # Postgres on port 5433
npm run start:dev
```

## API docs

Swagger UI is served at `http://localhost:3000/docs` (OpenAPI JSON at `/docs-json`).

## Scripts

```bash
npm run build
npm run lint
npm test
```
