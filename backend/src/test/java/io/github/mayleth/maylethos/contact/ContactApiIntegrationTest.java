package io.github.mayleth.maylethos.contact;

import io.github.mayleth.maylethos.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ContactApiIntegrationTest {

    private static final String VALID_MESSAGE = """
            {"name": "Ana", "email": "ana@example.com", "message": "Me encanta tu portfolio"}
            """;

    @Autowired
    private MockMvcTester mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private StringRedisTemplate redis;

    @MockitoBean
    private MailSender mailSender;

    @BeforeEach
    void cleanUp() {
        jdbcTemplate.update("DELETE FROM contact_messages");
        redis.delete(redis.keys("contact:rate:*"));
    }

    @Test
    void sendContactMessage_validRequest_storesMessageAndSendsEmail() {
        assertThat(send(VALID_MESSAGE)).hasStatus(202);

        assertThat(storedMessages()).isEqualTo(1);
        verify(mailSender, timeout(5000).atLeastOnce()).send(any(SimpleMailMessage.class));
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

    @Test
    void sendContactMessage_tooManyMessages_returnsTooManyRequestsWithRetryAfter() {
        for (int i = 0; i < 3; i++) {
            assertThat(send(VALID_MESSAGE)).hasStatus(202);
        }

        MvcTestResult result = send(VALID_MESSAGE).exchange();

        assertThat(result)
            .hasStatus(429)
            .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
        assertThat(Long.parseLong(result.getResponse().getHeader(HttpHeaders.RETRY_AFTER)))
            .isBetween(1L, 3600L);
        assertThat(storedMessages()).isEqualTo(3);
    }

    private MockMvcTester.MockMvcRequestBuilder send(String body) {
        return mockMvc.post().uri("/api/contact").contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private Integer storedMessages() {
        return jdbcTemplate.queryForObject("SELECT count(*) FROM contact_messages", Integer.class);
    }
}
