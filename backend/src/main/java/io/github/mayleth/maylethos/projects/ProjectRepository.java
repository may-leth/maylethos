package io.github.mayleth.maylethos.projects;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.repository.Repository;

import java.util.List;
import java.util.Optional;

interface ProjectRepository extends Repository<Project, Long> {
    @EntityGraph(attributePaths = "stack")
    List<Project> findAllByOrderBySortOrderAsc();

    Optional<Project> findBySlug(String slug);
}
