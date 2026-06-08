package br.com.creditvision.domain.port.in;

import br.com.creditvision.domain.model.ScoreConsulta;
import java.util.UUID;

public interface ConsultarScoreUseCase {

    record Command(String documento, String tipoDocumento, String finalidade, String observacao, UUID usuarioId) {}

    ScoreConsulta executar(Command command);
}
