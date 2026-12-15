package io.github.mayleth.maylethos.bugsweeper;

import java.util.UUID;

class GameNotFoundException extends RuntimeException {
   GameNotFoundException(UUID gameId) {
        super("Game '%s' not found or expired".formatted(gameId));
    }
}
