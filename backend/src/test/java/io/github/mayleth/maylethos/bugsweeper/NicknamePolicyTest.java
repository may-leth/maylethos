package io.github.mayleth.maylethos.bugsweeper;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.Duration;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class NicknamePolicyTest {

    private final NicknamePolicy policy = new NicknamePolicy(new BugsweeperProperties(
        Duration.ofHours(1), Duration.ofHours(1), 60, 5, List.of("caca", "Bichó")));

    @ParameterizedTest
    @ValueSource(strings = {"caca", "CACA", "may caca", "caca_dev", "dev-caca", "bicho", "BICHO"})
    void isBlocked_nicknameWithABlockedWord_returnsTrue(String nickname) {
        assertThat(policy.isBlocked(nickname)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"may_dev", "Cacahuete", "bichito", "pato 42"})
    void isBlocked_nicknameWithoutBlockedWords_returnsFalse(String nickname) {
        assertThat(policy.isBlocked(nickname)).isFalse();
    }

    @Test
    void key_anyLetterCase_returnsTheSameKey() {
        assertThat(policy.key("May_Dev")).isEqualTo(policy.key("may_dev")).isEqualTo("may_dev");
    }

    @Test
    void key_accentsAndEnye_areKept() {
        assertThat(policy.key("Peña Ñú")).isEqualTo("peña ñú");
    }
}
