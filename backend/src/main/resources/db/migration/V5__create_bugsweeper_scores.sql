CREATE TABLE bugsweeper_scores (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nickname     VARCHAR(16)              NOT NULL,
    nickname_key VARCHAR(16)              NOT NULL UNIQUE,
    seconds      INTEGER                  NOT NULL CHECK (seconds >= 0),
    achieved_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX bugsweeper_scores_ranking_idx ON bugsweeper_scores (seconds, achieved_at);
