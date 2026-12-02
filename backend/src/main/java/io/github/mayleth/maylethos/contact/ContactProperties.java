package io.github.mayleth.maylethos.contact;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Validated
@ConfigurationProperties("maylethos.contact")
record ContactProperties(
    @Positive int maxMessagesPerWindow,
    @NotNull Duration rateLimitWindow,
    @NotBlank @Email String notificationRecipient,
    @NotBlank @Email String notificationSender,
    @NotNull Duration retention) {
}
