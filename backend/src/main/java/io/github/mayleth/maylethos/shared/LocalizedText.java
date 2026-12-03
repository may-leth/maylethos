package io.github.mayleth.maylethos.shared;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.NotBlank;

@Embeddable
public record LocalizedText(@NotBlank String es, @NotBlank String en) {
    public String in(Language language) {
        return switch (language) {
            case ES -> es;
            case EN -> en;
        };
    }
}