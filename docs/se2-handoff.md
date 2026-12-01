# SE2 handoff: building the Tower Conquest frontend

## Connection
| Item | Value |
| --- | --- |
| Base URL (production) | https://g1-tower-conquest-api.onrender.com/api/v1 |
| Base URL (local) | http://localhost:3001/api/v1 |
| Contract | Hub Contract v1.3; Swagger UI at `/docs/`, OpenAPI at `/openapi.json` |
| CORS | Add the frontend origin, for example http://localhost:3000, to CORS_ORIGINS on the server. Do not use star with logins. |
| Login | POST /api/v1/auth/login, save the token in memory or sessionStorage, send Authorization: Bearer TOKEN. On 401, clear the token and go back to login. |
| First request | The free server sleeps. The first request can take 30 to 60 seconds. Show a loading state. |

## Screens and the endpoints they use
| Screen | Endpoints |
| --- | --- |
| Login and Register | POST /api/v1/auth/login, POST /api/v1/auth/register, GET /api/v1/auth/me |
| Lobby and Join Game | GET /api/v1/game-info, GET /api/v1/question-sets |
| Game Screen | GET /api/v1/question-sets/:id, POST answers through game session |
| Leaderboard and Results | GET /api/v1/results with X-Hub-Key |
| Admin Users | GET /api/v1/users, PUT /api/v1/users/:id, DELETE /api/v1/users/:id |

## Known limits and the SE2 backlog
1. No real-time socket yet, the game screen polls the API for updates.
2. No question editor UI yet, hosts use Swagger UI at /docs to create question sets.
3. No password reset yet, admins must update accounts through the API.