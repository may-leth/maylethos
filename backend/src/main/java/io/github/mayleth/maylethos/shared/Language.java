package io.github.mayleth.maylethos.shared;

import java.util.List;
import java.util.Locale;

public enum Language {
    ES, EN;

    private static final List<Locale> SUPPORTED = List.of(Locale.of("es"), Locale.of("en"));

    public static Language fromHeader(String acceptLanguage) {
        try {
            Locale match = Locale.lookup(Locale.LanguageRange.parse(acceptLanguage), SUPPORTED);
            return match == null ? ES : valueOf(match.getLanguage().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            return ES;
        }
    }
}