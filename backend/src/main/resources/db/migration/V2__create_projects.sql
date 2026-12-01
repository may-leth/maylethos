CREATE TABLE projects (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug           VARCHAR(100) NOT NULL UNIQUE,
    sort_order     INTEGER      NOT NULL UNIQUE,
    title_es       VARCHAR(150) NOT NULL,
    title_en       VARCHAR(150) NOT NULL,
    summary_es     VARCHAR(500) NOT NULL,
    summary_en     VARCHAR(500) NOT NULL,
    problem_es     TEXT         NOT NULL,
    problem_en     TEXT         NOT NULL,
    outcome_es     TEXT         NOT NULL,
    outcome_en     TEXT         NOT NULL,
    repository_url VARCHAR(500) NOT NULL,
    demo_url       VARCHAR(500),
    thumbnail_url  VARCHAR(500),
    CONSTRAINT projects_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

CREATE TABLE project_stack (
    project_id BIGINT      NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    sort_order INTEGER     NOT NULL,
    name       VARCHAR(50) NOT NULL,
    PRIMARY KEY (project_id, sort_order)
);

CREATE TABLE project_decisions (
    project_id BIGINT  NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL,
    text_es    TEXT    NOT NULL,
    text_en    TEXT    NOT NULL,
    PRIMARY KEY (project_id, sort_order)
);

CREATE TABLE project_screenshots (
    project_id BIGINT       NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    sort_order INTEGER      NOT NULL,
    url        VARCHAR(500) NOT NULL,
    PRIMARY KEY (project_id, sort_order)
);