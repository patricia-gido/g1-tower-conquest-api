# Tower Conquest API

Backend API for **Tower Conquest**, a tournament game for the SorSU Bulan Campus library. CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Patricia Gido (patricia-gido), BSCS 3-2
- Group and game concept: G10 - Tower Conquest

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

Live API: https://g1-tower-conquest-api-1.onrender.com/api/v1

[Live API](https://img.shields.io/badge/Live%20API-Check%20Health-brightgreen)

📄 [API Documentation (Swagger)](https://g1-tower-conquest-api-1.onrender.com/api/v1/docs/)

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
npm run dev