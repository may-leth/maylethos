package io.github.mayleth.maylethos.projects;

import io.github.mayleth.maylethos.shared.LocalizedText;
import jakarta.persistence.*;
import org.hibernate.annotations.Immutable;

import java.util.ArrayList;
import java.util.List;

@Entity
@Immutable
@Table(name = "projects")
class Project {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String slug;

    private int sortOrder;

    @Embedded
    @AttributeOverride(name = "es", column = @Column(name = "title_es"))
    @AttributeOverride(name = "en", column = @Column(name = "title_en"))
    private LocalizedText title;

    @Embedded
    @AttributeOverride(name = "es", column = @Column(name = "summary_es"))
    @AttributeOverride(name = "en", column = @Column(name = "summary_en"))
    private LocalizedText summary;

    @Embedded
    @AttributeOverride(name = "es", column = @Column(name = "problem_es"))
    @AttributeOverride(name = "en", column = @Column(name = "problem_en"))
    private LocalizedText problem;

    @Embedded
    @AttributeOverride(name = "es", column = @Column(name = "outcome_es"))
    @AttributeOverride(name = "en", column = @Column(name = "outcome_en"))
    private LocalizedText outcome;

    private String repositoryUrl;

    private String demoUrl;

    private String thumbnailUrl;

    @ElementCollection
    @CollectionTable(name = "project_stack", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "sort_order")
    @Column(name = "name")
    private List<String> stack = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "project_decisions", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "sort_order")
    @AttributeOverride(name = "es", column = @Column(name = "text_es"))
    @AttributeOverride(name = "en", column = @Column(name = "text_en"))
    private List<LocalizedText> decisions = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "project_screenshots", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "sort_order")
    @Column(name = "url")
    private List<String> screenshots = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "project_videos", joinColumns = @JoinColumn(name = "project_id"))
    @OrderColumn(name = "sort_order")
    private List<Video> videos = new ArrayList<>();

    protected Project() {
    }

    String getSlug() {
        return slug;
    }

    LocalizedText getTitle() {
        return title;
    }

    LocalizedText getSummary() {
        return summary;
    }

    LocalizedText getProblem() {
        return problem;
    }

    LocalizedText getOutcome() {
        return outcome;
    }

    String getRepositoryUrl() {
        return repositoryUrl;
    }

    String getDemoUrl() {
        return demoUrl;
    }

    String getThumbnailUrl() {
        return thumbnailUrl;
    }

    List<String> getStack() {
        return stack;
    }

    List<LocalizedText> getDecisions() {
        return decisions;
    }

    List<String> getScreenshots() {
        return screenshots;
    }

    List<Video> getVideos() {
        return videos;
    }
}
