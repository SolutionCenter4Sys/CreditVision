# FEATURE CV-F01 — Consulta de Score via API

> Documento elaborado com agente **The Explorer** — Solution Center UpStream
> Épico Pai: CV-EPIC-01 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F01 |
| **Nome** | Consulta de Score de Crédito via API REST |
| **Épico Pai** | CV-EPIC-01 — CreditVision |
| **Responsável** | Solution Center Un2 |
| **Status** | Especificado |
| **Complexidade Geral** | Grande (G) |

---

## 2. RESUMO

Feature central da plataforma: endpoint REST que recebe um CPF ou CNPJ e retorna score de crédito, faixa semafórica, fatores de influência e metadados de rastreabilidade — com cache de 6h, rate limiting e audit log automático para conformidade LGPD.

---

## 3. DESCRIÇÃO

### Solução Técnica Proposta

API RESTful em Java 21 + Spring Boot 3.2 seguindo Hexagonal Architecture. O endpoint `POST /api/v1/credito/score` recebe o documento e finalidade, verifica cache Redis (TTL 6h), e se cache miss, chama o serviço de bureau externo (mockado no MVP). Resultado é persistido no audit log (imutável) e retornado ao cliente com latência alvo ≤ 800ms (p95).

```
Cliente → API Gateway → ScoreController
                            → CachePort (Redis)
                            → BureauPort (Mock/Real)
                            → AuditPort (PostgreSQL)
```

### Stack Técnico
- **Backend**: Java 21, Spring Boot 3.2, Spring Security (JWT)
- **Cache**: Redis 7 (cache-aside, TTL 6h)
- **Banco**: PostgreSQL 16 (audit log, API keys)
- **Docs**: SpringDoc OpenAPI 3 (Swagger UI)
- **Testes**: JUnit 5, Mockito, Testcontainers
- **Container**: Docker + docker-compose

### Escopo In
- ✅ Endpoint POST /api/v1/credito/score (PF e PJ)
- ✅ Autenticação JWT Bearer Token
- ✅ Validação de CPF/CNPJ (algoritmo oficial)
- ✅ Cache Redis com TTL 6h
- ✅ Rate limiting 100 req/min por API key
- ✅ Audit log de todas as consultas (LGPD)
- ✅ Mascaramento de CPF/CNPJ nos logs
- ✅ Swagger UI documentado

### Fora de Escopo
- ❌ Integração com bureau real (mock no MVP)
- ❌ Score em batch (processamento assíncrono)
- ❌ Webhook de resposta assíncrona
- ❌ Consulta por outros dados (nome, endereço)

### Premissas Técnicas
1. Bureau externo mockado retorna dados estáticos/semi-aleatórios por CPF
2. Redis disponível no ambiente Docker
3. PostgreSQL disponível no ambiente Docker
4. JWT emitido pelo próprio serviço de autenticação (auth service incluído)
5. LGPD: CPF/CNPJ são dados sensíveis — mascaramento obrigatório em todos os logs

---

## 4. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Score retornado em ≤ 800ms para p95 |
| CA-02 | CPF inválido retorna 400 com mensagem clara |
| CA-03 | Requisição sem token retorna 401 |
| CA-04 | 101ª requisição no mesmo minuto retorna 429 |
| CA-05 | Segunda consulta ao mesmo CPF (< 6h) usa cache Redis |
| CA-06 | Toda consulta gera registro na tabela tb_audit |
| CA-07 | CPF nos logs aparece mascarado (***.***.***-**) |
| CA-08 | Swagger UI lista o endpoint com exemplos |

---

## 5. USER STORIES

### 5.1 Frontend (Telas/Componentes)

| ID | Título | Complexidade |
|----|--------|-------------|
| CV-F01-US-FE-01 | Formulário de Consulta de Score | M |
| CV-F01-US-FE-02 | Exibição de Resultado do Score | M |

### 5.2 Backend (Endpoints/Serviços)

| ID | Título | Endpoints | Complexidade |
|----|--------|-----------|-------------|
| CV-F01-US-BE-01 | Consulta de Score PF/PJ | POST /api/v1/credito/score | G |
| CV-F01-US-BE-02 | Autenticação e Gestão de Tokens | POST /api/v1/auth/login, POST /api/v1/auth/refresh | M |

### 5.3 Mapeamento FE ↔ BE

| US Frontend | US Backend |
|------------|-----------|
| CV-F01-US-FE-01 (Formulário de Consulta) | CV-F01-US-BE-01 (POST /credito/score) |
| CV-F01-US-FE-02 (Resultado do Score) | CV-F01-US-BE-01 (resposta do score) |

### 5.4 Estimativa de Esforço

| US | Tipo | Complexidade | Story Points | Horas |
|----|------|-------------|-------------|-------|
| CV-F01-US-FE-01 | Frontend | M | 5 | 8h |
| CV-F01-US-FE-02 | Frontend | M | 5 | 8h |
| CV-F01-US-BE-01 | Backend | G | 13 | 20h |
| CV-F01-US-BE-02 | Backend | M | 8 | 12h |
| **TOTAL FRONTEND** | | | **10** | **16h** |
| **TOTAL BACKEND** | | | **21** | **32h** |
| **TOTAL FEATURE** | | | **31** | **48h** |

> Buffer de 15%: ~55h com imprevistos. Estimativa conservadora para equipe experiente na stack.

---

## 6. DEPENDÊNCIAS

- CV-EPIC-01 aprovado
- Ambiente Docker configurado (Redis + PostgreSQL)
- Mock de bureau definido (schema de resposta)

---

## 7. OBSERVAÇÕES

- Mock de bureau deve retornar scores variados por CPF para tornar a demo realista
- Considerar implementar score determinístico por CPF (mesmo CPF = mesmo score sempre) para demo consistente

---
*The Explorer — Solution Center Un2 | CreditVision MVP*
