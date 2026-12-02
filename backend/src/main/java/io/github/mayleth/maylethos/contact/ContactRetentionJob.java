package io.github.mayleth.maylethos.contact;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
class ContactRetentionJob {
    private static final Logger log = LoggerFactory.getLogger(ContactRetentionJob.class);

    private final ContactMessageRepository repository;
    private final ContactProperties properties;

    ContactRetentionJob(ContactMessageRepository repository, ContactProperties properties) {
        this.repository = repository;
        this.properties = properties;
    }

    @Scheduled(initialDelayString = "PT1M", fixedDelayString = "PT6H")
    void deleteExpiredMessages() {
        int deleted = repository.deleteOlderThan(properties.retention().toSeconds());
        log.info("Deleted {} expired messages", deleted);
    }
}
