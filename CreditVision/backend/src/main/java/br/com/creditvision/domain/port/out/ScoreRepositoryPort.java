package br.com.creditvision.domain.port.out;

import br.com.creditvision.domain.model.ScoreConsulta;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ScoreRepositoryPort {

    ScoreConsulta salvar(ScoreConsulta consulta);

    Optional<ScoreConsulta> findByProtocolo(String protocolo);

    List<ScoreConsulta> buscarHistorico(
            UUID usuarioId,
            boolean isAdmin,
            LocalDateTime dataInicio,
            LocalDateTime dataFim,
            String tipoDocumento,
            String faixa,
            int page,
            int size,
            String sort
    );

    long contarHistorico(
            UUID usuarioId,
            boolean isAdmin,
            LocalDateTime dataInicio,
            LocalDateTime dataFim,
            String tipoDocumento,
            String faixa
    );
}
