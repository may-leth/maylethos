package io.github.mayleth.maylethos.bugsweeper;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;
import java.util.List;

@Validated
@ConfigurationProperties("maylethos.bugsweeper")
record BugsweeperProperties(
    @NotNull Duration gameTtl,
    @NotNull Duration clientWindow,
    @Positive int maxGamesPerClient,
    @Positive int maxScoresPerClient,
    @NotNull List<String> blockedWords
    ) {
}
