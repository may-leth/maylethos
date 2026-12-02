package io.github.mayleth.maylethos.contact;

import io.github.mayleth.maylethos.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class ContactRetentionJobIntegrationTest {

    @Autowired
    private ContactRetentionJob retentionJob;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void deleteMessages() {
        jdbcTemplate.update("DELETE FROM contact_messages");
    }

    @Test
    void deleteExpiredMessages_oldAndRecentMessages_deletesOnlyExpiredOnes() {
        insertMessageReceivedDaysAgo("Antiguo", 31);
        insertMessageReceivedDaysAgo("Reciente", 29);

        retentionJob.deleteExpiredMessages();

        assertThat(remainingSenders()).containsExactly("Reciente");
    }

    private void insertMessageReceivedDaysAgo(String name, int days) {
        jdbcTemplate.update("""
                INSERT INTO contact_messages (name, email, message, created_at)
                VALUES (?, 'someone@example.com', 'Un mensaje de prueba', now() - make_interval(days => ?))
                """, name, days);
    }

    private List<String> remainingSenders() {
        return jdbcTemplate.queryForList("SELECT name FROM contact_messages", String.class);
    }
}
