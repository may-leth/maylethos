package io.github.mayleth.maylethos.contact;

import org.springframework.data.repository.Repository;

interface ContactMessageRepository extends Repository<ContactMessage, Long> {

    ContactMessage save(ContactMessage message);
}
