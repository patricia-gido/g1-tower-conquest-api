# User guide: Tower Conquest API
How each kind of user works with the API. Base URL: https://g1-tower-conquest-api.onrender.com/api/v1. Every endpoint can be tried in Swagger UI at `/docs/`.

## Players
1. Create an account: POST /api/v1/auth/register with school_id, full_name, email, password, username. You get 201 and you are a PLAYER.
2. Log in and keep the token: POST /api/v1/auth/login with school_id and password. Save the token from the response, send it as Authorization: Bearer TOKEN on every protected request.
3. Join a game: Use the session code, for example 123456, from the host. If you rejoin the same session, you keep your same seat because of UNIQUE on leaderboard (session_id, user_id), you do not get a second seat.
4. How a player plays: Answer questions to climb the tower. Each correct answer raises your score and your tower position.
5. The leaderboard: GET /api/v1/results with X-Hub-Key shows finished games, podium, and completed players.
A player counts as having completed a game when leaderboard status is COMPLETED and finished_at is set.

## Hosts
1. Prepare the content: POST /api/v1/question-sets with title, subject, is_public, while logged in.
2. Start a game and show the code: Create a game session and share the code, for example 123456, with players.
3. Run the game to the end: Wait until players finish or time ends, then check GET /api/v1/results for the podium.

## Admins
Managing accounts and roles: GET /api/v1/users lists all accounts, only ADMIN can do this. PUT /api/v1/users/:id updates a user. DELETE /api/v1/users/:id deletes a user. The first admin on a new server is created from the seed data, then that admin can create other accounts.

## The Library Game Hub
GET /results with X-Hub-Key header, optional ?since= with ISO date to get only games ended after it. Each game lists session code, podium 1, 2, 3, and players who completed it.

## When something goes wrong
Error format is { error: { code, message } }. Common codes: 400 weak password or bad input, 401 missing or wrong token or missing Hub key, 403 PLAYER trying to list accounts, 404 route or record not found, 409 school ID already exists.