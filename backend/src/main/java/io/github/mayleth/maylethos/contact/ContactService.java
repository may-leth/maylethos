package io.github.mayleth.maylethos.contact;

import io.github.mayleth.api.model.ContactRequest;
import jakarta.transaction.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
class ContactService {
    private final ContactMessageRepository repository;
    private final ApplicationEventPublisher events;

    public ContactService(ContactMessageRepository repository, ApplicationEventPublisher events) {
        this.repository = repository;
        this.events = events;
    }

    @Transactional
    void submit(ContactRequest request) {
        if (StringUtils.hasText(request.getWebsite())) {
            return;
        }
        ContactMessage saved = repository.save(new ContactMessage(
            request.getName(), request.getEmail(), request.getSubject(), request.getMessage()));
        events.publishEvent(new ContactMessageReceived(saved.getId()));
    }
}
