package io.github.mayleth.maylethos.contact;

import io.github.mayleth.api.ContactApi;
import io.github.mayleth.api.model.ContactRequest;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ContactController implements ContactApi {

    private final ContactService contactService;
    private final HttpServletRequest httpRequest;

    ContactController(ContactService contactService, HttpServletRequest httpRequest) {
        this.contactService = contactService;
        this.httpRequest = httpRequest;
    }

    @Override
    public ResponseEntity<Void> sendContactMessage(ContactRequest contactRequest) {
        contactService.submit(contactRequest, httpRequest.getRemoteAddr());
        return ResponseEntity.accepted().build();
    }
}
