package br.com.creditvision.infrastructure.config;

import br.com.creditvision.infrastructure.adapter.out.jpa.entity.UsuarioEntity;
import br.com.creditvision.infrastructure.adapter.out.jpa.repository.UsuarioJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Popula os usuários de demo na primeira inicialização.
 * Executa apenas se a tabela tb_usuario estiver vazia.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeederConfig implements ApplicationRunner {

    private final UsuarioJpaRepository usuarioRepo;
    private final PasswordEncoder      passwordEncoder;

    private static final String SENHA_PADRAO = "Creditvision@2026";

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String hash = passwordEncoder.encode(SENHA_PADRAO);

        if (usuarioRepo.count() > 0) {
            // Garante que TODOS os usuários têm a senha correta para esta demo
            // (recria o hash sempre que o DataSeeder rodar após um reset de senha)
            var todos = usuarioRepo.findAll();
            for (var u : todos) {
                if (!passwordEncoder.matches(SENHA_PADRAO, u.getSenhaHash() != null ? u.getSenhaHash() : "")) {
                    u.setSenhaHash(hash);
                    usuarioRepo.save(u);
                    log.info("[SEED] Senha redefinida para padrão demo: {}", u.getEmail());
                }
            }
            log.info("[SEED] Verificação de senhas concluída para {} usuários.", todos.size());
            return;
        }

        List<UsuarioEntity> usuarios = List.of(
            UsuarioEntity.builder()
                .nome("Ana Vaz")
                .email("ana.vaz@creditvision.com.br")
                .senhaHash(hash)
                .perfil("ANALISTA")
                .ativo(true)
                .createdAt(LocalDateTime.now())
                .build(),

            UsuarioEntity.builder()
                .nome("Carlos Mendes")
                .email("carlos.mendes@creditvision.com.br")
                .senhaHash(hash)
                .perfil("ADMIN")
                .ativo(true)
                .createdAt(LocalDateTime.now())
                .build(),

            UsuarioEntity.builder()
                .nome("Pedro Lima")
                .email("pedro.lima@creditvision.com.br")
                .senhaHash(hash)
                .perfil("CONSULTA")
                .ativo(true)
                .createdAt(LocalDateTime.now())
                .build(),

            UsuarioEntity.builder()
                .nome("Marcos Bernardes")
                .email("marcos.bernardes@creditvision.com.br")
                .senhaHash(hash)
                .perfil("ANALISTA")
                .ativo(false)
                .createdAt(LocalDateTime.now())
                .build()
        );

        usuarioRepo.saveAll(usuarios);
        log.info("[SEED] {} usuários de demo criados com sucesso.", usuarios.size());
        log.info("[SEED] Senha padrão: {}", SENHA_PADRAO);
    }
}
