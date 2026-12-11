package io.github.mayleth.maylethos.shared;

import io.github.mayleth.maylethos.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.redis.core.StringRedisTemplate;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.catchThrowableOfType;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class RateLimiterIntegrationTest {

    private static final String SCOPE = "test";
    private static final String CLIENT_IP = "203.0.113.7";
    private static final Duration WINDOW = Duration.ofMinutes(10);

    @Autowired
    private RateLimiter rateLimiter;

    @Autowired
    private StringRedisTemplate redis;

    @BeforeEach
    void cleanUp() {
        redis.delete(redis.keys("test*:rate:*"));
    }

    @Test
    void acquire_withinLimit_allowsEveryRequest() {
        assertThatCode(() -> {
            for (int i = 0; i < 3; i++) {
                rateLimiter.acquire(SCOPE, CLIENT_IP, 3, WINDOW);
            }
        }).doesNotThrowAnyException();
    }

    @Test
    void acquire_overLimit_throwsWithTimeLeftInTheWindow() {
        for (int i = 0; i < 3; i++) {
            rateLimiter.acquire(SCOPE, CLIENT_IP, 3, WINDOW);
        }

        RateLimitExceededException exception = catchThrowableOfType(RateLimitExceededException.class,
            () -> rateLimiter.acquire(SCOPE, CLIENT_IP, 3, WINDOW));

        assertThat(exception.getRetryAfter()).isBetween(Duration.ofSeconds(1), WINDOW);
    }

    @Test
    void acquire_differentIdentifiers_countSeparately() {
        rateLimiter.acquire(SCOPE, CLIENT_IP, 1, WINDOW);

        assertThatCode(() -> rateLimiter.acquire(SCOPE, "198.51.100.4", 1, WINDOW)).doesNotThrowAnyException();
    }

    @Test
    void acquire_differentScopes_countSeparately() {
        rateLimiter.acquire(SCOPE, CLIENT_IP, 1, WINDOW);

        assertThatCode(() -> rateLimiter.acquire("test-other", CLIENT_IP, 1, WINDOW)).doesNotThrowAnyException();
    }

    @Test
    void acquire_anyIdentifier_storesItOnlyAsAHash() {
        rateLimiter.acquire(SCOPE, CLIENT_IP, 3, WINDOW);

        assertThat(redis.keys("test:rate:*"))
            .singleElement()
            .asString()
            .doesNotContain(CLIENT_IP)
            .matches("test:rate:[0-9a-f]{64}");
    }
}
