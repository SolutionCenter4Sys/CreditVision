package br.com.creditvision.infrastructure.adapter.out.jpa;

import br.com.creditvision.domain.model.ScoreConsulta;
import br.com.creditvision.domain.model.ScoreFaixa;
import br.com.creditvision.domain.port.out.ScoreRepositoryPort;
import br.com.creditvision.infrastructure.adapter.out.jpa.entity.ConsultaScoreEntity;
import br.com.creditvision.infrastructure.adapter.out.jpa.repository.ConsultaScoreJpaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class ScoreJpaAdapter implements ScoreRepositoryPort {

    private final ConsultaScoreJpaRepository repo;

    @Override
    public ScoreConsulta salvar(ScoreConsulta c) {
        var entity = ConsultaScoreEntity.builder()
                .protocolo(c.protocolo())
                .documentoHash(c.documentoHash())
                .documentoMask(c.documentoMask())
                .tipoDocumento(c.tipoDocumento())
                .score(c.score())
                .faixa(c.faixa().name())
                .recomendacao(c.recomendacao())
                .fromCache(c.fromCache())
                .finalidade(c.finalidade())
                .observacao(c.observacao())
                .usuarioId(c.usuarioId())
                .createdAt(c.dataConsulta())
                .build();
        var saved = repo.save(entity);
        // Preserva explicacaoIA e fatoresRisco do input pois não são colunas da entidade
        return toModelEnriquecido(saved, c.fatoresRisco(), c.explicacaoIA());
    }

    @Override
    public Optional<ScoreConsulta> findByProtocolo(String protocolo) {
        return repo.findByProtocolo(protocolo).map(e -> toModel(e, List.of()));
    }

    @Override
    public List<ScoreConsulta> buscarHistorico(UUID usuarioId, boolean isAdmin,
            LocalDateTime dataInicio, LocalDateTime dataFim, String tipoDocumento,
            String faixa, int page, int size, String sort) {
        var pageable = PageRequest.of(page, size, parseSort(sort));
        var resultado = isAdmin
                ? repo.buscarTodos(dataInicio, dataFim, tipoDocumento, faixa, pageable)
                : repo.buscarPorUsuario(usuarioId, dataInicio, dataFim, tipoDocumento, faixa, pageable);
        return resultado.map(e -> toModel(e, List.of())).toList();
    }

    @Override
    public long contarHistorico(UUID usuarioId, boolean isAdmin,
            LocalDateTime dataInicio, LocalDateTime dataFim, String tipoDocumento, String faixa) {
        var pageable = PageRequest.of(0, 1);
        return isAdmin
                ? repo.buscarTodos(dataInicio, dataFim, tipoDocumento, faixa, pageable).getTotalElements()
                : repo.buscarPorUsuario(usuarioId, dataInicio, dataFim, tipoDocumento, faixa, pageable).getTotalElements();
    }

    private ScoreConsulta toModel(ConsultaScoreEntity e, java.util.List<br.com.creditvision.domain.model.FatorRisco> fatores) {
        return toModelEnriquecido(e, fatores, null);
    }

    private ScoreConsulta toModelEnriquecido(ConsultaScoreEntity e,
            java.util.List<br.com.creditvision.domain.model.FatorRisco> fatores, String explicacaoIA) {
        return new ScoreConsulta(
                e.getId(), e.getProtocolo(), e.getDocumentoHash(), e.getDocumentoMask(),
                e.getTipoDocumento(), e.getScore(), ScoreFaixa.valueOf(e.getFaixa()),
                e.getRecomendacao(), fatores, e.getFromCache(),
                e.getFinalidade(), e.getObservacao(), explicacaoIA,
                e.getUsuarioId(), e.getCreatedAt()
        );
    }

    private Sort parseSort(String sort) {
        if (sort == null || !sort.contains(",")) return Sort.by(Sort.Direction.DESC, "createdAt");
        var parts = sort.split(",");
        var dir = "asc".equalsIgnoreCase(parts[1]) ? Sort.Direction.ASC : Sort.Direction.DESC;
        return Sort.by(dir, parts[0]);
    }
}
