package io.github.mayleth.maylethos.bugsweeper;

import io.github.mayleth.api.model.BugsweeperRankingEntry;
import io.github.mayleth.api.model.FinishedBugsweeperGame;
import io.github.mayleth.api.model.SavedBugsweeperScore;
import io.github.mayleth.maylethos.shared.RateLimitExceededException;
import io.github.mayleth.maylethos.shared.RateLimiter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BugsweeperServiceTest {

    private static final String CLIENT_IP = "203.0.113.7";
    private static final UUID GAME_ID = UUID.fromString("7f0c1f0e-5c4a-4f1e-9a3b-2d6f8e1c0a11");
    private static final Instant STARTED_AT = Instant.parse("2026-12-15T10:00:00Z");
    private static final Instant NOW = STARTED_AT.plusSeconds(38);
    private static final BugsweeperProperties PROPERTIES = new BugsweeperProperties(
        Duration.ofHours(1), Duration.ofHours(1), 60, 5, List.of("caca"));

    @Mock
    private GameStore games;

    @Mock
    private BugsweeperScoreRepository scores;

    @Mock
    private RateLimiter rateLimiter;

    private BugsweeperService service;

    @BeforeEach
    void setUp() {
        service = new BugsweeperService(games, scores, new NicknamePolicy(PROPERTIES), rateLimiter, PROPERTIES,
            Clock.fixed(NOW, ZoneOffset.UTC));
    }

    @Test
    void start_withinLimit_storesTheGameWithItsStartTime() {
        UUID gameId = service.start(CLIENT_IP);

        verify(rateLimiter).acquire("bugsweeper-games", CLIENT_IP, 60, Duration.ofHours(1));
        verify(games).create(gameId, NOW, Duration.ofHours(1));
    }

    @Test
    void start_limitExceeded_doesNotCreateAGame() {
        doThrow(new RateLimitExceededException(Duration.ofMinutes(10)))
            .when(rateLimiter).acquire(anyString(), anyString(), anyInt(), any());

        assertThatThrownBy(() -> service.start(CLIENT_IP)).isInstanceOf(RateLimitExceededException.class);

        verifyNoInteractions(games);
    }

    @Test
    void finish_unknownGame_throwsGameNotFound() {
        when(games.startedAt(GAME_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.finish(GAME_ID)).isInstanceOf(GameNotFoundException.class);

        verify(games, never()).finish(any(), anyInt());
    }

    @Test
    void finish_noScoresYet_returnsElapsedSecondsAsNewRecord() {
        when(games.startedAt(GAME_ID)).thenReturn(Optional.of(STARTED_AT));
        when(games.finish(GAME_ID, 38)).thenReturn(true);
        when(scores.findFirstByOrderBySecondsAscAchievedAtAsc()).thenReturn(Optional.empty());

        FinishedBugsweeperGame finished = service.finish(GAME_ID);

        assertThat(finished.getSeconds()).isEqualTo(38);
        assertThat(finished.getNewRecord()).isTrue();
    }

    @Test
    void finish_fasterThanTheRecord_isNewRecord() {
        when(games.startedAt(GAME_ID)).thenReturn(Optional.of(STARTED_AT));
        when(games.finish(GAME_ID, 38)).thenReturn(true);
        BugsweeperScore record = score("pato_dev", 42);
        when(scores.findFirstByOrderBySecondsAscAchievedAtAsc()).thenReturn(Optional.of(record));

        assertThat(service.finish(GAME_ID).getNewRecord()).isTrue();
    }

    @Test
    void finish_sameTimeAsTheRecord_isNotNewRecord() {
        when(games.startedAt(GAME_ID)).thenReturn(Optional.of(STARTED_AT));
        when(games.finish(GAME_ID, 38)).thenReturn(true);
        BugsweeperScore record = score("pato_dev", 38);
        when(scores.findFirstByOrderBySecondsAscAchievedAtAsc()).thenReturn(Optional.of(record));

        assertThat(service.finish(GAME_ID).getNewRecord()).isFalse();
    }

    @Test
    void finish_alreadyFinished_throwsGameState() {
        when(games.startedAt(GAME_ID)).thenReturn(Optional.of(STARTED_AT));
        when(games.finish(GAME_ID, 38)).thenReturn(false);

        assertThatThrownBy(() -> service.finish(GAME_ID))
            .isInstanceOf(GameStateException.class)
            .hasMessage("Game already finished");
    }

    @Test
    void save_limitExceeded_doesNotTouchTheGame() {
        doThrow(new RateLimitExceededException(Duration.ofMinutes(10)))
            .when(rateLimiter).acquire("bugsweeper-scores", CLIENT_IP, 5, Duration.ofHours(1));

        assertThatThrownBy(() -> service.save(GAME_ID, "may_dev", CLIENT_IP))
            .isInstanceOf(RateLimitExceededException.class);

        verifyNoInteractions(games, scores);
    }

    @Test
    void save_blockedNickname_throwsAndDoesNotTouchTheGame() {
        assertThatThrownBy(() -> service.save(GAME_ID, "caca dev", CLIENT_IP))
            .isInstanceOf(BlockedNicknameException.class);

        verifyNoInteractions(games, scores);
    }

    @Test
    void save_unknownGame_throwsGameNotFound() {
        when(games.startedAt(GAME_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.save(GAME_ID, "may_dev", CLIENT_IP))
            .isInstanceOf(GameNotFoundException.class);

        verifyNoInteractions(scores);
    }

    @Test
    void save_unfinishedGame_throwsGameState() {
        when(games.startedAt(GAME_ID)).thenReturn(Optional.of(STARTED_AT));
        when(games.seconds(GAME_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.save(GAME_ID, "may_dev", CLIENT_IP))
            .isInstanceOf(GameStateException.class)
            .hasMessage("Game not finished yet");

        verifyNoInteractions(scores);
    }

    @Test
    void save_alreadySaved_throwsGameState() {
        when(games.startedAt(GAME_ID)).thenReturn(Optional.of(STARTED_AT));
        when(games.seconds(GAME_ID)).thenReturn(Optional.of(38));
        when(games.markSaved(GAME_ID)).thenReturn(false);

        assertThatThrownBy(() -> service.save(GAME_ID, "may_dev", CLIENT_IP))
            .isInstanceOf(GameStateException.class)
            .hasMessage("Score already saved");

        verifyNoInteractions(scores);
    }

    @Test
    void save_betterTime_returnsTheNewTimeAsImproved() {
        givenAFinishedGame();
        when(scores.saveIfBetter("May_Dev", "may_dev", 38)).thenReturn(1);
        BugsweeperScore saved = score("May_Dev", 38);
        when(scores.findByNicknameKey("may_dev")).thenReturn(Optional.of(saved));

        SavedBugsweeperScore result = service.save(GAME_ID, "May_Dev", CLIENT_IP);

        assertThat(result.getNickname()).isEqualTo("May_Dev");
        assertThat(result.getSeconds()).isEqualTo(38);
        assertThat(result.getImproved()).isTrue();
    }

    @Test
    void save_notBetterTime_returnsTheBestTimeNotImproved() {
        givenAFinishedGame();
        when(scores.saveIfBetter("may_dev", "may_dev", 38)).thenReturn(0);
        BugsweeperScore best = score("may_dev", 30);
        when(scores.findByNicknameKey("may_dev")).thenReturn(Optional.of(best));

        SavedBugsweeperScore result = service.save(GAME_ID, "may_dev", CLIENT_IP);

        assertThat(result.getSeconds()).isEqualTo(30);
        assertThat(result.getImproved()).isFalse();
    }

    @Test
    void ranking_someScores_numbersPositionsFromOne() {
        BugsweeperScore first = score("pato_dev", 42);
        BugsweeperScore second = score("may_dev", 51);
        when(scores.findTop10ByOrderBySecondsAscAchievedAtAsc()).thenReturn(List.of(first, second));

        assertThat(service.ranking()).containsExactly(
            new BugsweeperRankingEntry(1, "pato_dev", 42),
            new BugsweeperRankingEntry(2, "may_dev", 51));
    }

    @Test
    void ranking_noScores_returnsAnEmptyList() {
        when(scores.findTop10ByOrderBySecondsAscAchievedAtAsc()).thenReturn(List.of());

        assertThat(service.ranking()).isEmpty();
    }

    private void givenAFinishedGame() {
        when(games.startedAt(GAME_ID)).thenReturn(Optional.of(STARTED_AT));
        when(games.seconds(GAME_ID)).thenReturn(Optional.of(38));
        when(games.markSaved(GAME_ID)).thenReturn(true);
    }

    private static BugsweeperScore score(String nickname, int seconds) {
        BugsweeperScore score = mock(BugsweeperScore.class);
        lenient().when(score.getNickname()).thenReturn(nickname);
        lenient().when(score.getSeconds()).thenReturn(seconds);
        return score;
    }
}
