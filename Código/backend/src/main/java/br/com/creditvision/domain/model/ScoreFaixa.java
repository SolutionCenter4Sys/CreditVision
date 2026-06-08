package br.com.creditvision.domain.model;

public enum ScoreFaixa {
    EXCELENTE(801, 900, "VERDE_ESCURO",  "Crédito aprovado sem restrições."),
    BOM      (701, 800, "VERDE",         "Risco baixo. Crédito recomendado com análise padrão."),
    REGULAR  (501, 700, "AMARELO",       "Risco moderado. Solicite garantias ou documentação complementar."),
    RUIM     (401, 500, "LARANJA",       "Risco alto. Crédito não recomendado para valores elevados."),
    MUITO_RUIM(300, 400,"VERMELHO",      "Crédito negado. Documento com restrições significativas.");

    public final int scoreMin;
    public final int scoreMax;
    public final String corFaixa;
    public final String recomendacao;

    ScoreFaixa(int min, int max, String cor, String rec) {
        this.scoreMin     = min;
        this.scoreMax     = max;
        this.corFaixa     = cor;
        this.recomendacao = rec;
    }

    public static ScoreFaixa fromScore(int score) {
        for (ScoreFaixa f : values()) {
            if (score >= f.scoreMin && score <= f.scoreMax) return f;
        }
        return MUITO_RUIM;
    }
}
