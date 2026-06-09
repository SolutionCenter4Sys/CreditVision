package br.com.creditvision.infrastructure.adapter.out.mock;

import br.com.creditvision.domain.model.FatorRisco;
import br.com.creditvision.domain.port.out.BureauPort;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

/**
 * Bureau MOCK — para demo e desenvolvimento.
 * CPFs roteirizados retornam scores fixos para narrativa controlada.
 * Qualquer outro CPF/CNPJ válido recebe score determinístico (soma dos dígitos × fator).
 */
@Slf4j
@Component
public class MockBureauAdapter implements BureauPort {

    private static final Map<String, Integer> ROTEIRIZADOS = Map.of(
        "52998224725", 742,   // Score BOM — aprovação padrão
        "11144477735", 856,   // Score EXCELENTE — aprovação sem restrições
        "26394052024", 690,   // Score REGULAR — solicitar garantia
        "98765432100", 380,   // Score MUITO RUIM — negado
        "11111111111", -1,    // CPF inválido (todos iguais) — nunca deve chegar aqui
        "33200574000104", 620,// CNPJ REGULAR — empresa com risco moderado
        "45543915000187", 780 // CNPJ BOM — empresa saudável
    );

    @Override
    public BureauResponse consultar(String documento, String tipoDocumento) {
        log.debug("[MOCK BUREAU] consultando documento tipo {}", tipoDocumento);

        int score = ROTEIRIZADOS.getOrDefault(documento, calcularScore(documento));
        var fatores = gerarFatores(score);

        return new BureauResponse(score, fatores);
    }

    /**
     * Gera score determinístico para documentos não roteirizados.
     * Garante que o mesmo CPF/CNPJ sempre retorne o mesmo score.
     */
    private int calcularScore(String documento) {
        long soma = 0;
        for (char c : documento.toCharArray()) {
            if (Character.isDigit(c)) soma += (c - '0');
        }
        // Mapeia soma (0–81 para CPF) para faixa 300–900
        int base = (int) (soma % 7);
        return switch (base) {
            case 0 -> 850;
            case 1 -> 760;
            case 2 -> 690;
            case 3 -> 620;
            case 4 -> 540;
            case 5 -> 450;
            default -> 350;
        };
    }

    private List<FatorRisco> gerarFatores(int score) {
        String historico    = score >= 700 ? "ALTO"  : score >= 500 ? "MÉDIO" : "BAIXO";
        String endividamento = score >= 700 ? "BAIXO" : score >= 500 ? "MÉDIO" : "ALTO";
        String consultas    = score >= 600 ? "BAIXO" : "ALTO";
        String relacionamento = score >= 750 ? "ALTO" : "MÉDIO";

        return List.of(
            new FatorRisco("Histórico de pagamentos",     historico,     35),
            new FatorRisco("Nível de endividamento",      endividamento, 30),
            new FatorRisco("Consultas recentes ao CPF",   consultas,     15),
            new FatorRisco("Tempo de relacionamento",     relacionamento,20)
        );
    }
}
