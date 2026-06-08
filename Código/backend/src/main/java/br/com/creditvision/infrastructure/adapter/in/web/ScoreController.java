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

@RestController
@RequestMapping("/api/v1/credito")
@RequiredArgsConstructor
public class ScoreController {

    private final ConsultarScoreUseCase consultarScoreUseCase;

    public record ScoreRequest(
            @NotBlank(message = "Documento obrigatório")
            @Pattern(regexp = "\\d{11}|\\d{14}", message = "Documento deve ter 11 (CPF) ou 14 (CNPJ) dígitos")
            String documento,

            @NotBlank(message = "Finalidade obrigatória")
            String finalidade,

            String observacao
    ) {}

    public record FatorRiscoResponse(String nome, String impacto, int peso) {}

    public record ScoreResponse(
            String protocolo,
            String documentoMask,
            String tipoDocumento,
            int score,
            String faixa,
            String corFaixa,
            String recomendacao,
            List<FatorRiscoResponse> fatoresRisco,
            boolean fromCache,
            String finalidade,
            String dataConsulta
    ) {}

    @PostMapping("/score")
    public ResponseEntity<ScoreResponse> consultar(
            @RequestBody @Valid ScoreRequest req,
            @AuthenticationPrincipal UsuarioEntity usuario) {

        var command = new ConsultarScoreUseCase.Command(
                req.documento(), req.documento().length() == 11 ? "CPF" : "CNPJ",
                req.finalidade(), req.observacao(), usuario.getId());

        ScoreConsulta resultado = consultarScoreUseCase.executar(command);

        return ResponseEntity.ok(toResponse(resultado));
    }

    private ScoreResponse toResponse(ScoreConsulta c) {
        return new ScoreResponse(
                c.protocolo(), c.documentoMask(), c.tipoDocumento(),
                c.score(), c.faixa().name(), c.faixa().corFaixa, c.recomendacao(),
                c.fatoresRisco().stream()
                        .map(f -> new FatorRiscoResponse(f.nome(), f.impacto(), f.peso()))
                        .toList(),
                c.fromCache(), c.finalidade(),
                c.dataConsulta().atOffset(ZoneOffset.UTC).toString()
        );
    }
}
