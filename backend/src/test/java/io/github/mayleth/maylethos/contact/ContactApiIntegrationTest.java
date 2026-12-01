package io.github.mayleth.maylethos.contact;

import io.github.mayleth.maylethos.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ContactApiIntegrationTest {

    @Autowired
    private MockMvcTester mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void deleteMessages() {
        jdbcTemplate.update("DELETE FROM contact_messages");
    }

    @Test
    void sendContactMessage_validRequest_storesMessageAndReturnsAccepted() {
        assertThat(send("""
                {"name": "Ana", "email": "ana@example.com", "message": "Me encanta tu portfolio"}
                """)).hasStatus(202);

        assertThat(storedMessages()).isEqualTo(1);
    }

    @Test
    void sendContactMessage_honeypotFilled_returnsAcceptedWithoutStoring() {
        assertThat(send("""
                {"name": "Bot", "email": "bot@example.com", "message": "Buy cheap stuff now", "website": "https://spam.example"}
                """)).hasStatus(202);

        assertThat(storedMessages()).isZero();
    }

    @Test
    void sendContactMessage_invalidEmail_returnsBadRequestProblem() {
        assertThat(send("""
                {"name": "Ana", "email": "not-an-email", "message": "Me encanta tu portfolio"}
                """))
            .hasStatus(400)
            .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);

        assertThat(storedMessages()).isZero();
    }

    @Test
    void sendContactMessage_unknownField_returnsBadRequestProblem() {
        assertThat(send("""
                {"name": "Ana", "email": "ana@example.com", "message": "Me encanta tu portfolio", "phone": "600000000"}
                """))
            .hasStatus(400)
            .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);

        assertThat(storedMessages()).isZero();
    }

    private MockMvcTester.MockMvcRequestBuilder send(String body) {
        return mockMvc.post().uri("/api/contact").contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private Integer storedMessages() {
        return jdbcTemplate.queryForObject("SELECT count(*) FROM contact_messages", Integer.class);
    }
}
