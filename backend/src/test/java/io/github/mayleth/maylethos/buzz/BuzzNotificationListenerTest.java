package io.github.mayleth.maylethos.buzz;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class BuzzNotificationListenerTest {

    private static final BuzzProperties PROPERTIES = new BuzzProperties(
        3, Duration.ofHours(1), 20, "inbox@example.com", "noreply@example.com");

    @Mock
    private MailSender mailSender;

    @Test
    void on_buzzReceived_sendsAnEmailWithoutSenderData() {
        new BuzzNotificationListener(mailSender, PROPERTIES).on(new BuzzReceived());

        ArgumentCaptor<SimpleMailMessage> captor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(captor.capture());
        SimpleMailMessage email = captor.getValue();
        assertThat(email.getFrom()).isEqualTo("noreply@example.com");
        assertThat(email.getTo()).containsExactly("inbox@example.com");
        assertThat(email.getReplyTo()).isNull();
        assertThat(email.getSubject()).isEqualTo("[MaylethOS] ¡Te han mandado un zumbido!");
        assertThat(email.getText()).contains("zumbido desde MayChat", "No se guarda ningún dato");
    }
}
