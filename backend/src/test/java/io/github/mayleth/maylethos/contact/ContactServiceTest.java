package io.github.mayleth.maylethos.contact;

import io.github.mayleth.api.model.ContactRequest;
import io.github.mayleth.maylethos.shared.RateLimitExceededException;
import io.github.mayleth.maylethos.shared.RateLimiter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ContactServiceTest {

    private static final String CLIENT_IP = "203.0.113.7";
    private static final ContactProperties PROPERTIES = new ContactProperties(3, Duration.ofHours(1),
        "inbox@maylethos.local", "noreply@maylethos.local", Duration.ofDays(30));

    @Mock
    private ContactMessageRepository repository;

    @Mock
    private ApplicationEventPublisher events;

    @Mock
    private RateLimiter rateLimiter;

    private ContactService contactService;

    @BeforeEach
    void setUp() {
        contactService = new ContactService(repository, events, rateLimiter, PROPERTIES);
    }

    @Test
    void submit_honeypotFilled_discardsMessageSilently() {
        ContactRequest request = validRequest().website("https://spam.example");

        contactService.submit(request, CLIENT_IP);

        verifyNoInteractions(repository, events, rateLimiter);
    }

    @Test
    void submit_validMessage_savesMessageAndPublishesEvent() {
        when(repository.save(any())).thenAnswer(invocation -> {
            ContactMessage message = invocation.getArgument(0);
            ReflectionTestUtils.setField(message, "id", 42L);
            return message;
        });

        contactService.submit(validRequest(), CLIENT_IP);

        verify(rateLimiter).acquire("contact", CLIENT_IP, 3, Duration.ofHours(1));
        ArgumentCaptor<ContactMessage> saved = ArgumentCaptor.forClass(ContactMessage.class);
        verify(repository).save(saved.capture());
        assertThat(saved.getValue())
            .usingRecursiveComparison()
            .ignoringFields("id")
            .isEqualTo(new ContactMessage("Ana", "ana@example.com", "Hola", "Me encanta tu portfolio"));
        verify(events).publishEvent(new ContactMessageReceived(42L));
    }

    @Test
    void submit_rateLimitExceeded_neitherSavesNorPublishes() {
        doThrow(new RateLimitExceededException(Duration.ofMinutes(30)))
            .when(rateLimiter).acquire("contact", CLIENT_IP, 3, Duration.ofHours(1));

        assertThatThrownBy(() -> contactService.submit(validRequest(), CLIENT_IP))
            .isInstanceOf(RateLimitExceededException.class);

        verifyNoInteractions(repository, events);
    }

    private static ContactRequest validRequest() {
        return new ContactRequest("Ana", "ana@example.com", "Me encanta tu portfolio").subject("Hola");
    }
}
