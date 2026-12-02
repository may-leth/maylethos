CREATE TABLE project_videos (
    project_id BIGINT       NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    sort_order INTEGER      NOT NULL,
    kind       VARCHAR(20)  NOT NULL,
    language   VARCHAR(2)   NOT NULL,
    title      VARCHAR(150) NOT NULL,
    youtube_id VARCHAR(11)  NOT NULL,
    transcript TEXT,
    PRIMARY KEY (project_id, sort_order),
    CONSTRAINT project_videos_kind CHECK (kind IN ('demo', 'walkthrough')),
    CONSTRAINT project_videos_language CHECK (language IN ('es', 'en')),
    CONSTRAINT project_videos_youtube_id_format CHECK (youtube_id ~ '^[A-Za-z0-9_-]{11}$')
);
