package io.github.mayleth.maylethos.buzz;

import io.github.mayleth.maylethos.shared.RateLimiter;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;

@Service
class BuzzService {
    private static final String RATE_LIMIT_SCOPE = "buzz";
    private static final String GLOBAL_IDENTIFIER = "everyone";
    private static final Duration DAY = Duration.ofDays(1);

    private final RateLimiter rateLimiter;
    private final ApplicationEventPublisher events;
    private final BuzzProperties properties;

    BuzzService(RateLimiter rateLimiter, ApplicationEventPublisher events, BuzzProperties properties) {
        this.rateLimiter = rateLimiter;
        this.events = events;
        this.properties = properties;
    }

    @Transactional
    void buzz(String clientIp) {
        rateLimiter.acquire(RATE_LIMIT_SCOPE, clientIp, properties.maxPerClient(), properties.clientWindow());
        rateLimiter.acquire(RATE_LIMIT_SCOPE, GLOBAL_IDENTIFIER, properties.maxPerDay(), DAY);
        events.publishEvent(new BuzzReceived());
    }
}
