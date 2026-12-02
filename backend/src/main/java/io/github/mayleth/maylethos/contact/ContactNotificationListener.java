package io.github.mayleth.maylethos.contact;

import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
class ContactNotificationListener {
    private static final String DEFAULT_SUBJECT = "Nuevo mensaje de contacto";

    private final ContactMessageRepository repository;
    private final MailSender mailSender;
    private final ContactProperties properties;

    ContactNotificationListener(ContactMessageRepository repository, MailSender mailSender, ContactProperties properties) {
        this.repository = repository;
        this.mailSender = mailSender;
        this.properties = properties;
    }

    @ApplicationModuleListener
    void on(ContactMessageReceived event) {
        repository.findById(event.messageId()).ifPresent(message -> mailSender.send(toEmail(message)));
    }

    private SimpleMailMessage toEmail(ContactMessage message) {
        SimpleMailMessage email = new SimpleMailMessage();
        email.setFrom(properties.notificationSender());
        email.setTo(properties.notificationRecipient());
        email.setReplyTo(message.getEmail());
        email.setSubject("[MaylethOS] " + subjectOf(message));
        email.setText("""
            Nombre: %s
            Email: %s

            %s
            """.formatted(message.getName(), message.getEmail(), message.getMessage()));
        return email;
    }

    private static String subjectOf(ContactMessage message) {
        return StringUtils.hasText(message.getSubject())
            ? message.getSubject().replaceAll("[\\r\\n]+", " ")
            : DEFAULT_SUBJECT;
    }
}
