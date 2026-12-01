package io.github.mayleth.maylethos.projects;

import io.github.mayleth.api.ProjectsApi;
import io.github.mayleth.api.model.ProjectDetail;
import io.github.mayleth.api.model.ProjectSummary;
import io.github.mayleth.maylethos.shared.Language;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
class ProjectController implements ProjectsApi {
    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @Override
    public ResponseEntity<List<ProjectSummary>> listProjects(String acceptLanguage) {
        return ResponseEntity.ok(projectService.listProjects(Language.fromHeader(acceptLanguage)));
    }

    @Override
    public ResponseEntity<ProjectDetail> getProject(String slug, String acceptLanguage) {
        return ResponseEntity.ok(projectService.getProject(slug,Language.fromHeader(acceptLanguage)));
    }
}
