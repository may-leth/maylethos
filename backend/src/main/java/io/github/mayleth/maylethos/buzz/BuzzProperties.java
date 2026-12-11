package io.github.mayleth.maylethos.buzz;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Validated
@ConfigurationProperties("maylethos.buzz")
record BuzzProperties(
    @Positive int maxPerClient,
    @NotNull Duration clientWindow,
    @Positive int maxPerDay,
    @NotBlank @Email String notificationRecipient,
    @NotBlank @Email String notificationSender) {
}
