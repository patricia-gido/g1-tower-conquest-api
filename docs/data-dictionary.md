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