package br.com.creditvision.infrastructure.adapter.out.jpa.repository;

import br.com.creditvision.infrastructure.adapter.out.jpa.entity.MonitoramentoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MonitoramentoJpaRepository extends JpaRepository<MonitoramentoEntity, UUID> {

    List<MonitoramentoEntity> findByUsuarioIdAndAtivoTrueOrderByCreatedAtDesc(UUID usuarioId);

    List<MonitoramentoEntity> findByAtivoTrueOrderByCreatedAtDesc();

    Optional<MonitoramentoEntity> findByIdAndUsuarioId(UUID id, UUID usuarioId);

    boolean existsByDocumentoHashAndAtivoTrue(String documentoHash);

    @Modifying
    @Query("UPDATE MonitoramentoEntity m SET m.ativo = false WHERE m.id = :id")
    void desativar(UUID id);
}
