package io.github.mayleth.maylethos.buzz;

import io.github.mayleth.maylethos.shared.RateLimitExceededException;
import io.github.mayleth.maylethos.shared.RateLimiter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

@ExtendWith(MockitoExtension.class)
class BuzzServiceTest {

    private static final String CLIENT_IP = "203.0.113.7";
    private static final BuzzProperties PROPERTIES = new BuzzProperties(
        3, Duration.ofHours(1), 20, "inbox@example.com", "noreply@example.com");

    @Mock
    private RateLimiter rateLimiter;

    @Mock
    private ApplicationEventPublisher events;

    private BuzzService buzzService;

    @BeforeEach
    void setUp() {
        buzzService = new BuzzService(rateLimiter, events, PROPERTIES);
    }

    @Test
    void buzz_withinLimits_checksClientThenGlobalLimitAndPublishesEvent() {
        buzzService.buzz(CLIENT_IP);

        InOrder order = inOrder(rateLimiter, events);
        order.verify(rateLimiter).acquire("buzz", CLIENT_IP, 3, Duration.ofHours(1));
        order.verify(rateLimiter).acquire("buzz", "everyone", 20, Duration.ofDays(1));
        order.verify(events).publishEvent(new BuzzReceived());
    }

    @Test
    void buzz_clientLimitExceeded_doesNotUseTheGlobalLimitNorPublish() {
        doThrow(new RateLimitExceededException(Duration.ofMinutes(30)))
            .when(rateLimiter).acquire("buzz", CLIENT_IP, 3, Duration.ofHours(1));

        assertThatThrownBy(() -> buzzService.buzz(CLIENT_IP)).isInstanceOf(RateLimitExceededException.class);

        verify(rateLimiter, never()).acquire(eq("buzz"), eq("everyone"), anyInt(), eq(Duration.ofDays(1)));
        verifyNoInteractions(events);
    }

    @Test
    void buzz_globalLimitExceeded_doesNotPublish() {
        doAnswer(invocation -> {
            if ("everyone".equals(invocation.getArgument(1))) {
                throw new RateLimitExceededException(Duration.ofHours(5));
            }
            return null;
        }).when(rateLimiter).acquire(anyString(), anyString(), anyInt(), any());

        assertThatThrownBy(() -> buzzService.buzz(CLIENT_IP)).isInstanceOf(RateLimitExceededException.class);

        verify(rateLimiter).acquire(eq("buzz"), anyString(), anyInt(), eq(Duration.ofHours(1)));
        verifyNoInteractions(events);
    }
}
