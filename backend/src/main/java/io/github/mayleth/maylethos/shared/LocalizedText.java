package io.github.mayleth.maylethos.shared;

import jakarta.validation.constraints.NotBlank;

public record LocalizedText(@NotBlank String es, @NotBlank String en) {
    public String in(Language language) {
        return switch (language){
            case ES -> es;
            case EN -> en;
        };
    }
}