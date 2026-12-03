package io.github.mayleth.maylethos.contact;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
class ContactExceptionHandler {
    @ExceptionHandler(ContactRateLimitExceededException.class)
    ResponseEntity<ProblemDetail> handleRateLimitExceeded(ContactRateLimitExceededException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.TOO_MANY_REQUESTS,
            "Too many messages from this client. Try again later.");
        problem.setTitle("Too many request");
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
            .header(HttpHeaders.RETRY_AFTER, String.valueOf(exception.getRetryAfter().toSeconds()))
            .body(problem);
    }
}
