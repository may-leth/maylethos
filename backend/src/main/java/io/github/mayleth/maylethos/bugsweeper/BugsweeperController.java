package io.github.mayleth.maylethos.bugsweeper;

import io.github.mayleth.api.BugsweeperApi;
import io.github.mayleth.api.model.BugsweeperGame;
import io.github.mayleth.api.model.BugsweeperRankingEntry;
import io.github.mayleth.api.model.BugsweeperScoreRequest;
import io.github.mayleth.api.model.FinishedBugsweeperGame;
import io.github.mayleth.api.model.SavedBugsweeperScore;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
class BugsweeperController implements BugsweeperApi {
    private final BugsweeperService bugsweeperService;
    private final HttpServletRequest httpRequest;

    BugsweeperController(BugsweeperService bugsweeperService, HttpServletRequest httpRequest) {
        this.bugsweeperService = bugsweeperService;
        this.httpRequest = httpRequest;
    }

    @Override
    public ResponseEntity<BugsweeperGame> startBugsweeperGame() {
        UUID gameId = bugsweeperService.start(httpRequest.getRemoteAddr());
        return ResponseEntity.status(HttpStatus.CREATED).body(new BugsweeperGame(gameId));
    }

    @Override
    public ResponseEntity<FinishedBugsweeperGame> finishBugsweeperGame(UUID gameId) {
        return ResponseEntity.ok(bugsweeperService.finish(gameId));
    }

    @Override
    public ResponseEntity<SavedBugsweeperScore> saveBugsweeperScore(UUID gameId,
                                                                    BugsweeperScoreRequest scoreRequest) {
        SavedBugsweeperScore saved = bugsweeperService.save(gameId, scoreRequest.getNickname(),
            httpRequest.getRemoteAddr());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @Override
    public ResponseEntity<List<BugsweeperRankingEntry>> getBugsweeperRanking() {
        return ResponseEntity.ok(bugsweeperService.ranking());
    }
}
