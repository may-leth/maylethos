package io.github.mayleth.maylethos.bugsweeper;

import io.github.mayleth.api.model.BugsweeperRankingEntry;
import io.github.mayleth.api.model.FinishedBugsweeperGame;
import io.github.mayleth.api.model.SavedBugsweeperScore;
import io.github.mayleth.maylethos.shared.RateLimiter;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.IntStream;

@Service
class BugsweeperService {
    private static final String GAMES_SCOPE = "bugsweeper-games";
    private static final String SCORES_SCOPE = "bugsweeper-scores";

    private final GameStore games;
    private final BugsweeperScoreRepository scores;
    private final NicknamePolicy nicknames;
    private final RateLimiter rateLimiter;
    private final BugsweeperProperties properties;
    private final Clock clock;

    BugsweeperService(GameStore games, BugsweeperScoreRepository scores, NicknamePolicy nicknames,
                      RateLimiter rateLimiter, BugsweeperProperties properties, Clock clock) {
        this.games = games;
        this.scores = scores;
        this.nicknames = nicknames;
        this.rateLimiter = rateLimiter;
        this.properties = properties;
        this.clock = clock;
    }

    UUID start(String clientIp) {
        rateLimiter.acquire(GAMES_SCOPE, clientIp, properties.maxGamesPerClient(), properties.clientWindow());
        UUID gameId = UUID.randomUUID();
        games.create(gameId, clock.instant(), properties.gameTtl());
        return gameId;
    }

    FinishedBugsweeperGame finish(UUID gameId) {
        Instant startedAt = games.startedAt(gameId).orElseThrow(() -> new GameNotFoundException(gameId));
        int seconds = (int) Duration.between(startedAt, clock.instant()).toSeconds();
        if (!games.finish(gameId, seconds)) {
            throw new GameStateException("Game already finished");
        }
        boolean newRecord = scores.findFirstByOrderBySecondsAscAchievedAtAsc()
            .map(record -> seconds < record.getSeconds())
            .orElse(true);
        return new FinishedBugsweeperGame(seconds, newRecord);
    }

    SavedBugsweeperScore save(UUID gameId, String nickname, String clientIp) {
        rateLimiter.acquire(SCORES_SCOPE, clientIp, properties.maxScoresPerClient(), properties.clientWindow());
        if (nicknames.isBlocked(nickname)) {
            throw new BlockedNicknameException();
        }
        if (games.startedAt(gameId).isEmpty()) {
            throw new GameNotFoundException(gameId);
        }
        int seconds = games.seconds(gameId).orElseThrow(() -> new GameStateException("Game not finished yet"));
        if (!games.markSaved(gameId)) {
            throw new GameStateException("Score already saved");
        }
        String nicknameKey = nicknames.key(nickname);
        boolean improved = scores.saveIfBetter(nickname, nicknameKey, seconds) == 1;
        BugsweeperScore best = scores.findByNicknameKey(nicknameKey).orElseThrow();
        return new SavedBugsweeperScore(best.getNickname(), best.getSeconds(), improved);
    }

    List<BugsweeperRankingEntry> ranking() {
        List<BugsweeperScore> top = scores.findTop10ByOrderBySecondsAscAchievedAtAsc();
        return IntStream.range(0, top.size())
            .mapToObj(index -> new BugsweeperRankingEntry(
                index + 1, top.get(index).getNickname(), top.get(index).getSeconds()))
            .toList();
    }
}
