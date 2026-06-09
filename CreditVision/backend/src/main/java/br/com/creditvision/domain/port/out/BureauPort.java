package br.com.creditvision.domain.port.out;

import br.com.creditvision.domain.model.FatorRisco;
import java.util.List;

public interface BureauPort {

    record BureauResponse(int score, List<FatorRisco> fatoresRisco) {}

    BureauResponse consultar(String documento, String tipoDocumento);
}
