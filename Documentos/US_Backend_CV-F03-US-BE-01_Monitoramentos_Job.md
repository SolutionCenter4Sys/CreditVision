# US Backend — CV-F03-US-BE-01 — CRUD de Monitoramentos e Job de Alertas

> Documento elaborado com agente **Escritor Back** — Solution Center UpStream
> Feature Pai: CV-F03 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F03-US-BE-01 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F03 — Alertas de Monitoramento |
| **US Frontend Relacionada** | CV-F03-US-FE-01 (Tela de Gestão de Monitoramentos) |
| **Complexidade** | Grande (G) — 13 Story Points / ~22h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** analista de crédito,
> **Quero** cadastrar documentos (CPF/CNPJ) para monitoramento contínuo com threshold de score,
> **Para que** eu seja notificado por e-mail quando o score cair abaixo do limite definido.

---

## 3. DESCRIÇÃO

CRUD completo de monitoramentos + job agendado (Spring Scheduler, a cada hora) que verifica o score dos documentos monitorados ativos e dispara e-mail quando score < threshold. Lógica de deduplicação evita spam (1 alerta por documento por hora). LGPD: documentos armazenados como hash + máscara.

---

## 4. ENDPOINTS

| Método | Rota | Descrição | Auth | Complexidade |
|--------|------|-----------|------|-------------|
| POST | /api/v1/monitoramento | Cadastrar novo monitoramento | JWT Bearer | M |
| GET | /api/v1/monitoramento | Listar monitoramentos do usuário | JWT Bearer | P |
| GET | /api/v1/monitoramento/{id} | Detalhe de um monitoramento | JWT Bearer | P |
| PATCH | /api/v1/monitoramento/{id}/desativar | Desativar monitoramento | JWT Bearer | P |
| GET | /api/v1/monitoramento/{id}/alertas | Histórico de alertas | JWT Bearer | P |

---

## 5. ESPECIFICAÇÃO DETALHADA DE CONTRATOS

### 5.1 POST /api/v1/monitoramento

**Request:**
```json
{
  "documento": "52998224725",
  "tipoDocumento": "CPF",
  "threshold": 600,
  "emailAlerta": "analista@empresa.com.br"
}
```

**Validações:**
```
documento:    required | algoritmo CPF/CNPJ válido
tipoDocumento: required | CPF | CNPJ
threshold:    required | min: 300 | max: 900
emailAlerta:  required | formato e-mail válido
```

**Response 201 Created:**
```json
{
  "id": "m0000001-0000-0000-0000-000000000001",
  "documentoMask": "529.***.***-25",
  "tipoDocumento": "CPF",
  "threshold": 600,
  "emailAlerta": "analista@empresa.com.br",
  "status": "MONITORANDO",
  "ultimoScore": null,
  "criadoEm": "2026-06-08T11:30:00Z"
}
```

**Response 409 — Monitoramento já existe para este documento:**
```json
{
  "status": 409,
  "message": "Já existe um monitoramento ativo para este documento.",
  "code": "MONITORAMENTO_DUPLICADO"
}
```

**Response 400 — Threshold inválido:**
```json
{
  "status": 400,
  "details": [
    { "field": "threshold", "message": "Threshold deve estar entre 300 e 900", "rejectedValue": 50 }
  ]
}
```

### 5.2 Job de Alertas — Spring Scheduler

```java
@Scheduled(fixedRate = 3600000) // A cada 1 hora
@Transactional
public void verificarMonitoramentos() {
    List<Monitoramento> ativos = monitoramentoRepository.findAllAtivos();

    for (Monitoramento m : ativos) {
        Score score = bureauPort.consultar(m.getDocumento(), TipoConsulta.RESUMIDA);
        m.setUltimoScore(score.valor());

        boolean abaixoDoThreshold = score.valor() < m.getThreshold();
        boolean dentroJanelaDeduplicacao = m.getUltimoAlerta() != null &&
            Duration.between(m.getUltimoAlerta(), LocalDateTime.now()).toHours() < 1;

        if (abaixoDoThreshold && !dentroJanelaDeduplicacao) {
            alertaEmailService.enviar(m, score);
            m.setStatus(StatusMonitoramento.EM_ALERTA);
            m.setUltimoAlerta(LocalDateTime.now());
        } else if (!abaixoDoThreshold && m.getStatus() == EM_ALERTA) {
            m.setStatus(StatusMonitoramento.MONITORANDO);
        }

        monitoramentoRepository.save(m);
    }
}
```

### 5.3 Template de E-mail de Alerta

```
Assunto: ⚠️ Alerta CreditVision — Score abaixo do limite

Olá,

Um documento sob seu monitoramento atingiu score abaixo do threshold configurado.

Documento:    529.***.***-25
Score atual:  [valor]
Threshold:    600
Faixa:        RUIM
Data/hora:    08/06/2026 às 11:30

Acesse o CreditVision para mais detalhes.

---
CreditVision | Este é um e-mail automático, não responda.
```

### 5.4 Modelo de Dados

```sql
CREATE TABLE tb_monitoramento (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  documento_hash  VARCHAR(64) NOT NULL,
  documento_mask  VARCHAR(20) NOT NULL,
  tipo_documento  VARCHAR(4) NOT NULL,
  threshold       SMALLINT NOT NULL CHECK (threshold BETWEEN 300 AND 900),
  email_alerta    VARCHAR(150) NOT NULL,
  status          VARCHAR(15) NOT NULL DEFAULT 'MONITORANDO',
  ultimo_score    SMALLINT,
  ultimo_alerta   TIMESTAMP,
  usuario_id      UUID NOT NULL REFERENCES tb_usuario(id),
  ativo           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(documento_hash, ativo)
);

CREATE TABLE tb_historico_alerta (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  monitoramento_id  UUID NOT NULL REFERENCES tb_monitoramento(id),
  score_no_momento  SMALLINT NOT NULL,
  threshold         SMALLINT NOT NULL,
  email_enviado     VARCHAR(150) NOT NULL,
  enviado_em        TIMESTAMP NOT NULL DEFAULT NOW()
);
```

### 5.5 Regras de Negócio

| ID | Regra | HTTP |
|----|-------|------|
| RN-001 | Um documento não pode ter dois monitoramentos ativos simultâneos | 409 |
| RN-002 | Threshold: mín. 300, máx. 900 | 400 |
| RN-003 | Desativar não exclui histórico de alertas | — |
| RN-004 | Deduplicação: 1 alerta por documento por janela de 1h | — |
| RN-005 | Documento armazenado apenas como hash + máscara (LGPD) | — |
| RN-006 | Job usa consulta RESUMIDA (menor custo de bureau) | — |

### 5.6 Segurança

- Usuário só acessa seus próprios monitoramentos (ANALISTA)
- ADMIN pode ver monitoramentos de todos
- E-mail de alerta contém documento mascarado (LGPD compliance)

### 5.7 Testes de Integração

```java
// Cadastrar monitoramento válido → 201
// Cadastrar com threshold < 300 → 400
// Cadastrar duplicado para mesmo documento → 409
// Job dispara alerta quando score < threshold
// Job não duplica alerta dentro de 1h
// Desativar monitoramento preserva histórico de alertas
// E-mail enviado contém documento mascarado
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Monitoramento cadastrado com sucesso e aparece na lista |
| CA-02 | Threshold fora de 300–900 retorna 400 |
| CA-03 | Duplicata para mesmo documento ativo retorna 409 |
| CA-04 | Job dispara alerta quando score < threshold |
| CA-05 | Segundo alerta dentro de 1h não é enviado |
| CA-06 | E-mail contém documento mascarado |
| CA-07 | Desativar monitoramento não apaga histórico de alertas |

---
*Escritor Back — Solution Center Un2 | CreditVision MVP*
