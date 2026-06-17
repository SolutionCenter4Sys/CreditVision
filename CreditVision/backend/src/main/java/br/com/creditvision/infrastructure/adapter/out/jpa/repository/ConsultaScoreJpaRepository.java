package br.com.creditvision.infrastructure.adapter.out.jpa.repository;

import br.com.creditvision.infrastructure.adapter.out.jpa.entity.ConsultaScoreEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

public interface ConsultaScoreJpaRepository extends JpaRepository<ConsultaScoreEntity, UUID> {

    Optional<ConsultaScoreEntity> findByProtocolo(String protocolo);

    // Query para usuário comum — filtra pelo usuarioId
    @Query("""
        SELECT c FROM ConsultaScoreEntity c
        WHERE c.usuarioId = :usuarioId
          AND (CAST(:dataInicio AS timestamp) IS NULL OR c.createdAt >= :dataInicio)
          AND (CAST(:dataFim    AS timestamp) IS NULL OR c.createdAt <= :dataFim)
          AND (CAST(:tipo       AS string)    IS NULL OR c.tipoDocumento = :tipo)
          AND (CAST(:faixa      AS string)    IS NULL OR c.faixa = :faixa)
    """)
    Page<ConsultaScoreEntity> buscarPorUsuario(
            @Param("usuarioId")  UUID usuarioId,
            @Param("dataInicio") LocalDateTime dataInicio,
            @Param("dataFim")    LocalDateTime dataFim,
            @Param("tipo")       String tipo,
            @Param("faixa")      String faixa,
            Pageable pageable
    );

    // Query para admin — vê todos os registros
    @Query("""
        SELECT c FROM ConsultaScoreEntity c
        WHERE (CAST(:dataInicio AS timestamp) IS NULL OR c.createdAt >= :dataInicio)
          AND (CAST(:dataFim    AS timestamp) IS NULL OR c.createdAt <= :dataFim)
          AND (CAST(:tipo       AS string)    IS NULL OR c.tipoDocumento = :tipo)
          AND (CAST(:faixa      AS string)    IS NULL OR c.faixa = :faixa)
    """)
    Page<ConsultaScoreEntity> buscarTodos(
            @Param("dataInicio") LocalDateTime dataInicio,
            @Param("dataFim")    LocalDateTime dataFim,
            @Param("tipo")       String tipo,
            @Param("faixa")      String faixa,
            Pageable pageable
    );
}
