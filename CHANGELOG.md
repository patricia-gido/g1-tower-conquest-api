# Changelog
All notable changes, newest first.

## [1.0.0] (Weeks 15 to 16): SE1 Portfolio and Release
- Generated `docs/data-dictionary.md` with `npm run docs:dictionary` and `docs/api-reference.md` with `npm run docs:api` (15 operations).
- Filled every `[Your ...]`, `CHANGE_ME`, and `TODO` placeholder in `docs/` and `CHANGELOG.md`.
- Exported the six diagrams as PNG: use-case, class, sequence, activity, ERD, and architecture.
- Linked the SE1 portfolio from the README.
- Added `docs:dictionary` and `docs:api` scripts to `package.json`.
- Tagged and published GitHub Release `v1.0.0 - SE1 final`.

## [0.5.0] (Week 14): API Documentation and Deployment
- Documented the API in `docs/openapi.yaml` and served Swagger UI at `/api-docs`.
- Added Live API link and deployment steps to the README.
- Deployed the API to Render with PostgreSQL and environment variables.
- Fixed deployment issues: missing `.env` keys, `DATABASE_URL` handling, and `sequelize-cli` in dependencies.

## [0.4.0] (Week 13): Database and Persistence
- Set up Sequelize models, migrations, and seeders for users, games, questions, and choices.
- Added `DATABASE_URL` support and `db:migrate`, `db:seed`, `db:reset` scripts.
- Verified data persistence with `db:check` and database checks.

## [0.3.0] (Week 12): Game Logic and Multiplayer
- Implemented Tower Conquest game flow: create game, join with PIN, start game, answer questions, and conquer towers.
- Added JWT authentication, role-based access for admin and players, and validation with express-validator.
- Added Jest + Supertest tests for auth and game endpoints.

## [0.2.0] (Weeks 10 to 11): Foundation
- Set up Express server with Helmet, CORS, Morgan, and JSON parsing.
- Created project structure: `src/server.js`, `src/routes`, `src/models`, `src/config`, and `scripts/`.
- Added base endpoints: health check, auth register/login, and game-info.
- Added CI check script, Jest setup, and initial README and CHANGELOG.