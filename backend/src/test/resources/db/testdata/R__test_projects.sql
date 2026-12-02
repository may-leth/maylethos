INSERT INTO projects (slug, sort_order, title_es, title_en, summary_es, summary_en, problem_es, problem_en,
                      outcome_es, outcome_en, repository_url, demo_url, thumbnail_url)
VALUES ('second-project', 2, 'Segundo proyecto', 'Second project', 'Resumen dos', 'Summary two',
        'Problema dos', 'Problem two', 'Resultado dos', 'Outcome two',
        'https://github.com/example/second', NULL, NULL),
       ('first-project', 1, 'Primer proyecto', 'First project', 'Resumen uno', 'Summary one',
        'Problema uno', 'Problem one', 'Resultado uno', 'Outcome one',
        'https://github.com/example/first', 'https://first.example.com', 'https://first.example.com/thumbnail.png');

INSERT INTO project_stack (project_id, sort_order, name)
VALUES ((SELECT id FROM projects WHERE slug = 'first-project'), 0, 'Java'),
       ((SELECT id FROM projects WHERE slug = 'first-project'), 1, 'Spring Boot'),
       ((SELECT id FROM projects WHERE slug = 'second-project'), 0, 'PostgreSQL');

INSERT INTO project_decisions (project_id, sort_order, text_es, text_en)
VALUES ((SELECT id FROM projects WHERE slug = 'first-project'), 0, 'Decisión uno', 'Decision one'),
       ((SELECT id FROM projects WHERE slug = 'first-project'), 1, 'Decisión dos', 'Decision two');

INSERT INTO project_screenshots (project_id, sort_order, url)
VALUES ((SELECT id FROM projects WHERE slug = 'first-project'), 0, 'https://first.example.com/screenshot.png');

INSERT INTO project_videos (project_id, sort_order, kind, language, title, youtube_id, transcript)
VALUES ((SELECT id FROM projects WHERE slug = 'first-project'), 0, 'walkthrough', 'es', 'Mis decisiones',
        'abcdefghijk', 'Transcripción del vídeo'),
       ((SELECT id FROM projects WHERE slug = 'first-project'), 1, 'walkthrough', 'en', 'My decisions',
        'ABCDEFGHIJK', NULL);
