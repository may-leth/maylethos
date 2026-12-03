package io.github.mayleth.maylethos.projects;

import io.github.mayleth.api.model.ProjectDetail;
import io.github.mayleth.api.model.ProjectSummary;
import io.github.mayleth.maylethos.shared.Language;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
class ProjectService {
    private final ProjectRepository repository;
    private final ProjectMapper mapper;

    ProjectService(ProjectRepository repository, ProjectMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    List<ProjectSummary> listProjects(Language language) {
        return repository.findAllByOrderBySortOrderAsc().stream()
                .map(project -> mapper.toSummary(project, language))
                .toList();
    }

    ProjectDetail getProject(String slug, Language language) {
        return repository.findBySlug(slug)
                .map(project -> mapper.toDetail(project, language))
                .orElseThrow(() -> new ProjectNotFoundException(slug));
    }
}
