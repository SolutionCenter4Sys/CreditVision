package br.com.creditvision.infrastructure.adapter.out.redis;

import br.com.creditvision.domain.port.out.CachePort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Optional;

@Slf4j
@Component
@RequiredArgsConstructor
public class RedisCacheAdapter implements CachePort {

    private static final String PREFIX = "cv:score:";
    private final StringRedisTemplate redis;

    @Override
    public Optional<Integer> getScore(String documentoHash) {
        try {
            String val = redis.opsForValue().get(PREFIX + documentoHash);
            return val != null ? Optional.of(Integer.parseInt(val)) : Optional.empty();
        } catch (Exception e) {
            log.warn("Redis indisponível para GET — fallback ao bureau: {}", e.getMessage());
            return Optional.empty();
        }
    }

    @Override
    public void putScore(String documentoHash, int score, long ttlSeconds) {
        try {
            redis.opsForValue().set(PREFIX + documentoHash, String.valueOf(score),
                    Duration.ofSeconds(ttlSeconds));
        } catch (Exception e) {
            log.warn("Redis indisponível para SET — continuando sem cache: {}", e.getMessage());
        }
    }

    @Override
    public void evict(String documentoHash) {
        try {
            redis.delete(PREFIX + documentoHash);
        } catch (Exception e) {
            log.warn("Redis indisponível para DELETE: {}", e.getMessage());
        }
    }
}
