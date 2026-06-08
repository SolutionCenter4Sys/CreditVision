# US Backend — CV-F02-US-BE-01 — Histórico de Consultas de Score

> Documento elaborado com agente **Escritor Back** — Solution Center UpStream
> Feature Pai: CV-F02 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F02-US-BE-01 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F02 — Painel Analítico de Risco |
| **US Frontend Relacionada** | CV-F02-US-FE-03 (Histórico com Filtros) |
| **Complexidade** | Médio (M) — 5 Story Points / ~8h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** analista de crédito,
> **Quero** consultar o histórico paginado de consultas de score realizadas,
> **Para que** eu possa auditar operações, analisar padrões e exportar dados para relatórios.

---

## 3. DESCRIÇÃO

Endpoint REST que retorna o histórico de consultas de score com paginação, ordenação e filtros por período, tipo de documento e faixa de score. Documentos exibidos sempre mascarados (LGPD). Perfil ADMIN vê histórico de todos os usuários; ANALISTA e CONSULTA veem apenas os próprios.

---

## 4. ENDPOINTS

| Método | Rota | Descrição | Auth | Complexidade |
|--------|------|-----------|------|-------------|
| GET | /api/v1/credito/historico | Listar histórico paginado | JWT Bearer | M |
| GET | /api/v1/credito/historico/{protocolo} | Detalhe de uma consulta | JWT Bearer | P |

---

## 5. ESPECIFICAÇÃO DETALHADA DE CONTRATOS

### 5.1 GET /api/v1/credito/historico

**Query Parameters:**
```
page          integer  default: 0       Página (0-indexed)
size          integer  default: 20      Itens por página (max: 100)
sort          string   default: created_at,desc
dataInicio    string   ISO date (yyyy-MM-dd)  opcional
dataFim       string   ISO date (yyyy-MM-dd)  opcional
tipoDocumento string   CPF | CNPJ             opcional
faixa         string   EXCELENTE|BOM|REGULAR|RUIM|MUITO_RUIM  opcional
finalidade    string   CONCESSAO_CREDITO|MONITORAMENTO|...    opcional
```

**Response 200 OK:**
```json
{
  "content": [
    {
      "protocolo": "p0000001-0000-0000-0000-000000000001",
      "documentoMask": "529.***.***-25",
      "tipoDocumento": "CPF",
      "score": 742,
      "faixa": "BOM",
      "corFaixa": "VERDE",
      "finalidade": "CONCESSAO_CREDITO",
      "fromCache": false,
      "dataConsulta": "2026-06-08T09:15:00Z"
    }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20,
    "totalElements": 47,
    "totalPages": 3
  }
}
```

### 5.2 Modelo de Dados

Reutiliza `tb_consulta_score` (criada em CV-F01-US-BE-01).

**Query JPA com filtros dinâmicos:**
```java
// Specification pattern para filtros opcionais
Specification<ConsultaScoreEntity> spec = Specification
    .where(hasDataInicio(filtro.dataInicio()))
    .and(hasDataFim(filtro.dataFim()))
    .and(hasTipoDocumento(filtro.tipoDocumento()))
    .and(hasFaixa(filtro.faixa()))
    .and(hasUsuario(usuarioId, isAdmin));  // LGPD: escopo por perfil
```

### 5.3 Regras de Negócio

| ID | Regra | Detalhe |
|----|-------|---------|
| RN-001 | ADMIN vê histórico de todos os usuários | Sem filtro de usuário_id |
| RN-002 | ANALISTA e CONSULTA veem apenas suas próprias consultas | WHERE usuario_id = ? |
| RN-003 | Documento sempre retornado mascarado | documento_mask (nunca documento_hash) |
| RN-004 | Máximo 100 itens por página | Validação no DTO |
| RN-005 | Período máximo de consulta: 365 dias | Validação no service |

### 5.4 Testes de Integração

```java
// ANALISTA busca histórico → vê apenas suas consultas
// ADMIN busca histórico → vê consultas de todos
// Filtro por data funciona corretamente
// Paginação retorna totalElements correto
// Documento sempre mascarado no response
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Retorna 20 itens por padrão, ordenados por data decrescente |
| CA-02 | ANALISTA não vê consultas de outros usuários |
| CA-03 | Filtros de data, tipo e faixa funcionam combinados |
| CA-04 | Documento sempre mascarado no response |
| CA-05 | totalElements reflete corretamente o total com filtros aplicados |

---
*Escritor Back — Solution Center Un2 | CreditVision MVP*
