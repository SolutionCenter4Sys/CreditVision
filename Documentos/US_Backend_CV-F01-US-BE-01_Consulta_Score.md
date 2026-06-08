# US Backend — CV-F01-US-BE-01 — Consulta de Score de Crédito

> Documento elaborado com agente **Escritor Back** — Solution Center UpStream
> Feature Pai: CV-F01 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F01-US-BE-01 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F01 — Consulta de Score via API |
| **US Frontend Relacionada** | CV-F01-US-FE-01, CV-F01-US-FE-02 |
| **Complexidade** | Grande (G) — 13 Story Points / ~20h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** sistema de análise de crédito,
> **Quero** receber um documento (CPF/CNPJ) e retornar seu score de crédito com fatores de influência,
> **Para que** os clientes B2B possam tomar decisões de concessão de crédito com dados precisos e rastreáveis.

---

## 3. DESCRIÇÃO

Endpoint REST que valida o documento recebido, verifica cache Redis, consulta o bureau (mock no MVP) se necessário, registra a consulta no audit log (LGPD) e retorna score, faixa, fatores positivos/negativos e metadados de rastreabilidade.

---

## 4. ENDPOINTS

| Método | Rota | Descrição | Auth | Complexidade |
|--------|------|-----------|------|-------------|
| POST | /api/v1/credito/score | Consulta score de CPF ou CNPJ | JWT Bearer | G |
| GET | /api/v1/credito/score/{protocolo} | Recupera resultado por protocolo | JWT Bearer | P |

---

## 5. ESPECIFICAÇÃO DETALHADA DE CONTRATOS

### 5.1 POST /api/v1/credito/score

**Informações Gerais:**
- **Autenticação**: JWT Bearer Token
- **Roles permitidas**: ROLE_ADMIN, ROLE_ANALISTA
- **Rate Limit**: 100 req/min por API key (HTTP 429 ao exceder)
- **Cache**: Redis TTL 6h por documento+finalidade

**Request:**
```
Headers:
  Authorization: Bearer {jwt_token}
  Content-Type: application/json
  X-API-Key: {api_key}              (obrigatório)
  X-Trace-ID: {uuid}                (opcional, gerado se ausente)

Body (JSON Schema):
{
  "documento": "string (required)",
    // CPF: exactly 11 digits | CNPJ: exactly 14 digits | sem formatação
  "tipoDocumento": "enum (required, values: CPF | CNPJ)",
  "tipoConsulta": "enum (required, values: COMPLETA | RESUMIDA)",
  "finalidade": "enum (required, values: CONCESSAO_CREDITO | MONITORAMENTO | COBRANCA | OUTROS)"
}

Exemplo de Request:
{
  "documento": "52998224725",
  "tipoDocumento": "CPF",
  "tipoConsulta": "COMPLETA",
  "finalidade": "CONCESSAO_CREDITO"
}
```

**Response 200 OK (cache hit) / 201 Created (nova consulta):**
```json
{
  "protocolo": "550e8400-e29b-41d4-a716-446655440000",
  "documento": "529.***.***-25",
  "tipoDocumento": "CPF",
  "score": 742,
  "faixa": "BOM",
  "corFaixa": "VERDE",
  "probabilidadeInadimplencia": 0.073,
  "fatoresPositivos": [
    "Histórico de pagamentos em dia",
    "Tempo de relacionamento bancário > 5 anos",
    "Baixo índice de consultas recentes"
  ],
  "fatoresNegativos": [
    "3 consultas de crédito nos últimos 30 dias"
  ],
  "dataConsulta": "2026-06-08T10:59:00Z",
  "validadeCache": "2026-06-08T16:59:00Z",
  "origemDados": "BUREAU_MOCK_V1",
  "fromCache": false
}
```

**Tabela de faixas de score:**
| Score | Faixa | Cor | Probabilidade Inadimplência |
|-------|-------|-----|---------------------------|
| 750–1000 | EXCELENTE | VERDE | 0–5% |
| 600–749 | BOM | VERDE | 5–15% |
| 400–599 | REGULAR | AMARELO | 15–40% |
| 200–399 | RUIM | VERMELHO | 40–70% |
| 0–199 | MUITO_RUIM | VERMELHO | 70–100% |

**Response 400 Bad Request (validação):**
```json
{
  "timestamp": "2026-06-08T10:59:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validação falhou",
  "path": "/api/v1/credito/score",
  "traceId": "abc-123",
  "details": [
    {
      "field": "documento",
      "message": "CPF inválido — dígitos verificadores não conferem",
      "rejectedValue": "12345678900"
    }
  ]
}
```

**Response 401 Unauthorized:**
```json
{
  "timestamp": "2026-06-08T10:59:00Z",
  "status": 401,
  "error": "Unauthorized",
  "message": "Token JWT ausente, inválido ou expirado",
  "path": "/api/v1/credito/score"
}
```

**Response 403 Forbidden:**
```json
{
  "timestamp": "2026-06-08T10:59:00Z",
  "status": 403,
  "error": "Forbidden",
  "message": "Perfil CONSULTA não possui permissão para realizar consultas de score",
  "path": "/api/v1/credito/score"
}
```

**Response 422 Unprocessable Entity (regra de negócio):**
```json
{
  "timestamp": "2026-06-08T10:59:00Z",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Documento não encontrado na base do bureau",
  "path": "/api/v1/credito/score",
  "code": "DOCUMENTO_NAO_ENCONTRADO"
}
```

**Response 429 Too Many Requests:**
```json
{
  "timestamp": "2026-06-08T10:59:00Z",
  "status": 429,
  "error": "Too Many Requests",
  "message": "Limite de 100 requisições/minuto atingido para esta API key",
  "path": "/api/v1/credito/score",
  "retryAfterSeconds": 43
}
```

**Response 503 Service Unavailable (bureau offline):**
```json
{
  "timestamp": "2026-06-08T10:59:00Z",
  "status": 503,
  "error": "Service Unavailable",
  "message": "Serviço de bureau temporariamente indisponível. Tente novamente em instantes.",
  "path": "/api/v1/credito/score",
  "retryAfterSeconds": 30
}
```

---

### 5.2 Modelo de Dados

**tb_consulta_score:**
```sql
CREATE TABLE tb_consulta_score (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocolo       UUID NOT NULL UNIQUE,
  documento_hash  VARCHAR(64) NOT NULL,        -- SHA-256 do documento (LGPD)
  documento_mask  VARCHAR(20) NOT NULL,        -- Ex: 529.***.***-25
  tipo_documento  VARCHAR(4) NOT NULL,         -- CPF | CNPJ
  tipo_consulta   VARCHAR(10) NOT NULL,        -- COMPLETA | RESUMIDA
  finalidade      VARCHAR(20) NOT NULL,
  score           SMALLINT NOT NULL,           -- 0–1000
  faixa           VARCHAR(15) NOT NULL,
  prob_inadimpl   DECIMAL(5,4) NOT NULL,
  fatores_json    JSONB NOT NULL,
  from_cache      BOOLEAN NOT NULL DEFAULT FALSE,
  origem_dados    VARCHAR(30) NOT NULL,
  usuario_id      UUID NOT NULL REFERENCES tb_usuario(id),
  api_key_id      UUID NOT NULL REFERENCES tb_api_key(id),
  trace_id        VARCHAR(36),
  created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_consulta_documento_hash ON tb_consulta_score(documento_hash);
CREATE INDEX idx_consulta_usuario ON tb_consulta_score(usuario_id);
CREATE INDEX idx_consulta_created_at ON tb_consulta_score(created_at DESC);
```

---

### 5.3 Regras de Negócio

| ID | Regra | HTTP | Mensagem de Erro |
|----|-------|------|-----------------|
| RN-001 | CPF deve ter 11 dígitos e passar na validação de dígitos verificadores | 400 | "CPF inválido — dígitos verificadores não conferem" |
| RN-002 | CNPJ deve ter 14 dígitos e passar na validação de dígitos verificadores | 400 | "CNPJ inválido" |
| RN-003 | tipoDocumento deve ser coerente com tamanho do documento | 400 | "Tipo de documento inconsistente com o número informado" |
| RN-004 | Documento não pode estar em lista negra interna | 422 | "Documento bloqueado para consulta" |
| RN-005 | API key deve estar ativa e dentro do limite de requisições | 429 | "Limite de requisições atingido" |
| RN-006 | Toda consulta deve ser registrada no audit log, mesmo em erro | — | (automático) |
| RN-007 | CPF/CNPJ jamais pode aparecer em claro nos logs — usar hash + máscara | — | (automático) |

**Ordem de validação:**
1. Validações de formato (DTO — @Valid)
2. Verificação de API key ativa
3. Verificação de rate limit
4. Validação de algoritmo CPF/CNPJ
5. Verificação de lista negra
6. Verificação de cache Redis
7. Chamada ao bureau (se cache miss)
8. Persistência no audit log
9. Retorno ao cliente

---

### 5.4 Camadas e Estrutura de Código

```
presentation/
  ScoreController.java              @RestController, @RequestMapping("/api/v1/credito")
  dto/request/ScoreRequest.java     @Valid, @NotNull, @Size
  dto/response/ScoreResponse.java   record imutável
  GlobalExceptionHandler.java       @ControllerAdvice

application/
  service/ConsultarScoreService.java  implements ConsultarScoreUseCase
  ConsultarScoreUseCase.java          interface (port in)

domain/
  model/Score.java                    record com score, faixa, fatores
  model/Documento.java                value object com validação CPF/CNPJ
  port/out/BureauPort.java            interface para bureau externo
  port/out/CachePort.java             interface para cache
  port/out/AuditPort.java             interface para audit log

infrastructure/
  adapter/BureauMockAdapter.java      implements BureauPort (mock MVP)
  adapter/RedisCacheAdapter.java      implements CachePort
  adapter/ConsultaAuditAdapter.java   implements AuditPort (JPA)
```

**Método principal — ConsultarScoreService:**
```java
@Service
@Transactional
@Slf4j
public class ConsultarScoreService implements ConsultarScoreUseCase {

    @Override
    public Score execute(ConsultarScoreCommand command) {
        // 1. Validar documento (Value Object - lança DomainException se inválido)
        Documento documento = new Documento(command.documento(), command.tipoDocumento());

        // 2. Verificar cache
        Optional<Score> cached = cachePort.find(documento, command.finalidade());
        if (cached.isPresent()) {
            auditPort.registrar(command, cached.get(), true);
            return cached.get();
        }

        // 3. Consultar bureau
        Score score = bureauPort.consultar(documento, command.tipoConsulta());

        // 4. Armazenar no cache (TTL 6h)
        cachePort.store(documento, command.finalidade(), score, Duration.ofHours(6));

        // 5. Registrar no audit log
        auditPort.registrar(command, score, false);

        log.info("Score consultado: doc={}, score={}, from_cache=false",
            documento.mascara(), score.valor());

        return score;
    }
}
```

---

### 5.5 Segurança

| Endpoint | Auth | Roles | Rate Limit |
|----------|------|-------|-----------|
| POST /credito/score | JWT Bearer + API Key | ADMIN, ANALISTA | 100 req/min |
| GET /credito/score/{id} | JWT Bearer | ADMIN, ANALISTA, CONSULTA | 200 req/min |

- CPF/CNPJ armazenado apenas como hash SHA-256 + versão mascarada
- Logs usam mascaramento automático via `MascaradorUtils`
- CORS restrito ao domínio do frontend
- Headers de segurança: HSTS, X-Content-Type-Options, X-Frame-Options

---

### 5.6 Testes de Integração

```java
// Cenário 1: Happy path — CPF válido, nova consulta
@Test void shouldReturnScoreForValidCpf() {
    // Arrange: CPF 52998224725 (válido), sem cache
    // Act: POST /api/v1/credito/score
    // Assert: 201, score entre 0-1000, faixa não nula, fromCache=false
}

// Cenário 2: Cache hit
@Test void shouldReturnCachedScoreOnSecondRequest() {
    // Arrange: consultar o mesmo CPF duas vezes
    // Assert: segunda resposta tem fromCache=true, mesmos dados
}

// Cenário 3: CPF inválido
@Test void shouldReturn400ForInvalidCpf() {
    // Arrange: documento="12345678900" (dígitos verificadores errados)
    // Assert: 400, details[0].field="documento"
}

// Cenário 4: Rate limit
@Test void shouldReturn429WhenRateLimitExceeded() {
    // Arrange: 101 requisições em 60s com mesma API key
    // Assert: 101ª retorna 429, header Retry-After presente
}

// Cenário 5: Token expirado
@Test void shouldReturn401WithExpiredToken() {
    // Arrange: token JWT com exp no passado
    // Assert: 401
}

// Cenário 6: Perfil sem permissão
@Test void shouldReturn403ForConsultaRole() {
    // Arrange: token com ROLE_CONSULTA
    // Assert: 403
}
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério | Como Testar |
|---|---------|------------|
| CA-01 | Score retornado em ≤ 800ms (p95) | k6: 1000 VUs, 60s |
| CA-02 | CPF inválido → 400 com campo "documento" no details | Postman |
| CA-03 | Token ausente → 401 | Postman sem Authorization header |
| CA-04 | ROLE_CONSULTA → 403 | Postman com token de perfil CONSULTA |
| CA-05 | 101ª req/min → 429 com retryAfterSeconds | Script automatizado |
| CA-06 | 2ª consulta mesmo CPF (< 6h) → fromCache: true | Teste de integração |
| CA-07 | Audit log registrado em tb_consulta_score | Query no banco após consulta |
| CA-08 | CPF não aparece em claro nos logs | grep no log de aplicação |

---

## 7. DEPENDÊNCIAS E OBSERVAÇÕES

**Dependências:**
- Redis 7+ no ambiente Docker
- PostgreSQL 16+ com schema criado (Flyway migration)
- Mock de bureau implementado (BureauMockAdapter)

**Observações:**
- Mock deve gerar score determinístico por CPF para demo consistente: `score = (soma dos dígitos do CPF × 37) % 1000`
- Buffer de estimativa: 20% para configuração de segurança JWT e rate limiting
- Cobertura de testes alvo: ≥ 82% (medido via JaCoCo)

---

*Escritor Back — Solution Center Un2 | CreditVision MVP*
