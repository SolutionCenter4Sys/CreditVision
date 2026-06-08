package br.com.creditvision.domain.port.out;

import java.util.Optional;

public interface CachePort {
    Optional<Integer> getScore(String documentoHash);
    void putScore(String documentoHash, int score, long ttlSeconds);
    void evict(String documentoHash);
}
