package br.com.creditvision.infrastructure.adapter.out.redis;

import br.com.creditvision.domain.port.out.CachePort;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Implementação em memória de CachePort.
 * Substitui Redis para execução local sem infraestrutura adicional.
 * Cache expira conforme TTL configurado em cada entrada.
 */
@Slf4j
@Component
public class RedisCacheAdapter implements CachePort {

    private record Entry(int score, Instant expiresAt) {}

    private final Map<String, Entry> store = new ConcurrentHashMap<>();

    @Override
    public Optional<Integer> getScore(String documentoHash) {
        var entry = store.get(documentoHash);
        if (entry == null) return Optional.empty();
        if (Instant.now().isAfter(entry.expiresAt())) {
            store.remove(documentoHash);
            log.debug("[CACHE] Entrada expirada para hash: {}...", documentoHash.substring(0, 8));
            return Optional.empty();
        }
        log.debug("[CACHE HIT] hash: {}...", documentoHash.substring(0, 8));
        return Optional.of(entry.score());
    }

    @Override
    public void putScore(String documentoHash, int score, long ttlSeconds) {
        store.put(documentoHash, new Entry(score, Instant.now().plusSeconds(ttlSeconds)));
        log.debug("[CACHE SET] hash: {}... TTL: {}s", documentoHash.substring(0, 8), ttlSeconds);
    }

    @Override
    public void evict(String documentoHash) {
        store.remove(documentoHash);
    }
}
