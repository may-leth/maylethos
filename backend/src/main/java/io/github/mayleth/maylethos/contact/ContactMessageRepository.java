package io.github.mayleth.maylethos.contact;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

interface ContactMessageRepository extends Repository<ContactMessage, Long> {

    ContactMessage save(ContactMessage message);

    Optional<ContactMessage> findById(Long id);

    @Transactional
    @Modifying
    @Query(value = "DELETE FROM contact_messages WHERE created_at < now() - make_interval(secs => :retentionSeconds)",
            nativeQuery = true)
    int deleteOlderThan(@Param("retentionSeconds") long retentionSeconds);
}
