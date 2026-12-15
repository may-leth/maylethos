package io.github.mayleth.maylethos.bugsweeper;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

interface BugsweeperScoreRepository extends Repository<BugsweeperScore, Long> {

    List<BugsweeperScore> findTop10ByOrderBySecondsAscAchievedAtAsc();

    Optional<BugsweeperScore> findFirstByOrderBySecondsAscAchievedAtAsc();

    Optional<BugsweeperScore> findByNicknameKey(String nicknameKey);

    @Transactional
    @Modifying
    @Query(value = """
        INSERT INTO bugsweeper_scores (nickname, nickname_key, seconds)
        VALUES (:nickname, :nicknameKey, :seconds)
        ON CONFLICT (nickname_key) DO UPDATE
        SET nickname = EXCLUDED.nickname, seconds = EXCLUDED.seconds, achieved_at = now()
        WHERE bugsweeper_scores.seconds > EXCLUDED.seconds
        """, nativeQuery = true)
    int saveIfBetter(@Param("nickname") String nickname,
                     @Param("nicknameKey") String nicknameKey,
                     @Param("seconds") int seconds);
}
