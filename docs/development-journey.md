# Development journey: Tower Conquest API

Student: Patricia Gido · Section: 3-1 · Group: G1 - Tower Conquest

One entry per milestone, written the week you did it. Newest at the bottom.

## Kit Install - Nov 29, 2026
- Installed Weeks 12-18 kit on `feature/auth` branch.
- Added `coverage/` and `uploads/**` to `.gitignore`.
- Verified GitHub Actions check is green (1/1) after push.
- Note: Postman now returns 401 for Week 11 requests because `current-user.js` now expects a login token. Milestone 1 will build login to fix this.

## M1 · Accounts, passwords and tokens

## M2 · The question bank
Sa M2 natutunan ko yung pagination N+1 at eager loading, at transactions na all-or-nothing. Yung pinaka-nahirapan ako, yung upload walang laman yung fixtures ko kaya gumawa ako gamit si Node at fsutil, at nag-expire yung token ko kaya nag-login ako ulit. Naayos ko pareho, ni-rename ko yung Postman ko to M2 - Question bank, at pumasa lahat ng tests kasama yung good upload (200), wrong type (400), at too big (413).

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report