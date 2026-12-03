package io.github.mayleth.maylethos.contact;

import java.time.Duration;

class ContactRateLimitExceededException extends RuntimeException {
    private final Duration retryAfter;

    ContactRateLimitExceededException(Duration retryAfter) {
        super("Too many contact messages");
        this.retryAfter = retryAfter;
    }

    Duration getRetryAfter() {
        return retryAfter;
    }
}
