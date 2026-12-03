package io.github.mayleth.maylethos.projects;

import io.github.mayleth.maylethos.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = "spring.flyway.locations=classpath:db/migration,classpath:db/testdata")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ProjectsApiIntegrationTest {

    @Autowired
    private MockMvcTester mockMvc;

    @Test
    void listProjects_noAcceptLanguage_returnsSpanishSummariesInOrder() {
        var response = assertThat(mockMvc.get().uri("/api/projects")).hasStatusOk().bodyJson();

        response.extractingPath("$[*].slug").isEqualTo(List.of("first-project", "second-project"));
        response.isLenientlyEqualTo("""
                [
                  {
                    "slug": "first-project",
                    "title": "Primer proyecto",
                    "summary": "Resumen uno",
                    "stack": ["Java", "Spring Boot"],
                    "thumbnailUrl": "https://first.example.com/thumbnail.png"
                  },
                  {
                    "slug": "second-project",
                    "title": "Segundo proyecto",
                    "summary": "Resumen dos",
                    "stack": ["PostgreSQL"]
                  }
                ]
                """);
        response.doesNotHavePath("$[1].thumbnailUrl");
    }

    @Test
    void getProject_existingSlugInEnglish_returnsEnglishDetail() {
        var response = assertThat(mockMvc.get().uri("/api/projects/first-project")
            .header(HttpHeaders.ACCEPT_LANGUAGE, "en"))
            .hasStatusOk()
            .bodyJson();

        response.isLenientlyEqualTo("""
                {
                  "slug": "first-project",
                  "title": "First project",
                  "summary": "Summary one",
                  "stack": ["Java", "Spring Boot"],
                  "thumbnailUrl": "https://first.example.com/thumbnail.png",
                  "problem": "Problem one",
                  "decisions": ["Decision one", "Decision two"],
                  "outcome": "Outcome one",
                  "repositoryUrl": "https://github.com/example/first",
                  "demoUrl": "https://first.example.com",
                  "screenshots": ["https://first.example.com/screenshot.png"],
                  "videos": [
                    {
                      "kind": "walkthrough",
                      "language": "es",
                      "title": "Mis decisiones",
                      "youtubeId": "abcdefghijk",
                      "transcript": "Transcripción del vídeo"
                    },
                    {
                      "kind": "walkthrough",
                      "language": "en",
                      "title": "My decisions",
                      "youtubeId": "ABCDEFGHIJK"
                    }
                  ]
                }
                """);
        response.extractingPath("$.videos[*].language").isEqualTo(List.of("es", "en"));
        response.doesNotHavePath("$.videos[1].transcript");
    }

    @Test
    void getProject_projectWithoutVideos_returnsEmptyVideoList() {
        assertThat(mockMvc.get().uri("/api/projects/second-project"))
            .hasStatusOk()
            .bodyJson()
            .extractingPath("$.videos")
            .asArray()
            .isEmpty();
    }

    @Test
    void getProject_unknownSlug_returnsNotFoundProblem() {
        assertThat(mockMvc.get().uri("/api/projects/unknown-project"))
            .hasStatus(404)
            .hasContentType(MediaType.APPLICATION_PROBLEM_JSON)
            .bodyJson()
            .isLenientlyEqualTo("""
                        {
                          "title": "Project not found",
                          "status": 404,
                          "detail": "Project 'unknown-project' not found"
                        }
                        """);
    }
}
