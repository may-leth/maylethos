package io.github.mayleth.maylethos.shared;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

class LocalizedTextTest {
    private final LocalizedText greeting = new LocalizedText("Hola", "Hello");

    @ParameterizedTest(name = "{0} -> {1}")
    @CsvSource({"ES, Hola", "EN, Hello"})
    void in_requestedLanguage_returnsTextInThatLanguage(Language language, String expected) {
        assertThat(greeting.in(language)).isEqualTo(expected);
    }
}
