package io.github.mayleth.maylethos.contact;

import io.github.mayleth.api.model.ContactRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ContactServiceTest {

    @Mock
    private ContactMessageRepository repository;

    @Mock
    private ApplicationEventPublisher events;

    @InjectMocks
    private ContactService contactService;

    @Test
    void submit_honeypotFilled_discardsMessageSilently() {
        ContactRequest request = validRequest().website("https://spam.example");

        contactService.submit(request);

        verifyNoInteractions(repository, events);
    }

    @Test
    void submit_validMessage_savesMessageAndPublishesEvent() {
        when(repository.save(any())).thenAnswer(invocation -> {
            ContactMessage message = invocation.getArgument(0);
            ReflectionTestUtils.setField(message, "id", 42L);
            return message;
        });

        contactService.submit(validRequest());

        ArgumentCaptor<ContactMessage> saved = ArgumentCaptor.forClass(ContactMessage.class);
        verify(repository).save(saved.capture());
        assertThat(saved.getValue())
            .usingRecursiveComparison()
            .ignoringFields("id")
            .isEqualTo(new ContactMessage("Ana", "ana@example.com", "Hola", "Me encanta tu portfolio"));
        verify(events).publishEvent(new ContactMessageReceived(42L));
    }

    private static ContactRequest validRequest() {
        return new ContactRequest("Ana", "ana@example.com", "Me encanta tu portfolio").subject("Hola");
    }
}
