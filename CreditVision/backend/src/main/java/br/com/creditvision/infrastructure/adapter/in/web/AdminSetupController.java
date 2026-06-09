package br.com.creditvision.infrastructure.adapter.in.web;

import br.com.creditvision.infrastructure.adapter.out.jpa.repository.UsuarioJpaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Endpoint de setup exclusivo para ambiente de demo.
 * Redefine as senhas dos usuários para o padrão da demo.
 * NÃO deve existir em produção.
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/setup")
@RequiredArgsConstructor
public class AdminSetupController {

    private final UsuarioJpaRepository usuarioRepo;
    private final PasswordEncoder      passwordEncoder;

    private static final String SENHA_DEMO = "Creditvision@2026";

    @PostMapping("/reset-demo-passwords")
    @Transactional
    public ResponseEntity<Map<String, Object>> resetarSenhas() {
        var usuarios = usuarioRepo.findAll();
        int atualizados = 0;

        String novoHash = passwordEncoder.encode(SENHA_DEMO);
        for (var u : usuarios) {
            u.setSenhaHash(novoHash);
            usuarioRepo.save(u);
            atualizados++;
            log.info("[SETUP] Senha redefinida: {}", u.getEmail());
        }

        return ResponseEntity.ok(Map.of(
            "usuariosAtualizados", atualizados,
            "senhaDefinida", SENHA_DEMO,
            "status", "OK"
        ));
    }
}
