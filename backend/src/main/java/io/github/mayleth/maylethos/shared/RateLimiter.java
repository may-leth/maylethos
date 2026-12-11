package io.github.mayleth.maylethos.shared;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.RedisScript;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.HexFormat;
import java.util.List;

@Component
public class RateLimiter {

    @SuppressWarnings("rawtypes")
    private static final RedisScript<List> COUNT_AND_EXPIRE = RedisScript.of("""
        local count = redis.call('INCR', KEYS[1])
        if count == 1 then
            redis.call('EXPIRE', KEYS[1], ARGV[1])
        end
        return {count, redis.call('TTL', KEYS[1])}
        """, List.class);

    private final StringRedisTemplate redis;

    public RateLimiter(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public void acquire(String scope, String identifier, int maxRequests, Duration window) {
        String key = scope + ":rate:" + hash(identifier);
        List<?> result = redis.execute(COUNT_AND_EXPIRE, List.of(key), String.valueOf(window.toSeconds()));
        long count = (Long) result.get(0);
        long secondsLeft = (Long) result.get(1);
        if (count > maxRequests) {
            throw new RateLimitExceededException(Duration.ofSeconds(secondsLeft));
        }
    }

    private static String hash(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is not available", exception);
        }
    }
}
