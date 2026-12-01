package io.github.mayleth.maylethos.shared;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

class LanguageTest {

    @ParameterizedTest(name = "\"{0}\" -> {1}")
    @CsvSource({
            "es, ES",
            "en, EN",
            "'es-ES,es;q=0.9', ES",
            "'en-US,en;q=0.9,es;q=0.8', EN",
            "'fr-FR,en;q=0.5', EN",
            "fr, ES",
            "'es;q=oops', ES",
            "'en;q=2', ES"
    })
    void fromHeader_anyAcceptLanguageHeader_resolvesSupportedLanguage(String header, Language expected) {
        assertThat(Language.fromHeader(header)).isEqualTo(expected);
    }
}