package io.github.mayleth.maylethos.projects;

import io.github.mayleth.api.model.ProjectDetail;
import io.github.mayleth.api.model.ProjectSummary;
import io.github.mayleth.api.model.ProjectVideo;
import io.github.mayleth.maylethos.shared.Language;
import org.springframework.stereotype.Component;

import java.net.URI;
import java.util.List;

@Component
class ProjectMapper {

    ProjectSummary toSummary(Project project, Language language) {
        return new ProjectSummary(
            project.getSlug(),
            project.getTitle().in(language),
            project.getSummary().in(language),
            List.copyOf(project.getStack()))
            .thumbnailUrl(toUri(project.getThumbnailUrl()));
    }

    ProjectDetail toDetail(Project project, Language language) {
        return new ProjectDetail(
            project.getSlug(),
            project.getTitle().in(language),
            project.getSummary().in(language),
            List.copyOf(project.getStack()),
            project.getProblem().in(language),
            project.getDecisions().stream().map(decision -> decision.in(language)).toList(),
            project.getOutcome().in(language),
            URI.create(project.getRepositoryUrl()),
            project.getVideos().stream().map(ProjectMapper::toVideo).toList())
            .thumbnailUrl(toUri(project.getThumbnailUrl()))
            .demoUrl(toUri(project.getDemoUrl()))
            .screenshots(project.getScreenshots().stream().map(URI::create).toList());
    }

    private static ProjectVideo toVideo(Video video) {
        return new ProjectVideo(
            ProjectVideo.KindEnum.fromValue(video.kind()),
            ProjectVideo.LanguageEnum.fromValue(video.language()),
            video.title(),
            video.youtubeId())
            .transcript(video.transcript());
    }

    private static URI toUri(String value) {
        return value == null ? null : URI.create(value);
    }
}
