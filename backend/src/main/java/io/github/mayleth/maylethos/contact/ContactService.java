package io.github.mayleth.maylethos.contact;

import io.github.mayleth.api.model.ContactRequest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
class ContactService {
    private final ContactMessageRepository repository;
    private final ApplicationEventPublisher events;
    private final ContactRateLimiter rateLimiter;

    ContactService(ContactMessageRepository repository, ApplicationEventPublisher events, ContactRateLimiter rateLimiter) {
        this.repository = repository;
        this.events = events;
        this.rateLimiter = rateLimiter;
    }

    @Transactional
    void submit(ContactRequest request, String clientIp) {
        if (StringUtils.hasText(request.getWebsite())) {
            return;
        }
        rateLimiter.acquire(clientIp);
        ContactMessage saved = repository.save(new ContactMessage(
            request.getName(), request.getEmail(), request.getSubject(), request.getMessage()));
        events.publishEvent(new ContactMessageReceived(saved.getId()));
    }
}
