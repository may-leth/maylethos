package io.github.mayleth.maylethos.bugsweeper;

class BlockedNicknameException extends RuntimeException {

    BlockedNicknameException() {
        super("This nickname is not allowed");
    }
}
