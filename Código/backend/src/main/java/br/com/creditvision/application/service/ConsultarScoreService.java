package br.com.creditvision.application.service;

import br.com.creditvision.domain.model.FatorRisco;
import br.com.creditvision.domain.model.ScoreConsulta;
import br.com.creditvision.domain.model.ScoreFaixa;
import br.com.creditvision.domain.port.in.ConsultarScoreUseCase;
import br.com.creditvision.domain.port.out.BureauPort;
import br.com.creditvision.domain.port.out.CachePort;
import br.com.creditvision.domain.port.out.ScoreRepositoryPort;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ConsultarScoreService implements ConsultarScoreUseCase {

    private final BureauPort         bureauPort;
    private final CachePort          cachePort;
    private final ScoreRepositoryPort repository;

    private static final long CACHE_TTL_SECONDS = 3600; // 1 hora

    @Override
    @Transactional
    public ScoreConsulta executar(Command command) {
        String docLimpo = command.documento().replaceAll("\\D", "");
        String hash     = sha256(docLimpo);
        String mask     = ScoreConsulta.mascarar(docLimpo);

        // Tenta cache primeiro
        var cached = cachePort.getScore(hash);
        if (cached.isPresent()) {
            log.info("Cache HIT para documento mascarado: {}", mask);
            var faixa = ScoreFaixa.fromScore(cached.get());
            return buildAndSave(command, docLimpo, hash, mask, cached.get(), faixa,
                    List.of(), true);
        }

        // Chama bureau (mock em demo)
        log.info("Cache MISS — consultando bureau para: {}", mask);
        var bureauResp = bureauPort.consultar(docLimpo, command.tipoDocumento());

        // Salva no cache
        cachePort.putScore(hash, bureauResp.score(), CACHE_TTL_SECONDS);

        var faixa = ScoreFaixa.fromScore(bureauResp.score());
        return buildAndSave(command, docLimpo, hash, mask, bureauResp.score(), faixa,
                bureauResp.fatoresRisco(), false);
    }

    private ScoreConsulta buildAndSave(Command cmd, String doc, String hash, String mask,
                                       int score, ScoreFaixa faixa,
                                       List<FatorRisco> fatores, boolean fromCache) {
        var consulta = new ScoreConsulta(
                UUID.randomUUID(),
                "PROT-" + System.currentTimeMillis(),
                hash, mask,
                doc.length() == 11 ? "CPF" : "CNPJ",
                score, faixa, faixa.recomendacao,
                fatores, fromCache,
                cmd.finalidade(), cmd.observacao(),
                cmd.usuarioId(),
                LocalDateTime.now()
        );
        return repository.salvar(consulta);
    }

    private String sha256(String input) {
        try {
            var digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 não disponível", e);
        }
    }
}
