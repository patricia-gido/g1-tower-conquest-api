# API Reference - Tower Conquest

Live API: https://g1-tower-conquest-api.onrender.com/api/v1

## Auth
- POST /api/v1/auth/register - Register PLAYER, 201
- POST /api/v1/auth/login - Login, 200 with token
- GET /api/v1/auth/me - Current user, needs Bearer token

## Game
- GET /health - Health, database up
- GET /api/v1/game-info - Game info
- GET /api/v1/results - Finished games, needs X-Hub-Key header, supports ?since=

## Question Sets
- GET /api/v1/question-sets - List
- POST /api/v1/question-sets - Create, needs token
- GET /api/v1/question-sets/:id - Get one
- PUT /api/v1/question-sets/:id - Update
- DELETE /api/v1/question-sets/:id - Delete

## Users
- GET /api/v1/users - List, ADMIN only
- GET /api/v1/users/:id - Get one
- PUT /api/v1/users/:id - Update
- DELETE /api/v1/users/:id - Delete

See /openapi.json and /docs for full OpenAPI spec.