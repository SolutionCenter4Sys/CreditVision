package br.com.creditvision.infrastructure.adapter.out.jpa.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tb_monitoramento")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MonitoramentoEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "documento_hash", nullable = false, length = 64)
    private String documentoHash;

    @Column(name = "documento_mask", nullable = false, length = 25)
    private String documentoMask;

    @Column(name = "tipo_documento", nullable = false, length = 4)
    private String tipoDocumento;

    @Column(nullable = false)
    private Integer threshold;

    @Column(name = "email_alerta", nullable = false, length = 150)
    private String emailAlerta;

    @Column(nullable = false, length = 15)
    private String status;

    @Column(name = "ultimo_score")
    private Integer ultimoScore;

    @Column(name = "ultimo_alerta")
    private LocalDateTime ultimoAlerta;

    @Column(name = "usuario_id", nullable = false)
    private UUID usuarioId;

    @Column(nullable = false)
    private Boolean ativo = true;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
}
