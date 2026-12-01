package io.github.mayleth.maylethos.profile;

import io.github.mayleth.maylethos.shared.LocalizedText;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.util.List;

@Validated
@ConfigurationProperties("maylethos.profile")
record ProfileProperties(
        @NotBlank String name,
        @Valid @NotNull LocalizedText role,
        @NotEmpty List<@NotBlank String> stack)
{}