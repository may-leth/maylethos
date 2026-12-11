package io.github.mayleth.maylethos.contact;

import io.github.mayleth.api.model.ContactRequest;
import io.github.mayleth.maylethos.shared.RateLimiter;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
class ContactService {
    private static final String RATE_LIMIT_SCOPE = "contact";

    private final ContactMessageRepository repository;
    private final ApplicationEventPublisher events;
    private final RateLimiter rateLimiter;
    private final ContactProperties properties;

    ContactService(ContactMessageRepository repository, ApplicationEventPublisher events, RateLimiter rateLimiter,
                   ContactProperties properties) {
        this.repository = repository;
        this.events = events;
        this.rateLimiter = rateLimiter;
        this.properties = properties;
    }

    @Transactional
    void submit(ContactRequest request, String clientIp) {
        if (StringUtils.hasText(request.getWebsite())) {
            return;
        }
        rateLimiter.acquire(RATE_LIMIT_SCOPE, clientIp, properties.maxMessagesPerWindow(),
            properties.rateLimitWindow());
        ContactMessage saved = repository.save(new ContactMessage(
            request.getName(), request.getEmail(), request.getSubject(), request.getMessage()));
        events.publishEvent(new ContactMessageReceived(saved.getId()));
    }
}
