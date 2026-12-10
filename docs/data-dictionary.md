# Data Dictionary

Generated from Sequelize models. Do not edit the tables by hand - edit the model, then run `npm run docs:dictionary` again.

> You write one clear description per table and column. Running it again keeps your words.

## choice

One answer option for a question. Each question has multiple choices, but only one is correct.

| Column | Type | Description |
|---|---|---|
| choice_id | INTEGER | Primary key for the choice |
| question_id | INTEGER | Foreign key to the question this choice belongs to |
| text | STRING | The answer text shown to the player |
| is_correct | BOOLEAN | True if this is the correct answer, false otherwise |
| position | INTEGER | Order of the choice in the question, from 1 to 4 |

## game-session

One live Tower Conquest game session created by a host. Players join using the PIN.

| Column | Type | Description |
|---|---|---|
| id | INTEGER | Primary key for the game session |
| join_pin | STRING | 6-digit PIN players use to join the session |
| question_set_id | INTEGER | Foreign key to the question set used in this session |
| started_at | DATE | When the host started the game |
| ended_at | DATE | When the game ended, null if still ongoing |

## question-set

A collection of questions created by a host for one subject or topic.

| Column | Type | Description |
|---|---|---|
| set_id | INTEGER | Primary key for the question set |
| host_id | INTEGER | Foreign key to the user who created this set |
| title | STRING | Title of the question set, e.g. "Science Quiz 1" |
| subject | STRING | Subject or category of the set, e.g. "Science", "Math" |
| is_public | BOOLEAN | True if other hosts can see and use this set |
| picture | STRING | URL or file path of the cover image for the set |

## question

One quiz question inside a question set. Each question has a prompt and multiple choices.

| Column | Type | Description |
|---|---|---|
| question_id | INTEGER | Primary key for the question |
| set_id | INTEGER | Foreign key to the question set this question belongs to |
| prompt | STRING | The question text shown to the player |
| position | INTEGER | Order of the question inside the set |

## user

A registered user of Bibliopolis: Tower Conquest. Can be a player, host, or admin.

| Column | Type | Description |
|---|---|---|
| user_id | UUID | Primary key for the user, generated as UUID |
| school_id | STRING | School ID number of the student or teacher |
| username | STRING | Unique username used for login |
| full_name | STRING | Full name of the user |
| email | STRING | Unique email address of the user |
| role | STRING | Role of the user: player, host, or admin |
| password_hash | STRING | Hashed password, never store plain text password |