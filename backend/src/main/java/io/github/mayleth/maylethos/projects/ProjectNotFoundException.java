package io.github.mayleth.maylethos.projects;

class ProjectNotFoundException extends RuntimeException {

    ProjectNotFoundException(String slug) {
        super("Project '%s' not found".formatted(slug));
    }
}