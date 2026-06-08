# FEATURE CV-F03 — Alertas de Monitoramento de CPF/CNPJ

> Documento elaborado com agente **The Explorer** — Solution Center UpStream
> Épico Pai: CV-EPIC-01 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F03 |
| **Nome** | Alertas de Monitoramento de CPF/CNPJ |
| **Épico Pai** | CV-EPIC-01 — CreditVision |
| **Status** | Especificado |
| **Complexidade Geral** | Médio (M) |

---

## 2. RESUMO

Permite que o usuário cadastre CPFs e CNPJs para monitoramento contínuo. O sistema verifica periodicamente o score desses documentos (job agendado) e dispara alertas por e-mail quando o score cai abaixo de um threshold configurável pelo usuário.

---

## 3. DESCRIÇÃO

### Solução Técnica Proposta

Job agendado com Spring Scheduler (a cada hora) que consulta o score dos documentos monitorados ativos. Quando score < threshold configurado, envia e-mail via Spring Mail (SMTP) e registra o alerta. Frontend Angular exibe lista de documentos monitorados com status (Normal / Em Alerta) e histórico de alertas disparados.

```
Spring Scheduler (cron: @hourly)
  → MonitoramentoService
    → ScorePort (reutiliza CV-F01)
    → AlertaPort (e-mail SMTP)
    → MonitoramentoRepository (PostgreSQL)
```

### Stack Técnico
- **Backend**: Spring Scheduler, Spring Mail, JavaMailSender
- **Banco**: PostgreSQL (tb_monitoramento, tb_alerta)
- **Frontend**: Angular + NgRx + Angular Material

### Escopo In
- ✅ CRUD de documentos monitorados (CPF/CNPJ + threshold + e-mail)
- ✅ Job agendado a cada hora para verificação
- ✅ Envio de e-mail HTML quando score < threshold
- ✅ Tela de gestão de monitoramentos ativos
- ✅ Histórico de alertas disparados

### Fora de Escopo
- ❌ Alertas por SMS ou WhatsApp (Fase 2)
- ❌ Webhook para sistemas externos
- ❌ Frequência de verificação customizável por cliente
- ❌ Alertas de melhora de score (só queda)

### Premissas Técnicas
1. SMTP configurado via variável de ambiente
2. Reutiliza ScorePort da CV-F01 (sem chamada duplicada ao bureau)
3. Um documento pode ter apenas um monitoramento ativo por vez
4. Threshold válido: 300–900 (faixa do score)

---

## 4. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Usuário consegue cadastrar CPF com threshold e e-mail de alerta |
| CA-02 | Job executa a cada hora e verifica todos os documentos ativos |
| CA-03 | E-mail enviado quando score cai abaixo do threshold |
| CA-04 | E-mail contém: documento mascarado, score atual, threshold, data |
| CA-05 | Tela lista documentos monitorados com status (Normal/Em Alerta) |
| CA-06 | Usuário pode desativar monitoramento sem excluir o histórico |

---

## 5. USER STORIES

### 5.1 Frontend

| ID | Título | Complexidade |
|----|--------|-------------|
| CV-F03-US-FE-01 | Tela de Gestão de Monitoramentos | M |

### 5.2 Backend

| ID | Título | Endpoints | Complexidade |
|----|--------|-----------|-------------|
| CV-F03-US-BE-01 | CRUD de Monitoramentos + Job de Alertas | POST/GET/DELETE /api/v1/monitoramento | G |

### 5.3 Mapeamento FE ↔ BE

| US Frontend | US Backend |
|------------|-----------|
| CV-F03-US-FE-01 (Gestão Monitoramentos) | CV-F03-US-BE-01 (CRUD + Job) |

### 5.4 Estimativa de Esforço

| US | Tipo | Complexidade | Story Points | Horas |
|----|------|-------------|-------------|-------|
| CV-F03-US-FE-01 | Frontend | M | 5 | 9h |
| CV-F03-US-BE-01 | Backend | G | 13 | 22h |
| **TOTAL FRONTEND** | | | **5** | **9h** |
| **TOTAL BACKEND** | | | **13** | **22h** |
| **TOTAL FEATURE** | | | **18** | **31h** |

---

## 6. DEPENDÊNCIAS

- CV-F01 implementada (ScorePort disponível)
- SMTP configurado no ambiente
- CV-F02 (painel base para a tela de monitoramentos)

---

## 7. CONSOLIDADO DO ÉPICO

| Feature | Frontend | Backend | Total |
|---------|---------|---------|-------|
| CV-F01 Score API | 16h | 32h | 48h |
| CV-F02 Painel | 36h | 12h | 48h |
| CV-F03 Alertas | 9h | 22h | 31h |
| **TOTAL MVP** | **61h** | **66h** | **127h** |

> MVP completo estimado em **~127 horas** (~16 dias úteis para 1 dev full-stack ou ~8 dias com 2 devs paralelos)

---
*The Explorer — Solution Center Un2 | CreditVision MVP*
