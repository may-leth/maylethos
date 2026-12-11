package io.github.mayleth.maylethos.buzz;

import io.github.mayleth.api.BuzzApi;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
class BuzzController implements BuzzApi {
    private final BuzzService buzzService;
    private final HttpServletRequest httpRequest;

    BuzzController(BuzzService buzzService, HttpServletRequest httpRequest) {
        this.buzzService = buzzService;
        this.httpRequest = httpRequest;
    }

    @Override
    public ResponseEntity<Void> sendBuzz() {
        buzzService.buzz(httpRequest.getRemoteAddr());
        return ResponseEntity.accepted().build();
    }
}
