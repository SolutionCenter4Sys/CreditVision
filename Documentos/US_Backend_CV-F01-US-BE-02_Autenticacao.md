# US Backend — CV-F01-US-BE-02 — Autenticação e Gestão de Tokens JWT

> Documento elaborado com agente **Escritor Back** — Solution Center UpStream
> Feature Pai: CV-F01 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F01-US-BE-02 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F01 — Consulta de Score via API |
| **US Frontend Relacionada** | CV-F02-US-FE-01 (Tela de Login) |
| **Complexidade** | Médio (M) — 8 Story Points / ~12h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** usuário da plataforma CreditVision,
> **Quero** me autenticar com e-mail e senha e receber um token JWT válido,
> **Para que** eu possa acessar os recursos protegidos da API com segurança e rastreabilidade.

---

## 3. DESCRIÇÃO

Endpoints de autenticação JWT: login com e-mail/senha, refresh de token expirado e logout. Tokens com expiração de 8h (access) e 7 dias (refresh). Senhas armazenadas com bcrypt custo 12. Todas as tentativas de login registradas no audit log.

---

## 4. ENDPOINTS

| Método | Rota | Descrição | Auth | Complexidade |
|--------|------|-----------|------|-------------|
| POST | /api/v1/auth/login | Autenticar e obter tokens JWT | Público | M |
| POST | /api/v1/auth/refresh | Renovar access token | Refresh Token | P |
| POST | /api/v1/auth/logout | Invalidar tokens | JWT Bearer | P |
| GET | /api/v1/auth/me | Retornar dados do usuário logado | JWT Bearer | P |

---

## 5. ESPECIFICAÇÃO DETALHADA DE CONTRATOS

### 5.1 POST /api/v1/auth/login

**Request:**
```json
{
  "email": "string (required, email format)",
  "senha": "string (required, min: 8)"
}
```

**Response 200 OK:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "expiresIn": 28800,
  "usuario": {
    "id": "b1000000-0000-0000-0000-000000000002",
    "nome": "Ana Vaz",
    "email": "ana.vaz@creditvision.com.br",
    "perfil": "ANALISTA"
  }
}
```

**Response 401 — Credenciais inválidas:**
```json
{
  "timestamp": "2026-06-08T11:00:00Z",
  "status": 401,
  "error": "Unauthorized",
  "message": "E-mail ou senha incorretos",
  "path": "/api/v1/auth/login"
}
```

**Response 403 — Usuário inativo:**
```json
{
  "timestamp": "2026-06-08T11:00:00Z",
  "status": 403,
  "error": "Forbidden",
  "message": "Usuário inativo. Entre em contato com o administrador.",
  "path": "/api/v1/auth/login"
}
```

### 5.2 POST /api/v1/auth/refresh

**Request:**
```json
{ "refreshToken": "eyJhbGciOiJIUzI1NiJ9..." }
```

**Response 200 OK:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...(novo)",
  "tokenType": "Bearer",
  "expiresIn": 28800
}
```

**Response 401 — Refresh token expirado ou inválido:**
```json
{
  "status": 401,
  "message": "Refresh token inválido ou expirado. Faça login novamente."
}
```

### 5.3 Modelo de Dados

```sql
-- Tabela de refresh tokens (para invalidação no logout)
CREATE TABLE tb_refresh_token (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash  VARCHAR(64) NOT NULL UNIQUE,  -- SHA-256 do token
  usuario_id  UUID NOT NULL REFERENCES tb_usuario(id),
  expires_at  TIMESTAMP NOT NULL,
  revogado    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refresh_token_hash ON tb_refresh_token(token_hash);
CREATE INDEX idx_refresh_usuario ON tb_refresh_token(usuario_id, revogado);
```

### 5.4 Regras de Negócio

| ID | Regra | HTTP |
|----|-------|------|
| RN-001 | Senha verificada com BCrypt.matches() — nunca descriptografar | 401 |
| RN-002 | Usuário inativo não pode autenticar | 403 |
| RN-003 | Máximo 5 tentativas falhas em 5 min → bloqueio temporário 15 min | 429 |
| RN-004 | Access token expira em 8h, refresh token em 7 dias | — |
| RN-005 | Logout invalida o refresh token (marca como revogado no banco) | — |
| RN-006 | Todas as tentativas de login registradas no audit log | — |

### 5.5 Segurança

- JWT assinado com HS256 e secret de 256 bits (variável de ambiente)
- Refresh token armazenado como hash SHA-256 (nunca em claro)
- Brute-force protection: bloqueio após 5 tentativas
- HTTPS obrigatório (configurado no docker-compose com header HSTS)

### 5.6 Testes de Integração

```java
// Login com credenciais válidas → 200 + tokens
// Login com senha errada → 401
// Login com usuário inativo → 403
// 6ª tentativa com senha errada → 429
// Refresh com token válido → 200 + novo access token
// Refresh com token revogado → 401
// Logout → refresh token marcado como revogado
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Login com credenciais válidas retorna access + refresh token |
| CA-02 | Login com senha errada retorna 401 sem indicar qual campo está errado |
| CA-03 | Usuário inativo recebe 403 com mensagem amigável |
| CA-04 | 6ª tentativa falha em 5 min retorna 429 |
| CA-05 | Refresh token válido gera novo access token |
| CA-06 | Após logout, refresh token não pode ser reutilizado |
| CA-07 | Senha nunca aparece em logs |

---
*Escritor Back — Solution Center Un2 | CreditVision MVP*
