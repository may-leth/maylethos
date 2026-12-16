package io.github.mayleth.maylethos.bugsweeper;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.Immutable;

import java.time.Instant;

@Entity
@Immutable
@Table(name = "bugsweeper_scores")
class BugsweeperScore {
    @Id
    private Long id;

    private String nickname;

    private String nicknameKey;

    private int seconds;

    private Instant achievedAt;

    protected BugsweeperScore() {}

    String getNickname() {
        return nickname;
    }

    int getSeconds() {
        return seconds;
    }
}
