# Technical specification: Tower Conquest API Version 1.0.0, SE1 final build.
Developer: Patricia Gido (patricia-gido), BSCS 3-2. Group: G10.

## 1. Purpose and scope
Tower Conquest is a quiz tower-climbing game. Players answer questions to climb the tower and reach the top. Hosts create question sets and run game sessions. The Library Game Hub reads finished games through GET /results to show the podium and completed players. SE1 covers the backend: auth, question sets, users, results, health, and docs. SE2 will add the frontend: login screen, lobby, game screen, and leaderboard screen.

## 2. Architecture
![Architecture](diagrams/architecture.png)
A request goes: Browser / Postman / Hub -> Express app -> CORS -> JSON parser -> Routes -> Validators -> Controllers -> Services -> Repositories -> Sequelize Models -> PostgreSQL. The response goes back as JSON with the error format { error: { code, message } }.

| Layer | Folder | Responsibility | Never |
| --- | --- | --- | --- |
| Routes | `src/routes` | Maps URL to controller, mounts under /api/v1 | Contains business logic |
| Validators | `src/validators` | Checks body, query, and params, returns 400 | Touches the database |
| Controllers | `src/controllers` | Reads request, calls service, sends JSON | Hashes passwords |
| Services | `src/services` | Business rules, hashing, tokens, podium logic | Sends HTTP responses |
| Repositories | `src/repositories` | Database queries through Sequelize | Decides HTTP status |
| Models | `src/models` | Defines tables, columns, and relations | Validates HTTP input |

## 3. Data
There are 5 tables: users, game_sessions, game_settings, leaderboard, question_sets. Full columns are in data-dictionary.md.
![ERD](diagrams/erd.png)
The database enforces by itself: UNIQUE on users.school_id, UNIQUE on leaderboard (session_id, user_id) as uq_leaderboard_session_user, foreign keys from leaderboard to game_sessions and users, and from game_sessions to question_sets. In code, UNIQUE on school_id becomes 409 DUPLICATE_SCHOOL_ID in the error handler and constraint-map.js.

## 4. Security
| Concern | Decision |
| --- | --- |
| Passwords | Stored as bcrypt hash, never plain text, never returned in JSON |
| Login and tokens | JWT Bearer token, login returns token, /auth/me checks it, wrong password and unknown school ID both return 401 |
| Roles | PLAYER is default, HOST and ADMIN exist, only ADMIN can list all users, new accounts cannot ask for ADMIN |
| Input | Validators reject missing fields and weak passwords with 400 |
| Your game's trust boundary | The server decides score, podium, role, and completion, never the client |
| Browsers (CORS) | Only origins in CORS_ORIGINS are allowed, credentials true, never star with logins |
| The Hub | GET /results needs X-Hub-Key header, without it returns 401 |

## 5. Quality
26 Jest tests in 5 files, unit tests with jest.mock and HTTP tests with supertest, 63.2 percent line coverage in src, Postman collection Tower Conquest - M1 Auth with 32 requests, automatic check scripts/ci-check.js with 46 passed.

## 6. Deployment
Render web service and Render PostgreSQL database, start command is npm start, live address is https://g1-tower-conquest-api.onrender.com/api/v1. Free-plan limits: the server sleeps after inactivity, first request can take 30 to 60 seconds to wake up, database has limited storage.

## 7. Decisions and their reasons
| Decision | Reason | Alternative not taken |
| --- | --- | --- |
| Express + Sequelize + PostgreSQL | Matches the course stack and the checker | MongoDB, would break migrations |
| JWT Bearer tokens | Stateless, works for Hub and frontend | Server sessions, needs extra storage |
| Central router in src/routes/index.js | One place mounts auth, users, results, question sets, game-info | Mounting each route in app.js, easy to forget one |