package io.github.mayleth.maylethos.buzz;

import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Component;

@Component
class BuzzNotificationListener {
    private final MailSender mailSender;
    private final BuzzProperties properties;

    BuzzNotificationListener(MailSender mailSender, BuzzProperties properties) {
        this.mailSender = mailSender;
        this.properties = properties;
    }

    @ApplicationModuleListener
    void on(BuzzReceived event) {
        SimpleMailMessage email = new SimpleMailMessage();
        email.setFrom(properties.notificationSender());
        email.setTo(properties.notificationRecipient());
        email.setSubject("[MaylethOS] ¡Te han mandado un zumbido!");
        email.setText("""
            Alguien te ha mandado un zumbido desde MayChat. Turururu.

            No se guarda ningún dato de quién lo ha enviado.
            """);
        mailSender.send(email);
    }
}
