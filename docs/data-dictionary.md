# Data Dictionary - Tower Conquest

## users

| Column | Type | Description |
| --- | --- | --- |
| user_id | UUID | Primary key |
| school_id | VARCHAR | Unique school ID, used for login |
| username | VARCHAR | Display username |
| full_name | VARCHAR | Full name |
| email | VARCHAR | Email address |
| password_hash | VARCHAR | bcrypt hash of password |
| role | VARCHAR | PLAYER, HOST, ADMIN |
| created_at | TIMESTAMP | Created time |
| updated_at | TIMESTAMP | Updated time |

## game_sessions

| Column | Type | Description |
| --- | --- | --- |
| session_id | UUID | Primary key |
| code | VARCHAR | Join code, e.g. 123456 |
| status | VARCHAR | WAITING, ACTIVE, FINISHED |
| question_set_id | UUID | FK to question_sets |
| created_at | TIMESTAMP | Created time |

## game_settings

| Column | Type | Description |
| --- | --- | --- |
| setting_id | UUID | Primary key |
| session_id | UUID | FK to game_sessions |
| key | VARCHAR | Setting key |
| value | VARCHAR | Setting value |

## leaderboard

| Column | Type | Description |
| --- | --- | --- |
| leaderboard_id | UUID | Primary key |
| session_id | UUID | FK to game_sessions |
| user_id | UUID | FK to users, UNIQUE per session |
| score | INTEGER | Final score |
| status | VARCHAR | COMPLETED, PLAYING, LEFT |
| finished_at | TIMESTAMP | Finish time |

## question_sets

| Column | Type | Description |
| --- | --- | --- |
| question_set_id | UUID | Primary key |
| title | VARCHAR | Title |
| subject | VARCHAR | Subject |
| is_public | BOOLEAN | Public or private |
| owner_id | UUID | FK to users |
| created_at | TIMESTAMP | Created time |

### questions

| Column | Type | Notes |
| --- | --- | --- |
| question_id | INTEGER PK | Auto-increment |
| set_id | INTEGER FK | References question_sets.set_id |
| prompt | STRING(1000) | Question text |
| position | INTEGER | Order in set |

### choices

| Column | Type | Notes |
| --- | --- | --- |
| choice_id | INTEGER PK | Auto-increment |
| question_id | INTEGER FK | References questions.question_id |
| text | STRING(500) | Choice text |
| is_correct | BOOLEAN | True if correct answer |
| position | INTEGER | Order |

## session_answers

| Column | Type | Notes |
| --- | --- | --- |
| id | INTEGER PK | Auto-increment |
| game_session_id | INTEGER FK | References game_sessions.id |
| player_id | INTEGER FK | References users.id |
| question_id | INTEGER FK | References questions.question_id |
| choice_id | INTEGER FK | References choices.choice_id |
| is_correct | BOOLEAN | True if answer was correct |
| points | INTEGER | Points earned for this answer |
| elapsed_ms | INTEGER | Time taken to answer in ms |
| created_at | TIMESTAMP | When answer was submitted |