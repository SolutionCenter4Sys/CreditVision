package br.com.creditvision.infrastructure.adapter.in.web;

import br.com.creditvision.infrastructure.adapter.out.jpa.entity.UsuarioEntity;
import br.com.creditvision.infrastructure.adapter.out.jpa.repository.UsuarioJpaRepository;
import br.com.creditvision.infrastructure.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authManager;
    private final JwtService jwtService;
    private final UsuarioJpaRepository usuarioRepo;

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8) String senha
    ) {}

    public record AuthResponse(
            String accessToken,
            String tokenType,
            long expiresIn,
            UsuarioResponse usuario
    ) {}

    public record UsuarioResponse(String id, String nome, String email, String perfil) {}

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody @Valid LoginRequest req) {
        Authentication auth = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email(), req.senha()));

        UsuarioEntity user = (UsuarioEntity) auth.getPrincipal();
        String token = jwtService.generateToken(user, Map.of("perfil", user.getPerfil()));

        return ResponseEntity.ok(new AuthResponse(
                token, "Bearer", 28800,
                new UsuarioResponse(user.getId().toString(), user.getNome(), user.getEmail(), user.getPerfil())
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponse> me() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        UsuarioEntity user = (UsuarioEntity) auth.getPrincipal();
        return ResponseEntity.ok(new UsuarioResponse(
                user.getId().toString(), user.getNome(), user.getEmail(), user.getPerfil()));
    }
}
