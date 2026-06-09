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

    private final BureauPort          bureauPort;
    private final CachePort           cachePort;
    private final ScoreRepositoryPort repository;

    private static final long CACHE_TTL_SECONDS = 3600;

    @Override
    @Transactional
    public ScoreConsulta executar(Command command) {
        String docLimpo = command.documento().replaceAll("\\D", "");
        String hash     = sha256(docLimpo);
        String mask     = ScoreConsulta.mascarar(docLimpo);

        var cached = cachePort.getScore(hash);
        if (cached.isPresent()) {
            log.info("Cache HIT para documento mascarado: {}", mask);
            var faixa = ScoreFaixa.fromScore(cached.get());
            return buildAndSave(command, docLimpo, hash, mask, cached.get(), faixa, List.of(), true);
        }

        log.info("Cache MISS — consultando bureau para: {}", mask);
        var bureauResp = bureauPort.consultar(docLimpo, command.tipoDocumento());
        cachePort.putScore(hash, bureauResp.score(), CACHE_TTL_SECONDS);

        var faixa = ScoreFaixa.fromScore(bureauResp.score());
        return buildAndSave(command, docLimpo, hash, mask, bureauResp.score(), faixa,
                bureauResp.fatoresRisco(), false);
    }

    private ScoreConsulta buildAndSave(Command cmd, String doc, String hash, String mask,
                                       int score, ScoreFaixa faixa,
                                       List<FatorRisco> fatores, boolean fromCache) {
        String fin        = cmd.finalidade() != null ? cmd.finalidade() : "CONCESSAO_CREDITO";
        String explicacao = gerarExplicacaoIA(score, faixa, fin, fatores);

        var consulta = new ScoreConsulta(
                UUID.randomUUID(),
                "PROT-" + System.currentTimeMillis(),
                hash, mask,
                doc.length() == 11 ? "CPF" : "CNPJ",
                score, faixa, faixa.recomendacao,
                fatores, fromCache,
                fin, cmd.observacao(),
                explicacao,
                cmd.usuarioId(),
                LocalDateTime.now()
        );
        return repository.salvar(consulta);
    }

    // ── Explicação IA em linguagem natural ─────────────────────────────────────

    private String gerarExplicacaoIA(int score, ScoreFaixa faixa, String finalidade, List<FatorRisco> fatores) {
        String nome  = faixa.name().toLowerCase().replace("_", " ");
        boolean temHistoricoPositivo = fatores.stream()
                .anyMatch(f -> f.nome().contains("pagamento") && "ALTO".equals(f.impacto()));
        boolean temEndividamento     = fatores.stream()
                .anyMatch(f -> f.nome().contains("endividamento") && "ALTO".equals(f.impacto()));

        return switch (finalidade) {
            case "CONCESSAO_CREDITO" -> score >= 700
                    ? "O perfil de crédito apresenta score %d pontos, classificado como %s. %sA análise aponta baixo risco de inadimplência, tornando este cliente elegível para linhas de crédito sem restrições. Recomenda-se aprovação com condições padrão de mercado."
                        .formatted(score, nome, temHistoricoPositivo ? "O histórico de pagamentos é o principal indicador positivo, demonstrando consistência financeira. " : "")
                    : score >= 500
                    ? "Score de %d pontos indica perfil %s, com capacidade de crédito moderada. %sSugere-se aprovação condicional com garantias adicionais e limite reduzido."
                        .formatted(score, nome, temEndividamento ? "O nível de endividamento atual merece atenção. " : "")
                    : "Score de %d pontos classifica este perfil como %s. Foram identificados indicadores de risco elevado. A concessão de crédito não é recomendada no momento. Reavaliação indicada após 6 meses com regularização das pendências."
                        .formatted(score, nome);

            case "MONITORAMENTO" -> score >= 700
                    ? "Monitoramento contínuo confirma estabilidade do perfil. Score de %d pontos mantém-se na faixa %s. Nenhuma intervenção necessária. Próxima revisão recomendada em 30 dias.".formatted(score, nome)
                    : score >= 500
                    ? "Atenção: perfil com %d pontos na faixa %s requer monitoramento quinzenal. Acionar cliente em caso de nova queda.".formatted(score, nome)
                    : "Alerta crítico: score %d na faixa %s indica deterioração significativa. Contato imediato recomendado para renegociação ou cobrança preventiva.".formatted(score, nome);

            case "PARCERIA_COMERCIAL" -> score >= 700
                    ? "Perfil avaliado como apto para parceria comercial. Indicadores financeiros demonstram solidez e confiabilidade. Parceria recomendada sem cláusulas restritivas."
                    : score >= 500
                    ? "Perfil com aptidão moderada para parceria. Recomenda-se cláusulas de revisão semestral e garantias contratuais."
                    : "Perfil inapto para parceria comercial no momento. Instabilidade financeira representa risco ao negócio.";

            case "ANALISE_RISCO" -> score >= 700
                    ? "Análise de risco aponta perfil de baixo risco global. Score %d pts, sem protestos ou restrições bancárias identificadas. Exposição segura nos limites operacionais padrão.".formatted(score)
                    : score >= 500
                    ? "Risco moderado identificado. Score %d pts. Recomenda-se limitar exposição e solicitar garantias reais antes de operações de valor relevante.".formatted(score)
                    : "Risco elevado/crítico. Score %d pts com múltiplos indicadores negativos. Operação não recomendada sem garantias robustas e análise jurídica prévia.".formatted(score);

            default -> gerarExplicacaoIA(score, faixa, "CONCESSAO_CREDITO", fatores);
        };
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
