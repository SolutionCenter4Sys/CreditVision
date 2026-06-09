package br.com.creditvision.domain.model;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record ScoreConsulta(
        UUID id,
        String protocolo,
        String documentoHash,
        String documentoMask,
        String tipoDocumento,
        int score,
        ScoreFaixa faixa,
        String recomendacao,
        List<FatorRisco> fatoresRisco,
        boolean fromCache,
        String finalidade,
        String observacao,
        String explicacaoIA,
        UUID usuarioId,
        LocalDateTime dataConsulta
) {
    public static String mascarar(String documento) {
        if (documento == null) return "";
        String d = documento.replaceAll("\\D", "");
        return switch (d.length()) {
            case 11 -> d.substring(0, 3) + ".***.***-" + d.substring(9);
            case 14 -> d.substring(0, 2) + ".***.***/****-" + d.substring(12);
            default -> "***";
        };
    }
}
