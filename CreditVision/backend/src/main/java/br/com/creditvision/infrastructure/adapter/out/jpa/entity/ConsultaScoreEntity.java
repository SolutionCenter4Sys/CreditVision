package br.com.creditvision.infrastructure.adapter.out.jpa.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tb_consulta_score")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ConsultaScoreEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 50)
    private String protocolo;

    @Column(name = "documento_hash", nullable = false, length = 64)
    private String documentoHash;

    @Column(name = "documento_mask", nullable = false, length = 25)
    private String documentoMask;

    @Column(name = "tipo_documento", nullable = false, length = 4)
    private String tipoDocumento;

    @Column(nullable = false)
    private Integer score;

    @Column(nullable = false, length = 15)
    private String faixa;

    @Column(length = 500)
    private String recomendacao;

    @Column(name = "from_cache", nullable = false)
    private Boolean fromCache = false;

    @Column(name = "finalidade", nullable = false, length = 30)
    private String finalidade;

    @Column(length = 500)
    private String observacao;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
}
