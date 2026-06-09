package br.com.creditvision.infrastructure.adapter.in.web;

import br.com.creditvision.domain.model.FatorRisco;
import br.com.creditvision.domain.model.ScoreConsulta;
import br.com.creditvision.domain.port.in.ConsultarScoreUseCase;
import br.com.creditvision.infrastructure.adapter.out.jpa.entity.UsuarioEntity;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/credito")
@RequiredArgsConstructor
public class ScoreController {

    private final ConsultarScoreUseCase consultarScoreUseCase;

    // ── Request ───────────────────────────────────────────────────────────────
    public record ScoreRequest(
            @NotBlank(message = "Documento obrigatório")
            @Pattern(regexp = "\\d{11}|\\d{14}", message = "Documento deve ter 11 (CPF) ou 14 (CNPJ) dígitos")
            String documento,

            @NotBlank(message = "Finalidade obrigatória")
            String finalidade,

            String observacao
    ) {}

    // ── Sub-records de enriquecimento ────────────────────────────────────────
    public record FatorRiscoResponse(String nome, String impacto, int peso) {}

    public record CreditoResponse(
            long    limiteAprovado,
            int     prazoMaximoMeses,
            Double  taxaMensalSugerida,
            String  condicao
    ) {}

    public record MonitoramentoResponse(
            int    scoreAtual,
            int    scoreAnterior,
            int    variacao,
            String tendencia,
            List<Map<String, String>> alertas,
            String proximaVerificacao
    ) {}

    public record LgpdResponse(
            boolean scoreExibido,
            String  nota,
            String  nivelRisco,
            boolean apto,
            String  parecerComercial
    ) {}

    public record AnaliseRiscoResponse(
            List<Map<String, String>> protestos,
            Map<String, Object>       acoesJudiciais,
            List<Map<String, String>> restricoesBancarias,
            int    scorePonderado,
            String nivelRiscoGlobal
    ) {}

    // ── Response principal ────────────────────────────────────────────────────
    public record ScoreResponse(
            String protocolo,
            String documentoMask,
            String tipoDocumento,
            Integer score,
            String faixa,
            String corFaixa,
            String recomendacao,
            List<FatorRiscoResponse> fatoresRisco,
            boolean fromCache,
            String finalidade,
            String dataConsulta,
            String explicacaoIA,

            // campos de enriquecimento por finalidade (nullable)
            CreditoResponse    credito,
            MonitoramentoResponse monitoramento,
            LgpdResponse          lgpd,
            AnaliseRiscoResponse  analiseRisco
    ) {}

    // ── Endpoint ──────────────────────────────────────────────────────────────
    @PostMapping("/score")
    public ResponseEntity<ScoreResponse> consultar(
            @RequestBody @Valid ScoreRequest req,
            @AuthenticationPrincipal UsuarioEntity usuario) {

        var command = new ConsultarScoreUseCase.Command(
                req.documento(),
                req.documento().length() == 11 ? "CPF" : "CNPJ",
                req.finalidade(), req.observacao(),
                usuario.getId());

        ScoreConsulta resultado = consultarScoreUseCase.executar(command);
        return ResponseEntity.ok(enriquecer(resultado));
    }

    // ── Mapeamento + enriquecimento por finalidade ────────────────────────────
    private ScoreResponse enriquecer(ScoreConsulta c) {
        var fatores = c.fatoresRisco().stream()
                .map(f -> new FatorRiscoResponse(f.nome(), f.impacto(), f.peso()))
                .toList();

        int score  = c.score();
        String fin = c.finalidade();
        String doc = c.documentoMask();

        CreditoResponse      credito      = null;
        MonitoramentoResponse monitoramento = null;
        LgpdResponse          lgpd         = null;
        AnaliseRiscoResponse  analiseRisco = null;
        Integer               scoreExibido = score;

        switch (fin) {
            case "CONCESSAO_CREDITO" -> {
                long limite = score >= 800 ? 50000 : score >= 700 ? 25000 : score >= 500 ? 8000 : score >= 400 ? 2000 : 0;
                int  prazo  = score >= 800 ? 60    : score >= 700 ? 48    : score >= 500 ? 24   : score >= 400 ? 12   : 0;
                Double taxa;
                if      (score >= 800) taxa = 1.2;
                else if (score >= 700) taxa = 1.8;
                else if (score >= 500) taxa = 3.5;
                else if (score >= 400) taxa = 6.9;
                else                   taxa = null;
                String cond = limite == 0 ? "NEGADO" : score >= 700 ? "APROVADO" : "CONDICIONAL";
                credito = new CreditoResponse(limite, prazo, taxa, cond);
            }
            case "MONITORAMENTO" -> {
                int seed   = doc.chars().filter(Character::isDigit).map(ch -> ch - '0').sum();
                int delta  = seed % 5 == 0 ? -45 : seed % 3 == 0 ? 28 : seed % 2 == 0 ? -12 : 7;
                int antes  = Math.max(0, Math.min(1000, score - delta));
                String tend = delta > 0 ? "MELHORA" : delta < 0 ? "PIORA" : "ESTAVEL";
                String sev  = delta < -30 ? "ALTA" : delta < 0 ? "MEDIA" : "INFO";
                String tipo = delta < -30 ? "QUEDA_ACENTUADA" : delta < 0 ? "QUEDA_LEVE" : "EVOLUCAO_POSITIVA";
                String desc = delta < 0
                        ? "Score caiu %d pontos desde a última verificação.".formatted(Math.abs(delta))
                        : "Score melhorou %d pontos.".formatted(delta);
                monitoramento = new MonitoramentoResponse(
                        score, antes, delta, tend,
                        List.of(Map.of("tipo", tipo, "descricao", desc, "severidade", sev)),
                        java.time.LocalDateTime.now().plusDays(30).toString());
            }
            case "PARCERIA_COMERCIAL" -> {
                String nivel   = score >= 700 ? "BAIXO" : score >= 500 ? "MÉDIO" : "ALTO";
                String parecer = score >= 700 ? "Empresa/pessoa apta para parceria comercial."
                               : score >= 500 ? "Parceria viável com cláusulas de garantia."
                               : "Parceria não recomendada no momento.";
                lgpd = new LgpdResponse(false,
                        "Conforme LGPD Art. 12, o score numérico exato não é compartilhado para esta finalidade.",
                        nivel, score >= 600, parecer);
                scoreExibido = null; // Oculta score por LGPD
            }
            case "ANALISE_RISCO" -> {
                int seed = doc.chars().filter(Character::isDigit).map(ch -> ch - '0').sum();
                var protestos = score < 600
                        ? List.of(Map.of("valor", String.valueOf((seed * 137L) % 9000 + 1000),
                                         "cartorio", "Cartório de Protestos de SP", "data", "2024-08-10"))
                        : List.<Map<String, String>>of();
                int acoes  = score < 500 ? seed % 4 + 1 : 0;
                int ativas = score < 450 ? seed % 3 + 1 : 0;
                analiseRisco = new AnaliseRiscoResponse(
                        protestos,
                        Map.of("total", acoes, "ativas", ativas,
                               "tipo", score < 500 ? "Execução de Título Extrajudicial" : ""),
                        score < 550
                                ? List.of(Map.of("banco", "Banco XYZ", "tipo", "Cheque sem Fundo", "data", "2025-01-15"))
                                : List.of(),
                        Math.max(0, score - (score < 600 ? 40 : 0)),
                        score >= 700 ? "BAIXO" : score >= 500 ? "MÉDIO" : score >= 350 ? "ALTO" : "CRÍTICO"
                );
            }
            default -> {
                long limite = score >= 800 ? 50000 : score >= 700 ? 25000 : score >= 500 ? 8000 : 0;
                credito = new CreditoResponse(limite, 24, 2.5, score >= 700 ? "APROVADO" : "CONDICIONAL");
            }
        }

        return new ScoreResponse(
                c.protocolo(), c.documentoMask(), c.tipoDocumento(),
                scoreExibido,
                c.faixa().name(), c.faixa().corFaixa, c.recomendacao(),
                fatores, c.fromCache(), fin,
                c.dataConsulta().atOffset(ZoneOffset.UTC).toString(),
                c.explicacaoIA(),
                credito, monitoramento, lgpd, analiseRisco
        );
    }
}
