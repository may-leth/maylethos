package io.github.mayleth.maylethos.bugsweeper;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
class BugsweeperExceptionHandler {

    @ExceptionHandler(GameNotFoundException.class)
    ProblemDetail handleGameNotFound(GameNotFoundException exception) {
        return problem(HttpStatus.NOT_FOUND, "Game not found", exception);
    }

    @ExceptionHandler(GameStateException.class)
    ProblemDetail handleGameState(GameStateException exception) {
        return problem(HttpStatus.CONFLICT, "Invalid game state", exception);
    }

    @ExceptionHandler(BlockedNicknameException.class)
    ProblemDetail handleBlockedNickname(BlockedNicknameException exception) {
        return problem(HttpStatus.BAD_REQUEST, "Invalid nickname", exception);
    }

    private static ProblemDetail problem(HttpStatus status, String title, RuntimeException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, exception.getMessage());
        problem.setTitle(title);
        return problem;
    }
}
