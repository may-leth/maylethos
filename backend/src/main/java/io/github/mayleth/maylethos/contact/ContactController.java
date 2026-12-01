package io.github.mayleth.maylethos.contact;

import io.github.mayleth.api.ContactApi;
import io.github.mayleth.api.model.ContactRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ContactController implements ContactApi {

    private final ContactService contactService;

    ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @Override
    public ResponseEntity<Void> sendContactMessage(ContactRequest contactRequest) {
        contactService.submit(contactRequest);
        return ResponseEntity.accepted().build();
    }
}
