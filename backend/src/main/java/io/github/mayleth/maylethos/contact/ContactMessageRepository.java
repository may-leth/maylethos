package io.github.mayleth.maylethos.contact;

import org.springframework.data.repository.Repository;

import java.util.Optional;

interface ContactMessageRepository extends Repository<ContactMessage, Long> {

    ContactMessage save(ContactMessage message);

    Optional<ContactMessage> findById(Long id);
}
