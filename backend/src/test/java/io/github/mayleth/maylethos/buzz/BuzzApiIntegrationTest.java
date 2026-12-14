package io.github.mayleth.maylethos.buzz;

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
class BuzzApiIntegrationTest {

    private static final String CLIENT_IP = "203.0.113.7";

    @Autowired
    private MockMvcTester mockMvc;

    @Autowired
    private StringRedisTemplate redis;

    @MockitoBean
    private MailSender mailSender;

    @BeforeEach
    void cleanUp() {
        redis.delete(redis.keys("buzz:rate:*"));
    }

    @Test
    void sendBuzz_firstBuzz_isAcceptedAndNotifiesMayleth() {
        assertThat(buzzFrom(CLIENT_IP)).hasStatus(202);

        verify(mailSender, timeout(5000).atLeastOnce()).send(any(SimpleMailMessage.class));
    }

    @Test
    void sendBuzz_tooManyFromOneClient_returnsTooManyRequestsWithRetryAfter() {
        for (int i = 0; i < 3; i++) {
            assertThat(buzzFrom(CLIENT_IP)).hasStatus(202);
        }

        MvcTestResult result = buzzFrom(CLIENT_IP).exchange();

        assertThat(result)
            .hasStatus(429)
            .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
        assertThat(Long.parseLong(result.getResponse().getHeader(HttpHeaders.RETRY_AFTER)))
            .isBetween(1L, 3600L);
    }

    @Test
    void sendBuzz_tooManyInADay_returnsTooManyRequestsForEveryone() {
        for (int i = 0; i < 20; i++) {
            assertThat(buzzFrom("198.51.100." + i)).hasStatus(202);
        }

        MvcTestResult result = buzzFrom("192.0.2.1").exchange();

        assertThat(result).hasStatus(429);
        assertThat(Long.parseLong(result.getResponse().getHeader(HttpHeaders.RETRY_AFTER)))
            .isBetween(1L, 86_400L);
    }

    private MockMvcTester.MockMvcRequestBuilder buzzFrom(String clientIp) {
        return mockMvc.post().uri("/api/buzz").with(request -> {
            request.setRemoteAddr(clientIp);
            return request;
        });
    }
}
