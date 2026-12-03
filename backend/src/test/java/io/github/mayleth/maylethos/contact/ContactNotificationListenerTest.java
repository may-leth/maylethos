package io.github.mayleth.maylethos.contact;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;

import java.time.Duration;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ContactNotificationListenerTest {

    private static final ContactProperties PROPERTIES = new ContactProperties(
        3, Duration.ofHours(1), "inbox@example.com", "noreply@example.com", Duration.ofDays(30));

    @Mock
    private ContactMessageRepository repository;

    @Mock
    private MailSender mailSender;

    private ContactNotificationListener listener;

    @BeforeEach
    void setUp() {
        listener = new ContactNotificationListener(repository, mailSender, PROPERTIES);
    }

    @Test
    void on_existingMessage_sendsPlainTextEmailWithReplyTo() {
        when(repository.findById(1L)).thenReturn(Optional.of(
            new ContactMessage("Ana", "ana@example.com", "Hola", "Me encanta tu portfolio")));

        listener.on(new ContactMessageReceived(1L));

        SimpleMailMessage email = sentEmail();
        assertThat(email.getFrom()).isEqualTo("noreply@example.com");
        assertThat(email.getTo()).containsExactly("inbox@example.com");
        assertThat(email.getReplyTo()).isEqualTo("ana@example.com");
        assertThat(email.getSubject()).isEqualTo("[MaylethOS] Hola");
        assertThat(email.getText()).contains("Nombre: Ana", "Email: ana@example.com", "Me encanta tu portfolio");
    }

    @Test
    void on_messageWithoutSubject_usesDefaultSubject() {
        when(repository.findById(1L)).thenReturn(Optional.of(
            new ContactMessage("Ana", "ana@example.com", null, "Me encanta tu portfolio")));

        listener.on(new ContactMessageReceived(1L));

        assertThat(sentEmail().getSubject()).isEqualTo("[MaylethOS] Nuevo mensaje de contacto");
    }

    @Test
    void on_subjectWithLineBreaks_removesThem() {
        when(repository.findById(1L)).thenReturn(Optional.of(
            new ContactMessage("Ana", "ana@example.com", "Hola\r\nBcc: victim@example.com", "Me encanta tu portfolio")));

        listener.on(new ContactMessageReceived(1L));

        assertThat(sentEmail().getSubject()).isEqualTo("[MaylethOS] Hola Bcc: victim@example.com");
    }

    @Test
    void on_deletedMessage_sendsNothing() {
        when(repository.findById(1L)).thenReturn(Optional.empty());

        listener.on(new ContactMessageReceived(1L));

        verifyNoInteractions(mailSender);
    }

    private SimpleMailMessage sentEmail() {
        ArgumentCaptor<SimpleMailMessage> email = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(email.capture());
        return email.getValue();
    }
}
