package br.com.creditvision.infrastructure.adapter.in.web;

import br.com.creditvision.domain.model.ScoreConsulta;
import br.com.creditvision.domain.port.out.ScoreRepositoryPort;
import br.com.creditvision.infrastructure.adapter.in.web.ScoreController.ScoreResponse;
import br.com.creditvision.infrastructure.adapter.out.jpa.entity.UsuarioEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/credito")
@RequiredArgsConstructor
public class HistoricoController {

    private final ScoreRepositoryPort repository;

    public record PageResponse(List<?> content, PageMeta pageable) {}
    public record PageMeta(int pageNumber, int pageSize, long totalElements, int totalPages) {}

    @GetMapping("/historico")
    public ResponseEntity<PageResponse> historico(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim,
            @RequestParam(required = false) String tipoDocumento,
            @RequestParam(required = false) String faixa,
            @AuthenticationPrincipal UsuarioEntity usuario) {

        boolean isAdmin = usuario.getPerfil().equals("ADMIN");
        LocalDateTime inicio = dataInicio != null ? dataInicio.atStartOfDay() : null;
        LocalDateTime fim    = dataFim    != null ? dataFim.atTime(23, 59, 59) : null;

        int pageSize = Math.min(size, 100);
        List<ScoreConsulta> content = repository.buscarHistorico(
                usuario.getId(), isAdmin, inicio, fim, tipoDocumento, faixa, page, pageSize, sort);
        long total = repository.contarHistorico(
                usuario.getId(), isAdmin, inicio, fim, tipoDocumento, faixa);

        int totalPages = (int) Math.ceil((double) total / pageSize);
        var items = content.stream().map(this::toResumo).toList();

        return ResponseEntity.ok(new PageResponse(items,
                new PageMeta(page, pageSize, total, totalPages)));
    }

    private Map<String, Object> toResumo(ScoreConsulta c) {
        return Map.of(
                "protocolo",       c.protocolo(),
                "documentoMask",   c.documentoMask(),
                "tipoDocumento",   c.tipoDocumento(),
                "score",           c.score(),
                "faixa",           c.faixa().name(),
                "corFaixa",        c.faixa().corFaixa,
                "finalidade",      c.finalidade() != null ? c.finalidade() : "",
                "fromCache",       c.fromCache(),
                "dataConsulta",    c.dataConsulta().atOffset(ZoneOffset.UTC).toString()
        );
    }
}
