package io.github.mayleth.maylethos.bugsweeper;

import org.springframework.data.redis.core.HashOperations;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Component
class GameStore {
    private static final String STARTED_AT = "startedAt";
    private static final String SECONDS = "seconds";
    private static final String SAVED = "saved";

    private final StringRedisTemplate redis;
    private final HashOperations<String, String, String> hash;

    GameStore(StringRedisTemplate redis) {
        this.redis = redis;
        this.hash = redis.opsForHash();
    }

    void create(UUID gameId, Instant startedAt, Duration ttl) {
        String key = key(gameId);
        hash.put(key, STARTED_AT, String.valueOf(startedAt.toEpochMilli()));
        redis.expire(key, ttl);
    }

    Optional<Instant> startedAt(UUID gameId) {
        return field(gameId, STARTED_AT).map(millis -> Instant.ofEpochMilli(Long.parseLong(millis)));
    }

    Optional<Integer> seconds(UUID gameId) {
        return field(gameId, SECONDS).map(Integer::valueOf);
    }

    boolean finish(UUID gameId, int seconds) {
        return hash.putIfAbsent(key(gameId), SECONDS, String.valueOf(seconds));
    }

    boolean markSaved(UUID gameId) {
        return hash.putIfAbsent(key(gameId), SAVED, "true");
    }

    private Optional<String> field(UUID gameId, String field) {
        return Optional.ofNullable(hash.get(key(gameId), field));
    }

    private static String key(UUID gameId) {
        return "bugsweeper:game:" + gameId;
    }
}
