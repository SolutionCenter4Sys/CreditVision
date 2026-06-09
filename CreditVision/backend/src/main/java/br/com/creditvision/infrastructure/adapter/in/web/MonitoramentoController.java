package br.com.creditvision.infrastructure.adapter.in.web;

import br.com.creditvision.domain.model.ScoreFaixa;
import br.com.creditvision.infrastructure.adapter.out.jpa.entity.MonitoramentoEntity;
import br.com.creditvision.infrastructure.adapter.out.jpa.entity.UsuarioEntity;
import br.com.creditvision.infrastructure.adapter.out.jpa.repository.MonitoramentoJpaRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/v1/monitoramentos")
@RequiredArgsConstructor
public class MonitoramentoController {

    private final MonitoramentoJpaRepository repo;

    // ── Records de entrada/saída ──────────────────────────────────────────────

    public record CriarMonitoramentoRequest(
            @NotBlank(message = "Documento obrigatório")
            @Pattern(regexp = "\\d{11}|\\d{14}", message = "CPF (11) ou CNPJ (14) dígitos sem formatação")
            String documento,

            @NotNull(message = "Threshold obrigatório")
            @Min(value = 300, message = "Threshold mínimo: 300")
            @Max(value = 900, message = "Threshold máximo: 900")
            Integer threshold,

            @NotBlank(message = "E-mail de alerta obrigatório")
            @Email(message = "E-mail inválido")
            String emailAlerta
    ) {}

    public record MonitoramentoResponse(
            String  id,
            String  documentoMask,
            String  tipoDocumento,
            int     threshold,
            String  emailAlerta,
            String  status,
            Integer ultimoScore,
            String  ultimaFaixa,
            String  corFaixa,
            String  ultimoAlerta,
            String  criadoEm
    ) {}

    public record VerificacaoResponse(
            String  id,
            String  documentoMask,
            int     scoreAnterior,
            int     scoreAtual,
            int     variacao,
            String  tendencia,
            String  faixa,
            String  corFaixa,
            String  status,
            String  alerta,
            String  verificadoEm
    ) {}

    // ── GET /api/v1/monitoramentos ────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<List<MonitoramentoResponse>> listar(
            @AuthenticationPrincipal UsuarioEntity usuario) {

        boolean isAdmin = "ADMIN".equals(usuario.getPerfil());
        List<MonitoramentoEntity> lista = isAdmin
                ? repo.findByAtivoTrueOrderByCreatedAtDesc()
                : repo.findByUsuarioIdAndAtivoTrueOrderByCreatedAtDesc(usuario.getId());

        return ResponseEntity.ok(lista.stream().map(this::toResponse).toList());
    }

    // ── GET /api/v1/monitoramentos/{id} ───────────────────────────────────────

    @GetMapping("/{id}")
    public ResponseEntity<MonitoramentoResponse> buscar(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioEntity usuario) {

        boolean isAdmin = "ADMIN".equals(usuario.getPerfil());
        var entity = isAdmin
                ? repo.findById(id)
                : repo.findByIdAndUsuarioId(id, usuario.getId());

        return entity.filter(e -> Boolean.TRUE.equals(e.getAtivo()))
                .map(e -> ResponseEntity.ok(toResponse(e)))
                .orElse(ResponseEntity.notFound().build());
    }

    // ── POST /api/v1/monitoramentos ───────────────────────────────────────────

    @PostMapping
    @Transactional
    public ResponseEntity<?> criar(
            @RequestBody @Valid CriarMonitoramentoRequest req,
            @AuthenticationPrincipal UsuarioEntity usuario) {

        String doc  = req.documento().replaceAll("\\D", "");
        String hash = sha256(doc);
        String mask = mascarar(doc);
        String tipo = doc.length() == 11 ? "CPF" : "CNPJ";

        if (repo.existsByDocumentoHashAndAtivoTrue(hash)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message",
                            "Documento " + mask + " já possui monitoramento ativo."));
        }

        // Score base determinístico (mesmo algoritmo do MockBureauAdapter)
        int scoreBase = scoreDeDocumento(doc);
        ScoreFaixa faixa = ScoreFaixa.fromScore(scoreBase);

        var entity = MonitoramentoEntity.builder()
                .documentoHash(hash)
                .documentoMask(mask)
                .tipoDocumento(tipo)
                .threshold(req.threshold())
                .emailAlerta(req.emailAlerta())
                .status(scoreBase <= req.threshold() ? "EM_ALERTA" : "MONITORANDO")
                .ultimoScore(scoreBase)
                .usuarioId(usuario.getId())
                .ativo(true)
                .createdAt(LocalDateTime.now())
                .build();

        var saved = repo.save(entity);
        log.info("[MONITORAMENTO] Criado {} | {} | score base={} | threshold={}",
                mask, tipo, scoreBase, req.threshold());

        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    // ── DELETE /api/v1/monitoramentos/{id} ────────────────────────────────────

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Void> remover(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioEntity usuario) {

        boolean isAdmin = "ADMIN".equals(usuario.getPerfil());
        var entity = isAdmin
                ? repo.findById(id)
                : repo.findByIdAndUsuarioId(id, usuario.getId());

        if (entity.isEmpty() || !Boolean.TRUE.equals(entity.get().getAtivo())) {
            return ResponseEntity.notFound().build();
        }

        repo.desativar(id);
        log.info("[MONITORAMENTO] Desativado: {}", id);
        return ResponseEntity.noContent().build();
    }

    // ── POST /api/v1/monitoramentos/{id}/verificar ────────────────────────────

    /**
     * Simula nova consulta ao bureau e detecta variação de score.
     * Como o documento original não é armazenado (apenas hash), a variação
     * é gerada de forma determinística com seed = hash + hora atual truncada (hora cheia).
     * Isso garante que múltiplas chamadas na mesma hora retornem o mesmo resultado,
     * e que scores diferentes apareçam a cada hora — comportamento realista para demo.
     */
    @PostMapping("/{id}/verificar")
    @Transactional
    public ResponseEntity<?> verificar(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioEntity usuario) {

        boolean isAdmin = "ADMIN".equals(usuario.getPerfil());
        var opt = isAdmin
                ? repo.findById(id)
                : repo.findByIdAndUsuarioId(id, usuario.getId());

        if (opt.isEmpty() || !Boolean.TRUE.equals(opt.get().getAtivo())) {
            return ResponseEntity.notFound().build();
        }

        MonitoramentoEntity m = opt.get();
        int scoreAntes = m.getUltimoScore() != null ? m.getUltimoScore() : 500;

        // Variação determinística: seed = hash[0..7] + hora truncada (hh:00)
        int scoreNovo = simularNovoScore(scoreAntes, m.getDocumentoHash());
        int variacao  = scoreNovo - scoreAntes;
        String tend   = variacao > 5  ? "MELHORA"
                      : variacao < -5 ? "PIORA"
                      :                 "ESTAVEL";

        ScoreFaixa faixa = ScoreFaixa.fromScore(scoreNovo);

        m.setUltimoScore(scoreNovo);
        m.setUltimoAlerta(LocalDateTime.now());

        String alerta = null;
        if (scoreNovo <= m.getThreshold()) {
            m.setStatus("EM_ALERTA");
            alerta = "Score %d abaixo do threshold configurado (%d pts). Atenção imediata recomendada."
                    .formatted(scoreNovo, m.getThreshold());
            log.warn("[MONITORAMENTO] ALERTA — {} score={} threshold={}",
                    m.getDocumentoMask(), scoreNovo, m.getThreshold());
        } else {
            m.setStatus("MONITORANDO");
        }
        repo.save(m);

        return ResponseEntity.ok(new VerificacaoResponse(
                m.getId().toString(),
                m.getDocumentoMask(),
                scoreAntes, scoreNovo, variacao, tend,
                faixa.name(), faixa.corFaixa,
                m.getStatus(), alerta,
                LocalDateTime.now().atOffset(ZoneOffset.UTC).toString()
        ));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private MonitoramentoResponse toResponse(MonitoramentoEntity e) {
        ScoreFaixa faixa = e.getUltimoScore() != null
                ? ScoreFaixa.fromScore(e.getUltimoScore()) : null;
        return new MonitoramentoResponse(
                e.getId().toString(),
                e.getDocumentoMask(),
                e.getTipoDocumento(),
                e.getThreshold(),
                e.getEmailAlerta(),
                e.getStatus(),
                e.getUltimoScore(),
                faixa != null ? faixa.name()     : null,
                faixa != null ? faixa.corFaixa   : null,
                e.getUltimoAlerta() != null
                        ? e.getUltimoAlerta().atOffset(ZoneOffset.UTC).toString() : null,
                e.getCreatedAt().atOffset(ZoneOffset.UTC).toString()
        );
    }

    /** Mesmo algoritmo determinístico do MockBureauAdapter */
    private int scoreDeDocumento(String doc) {
        long soma = 0;
        for (char c : doc.toCharArray()) if (Character.isDigit(c)) soma += (c - '0');
        return switch ((int)(soma % 7)) {
            case 0  -> 850;
            case 1  -> 760;
            case 2  -> 690;
            case 3  -> 620;
            case 4  -> 540;
            case 5  -> 450;
            default -> 350;
        };
    }

    /**
     * Gera variação de score para a verificação periódica.
     * Seed = primeiros 8 chars do hash + hora atual (dd+hh).
     * Variação de ±0 a ±30 pontos — realista para mercado de crédito.
     */
    private int simularNovoScore(int scoreAtual, String hash) {
        String seed = hash.substring(0, 8)
                + LocalDateTime.now().getDayOfMonth()
                + LocalDateTime.now().getHour();
        long val = Long.parseUnsignedLong(seed, 16) % 61; // 0–60
        int delta = (int)(val - 30);                       // -30 a +30
        int novo = scoreAtual + delta;
        return Math.max(300, Math.min(900, novo));
    }

    private String mascarar(String doc) {
        return doc.length() == 11
                ? "***." + doc.substring(3, 6) + "." + doc.substring(6, 9) + "-**"
                : doc.substring(0, 2) + "." + doc.substring(2, 5) + "." + doc.substring(5, 8) + "/" + doc.substring(8, 12) + "-**";
    }

    private String sha256(String input) {
        try {
            var d = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(d.digest(input.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new RuntimeException("SHA-256 indisponível", e);
        }
    }
}
