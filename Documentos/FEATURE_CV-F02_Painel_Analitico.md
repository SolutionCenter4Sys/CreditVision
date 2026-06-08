# FEATURE CV-F02 — Painel Analítico de Risco

> Documento elaborado com agente **The Explorer** — Solution Center UpStream
> Épico Pai: CV-EPIC-01 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F02 |
| **Nome** | Painel Analítico de Risco Web |
| **Épico Pai** | CV-EPIC-01 — CreditVision |
| **Status** | Especificado |
| **Complexidade Geral** | Grande (G) |

---

## 2. RESUMO

Interface Angular com visualização completa de score de crédito: gauge chart semafórico, histórico de consultas com filtros, detalhamento de fatores de risco e exportação de relatório — tudo com controle de acesso por perfil (ADMIN / ANALISTA / CONSULTA).

---

## 3. DESCRIÇÃO

### Solução Técnica Proposta

SPA Angular 17+ com Clean Architecture (Domain → Data → App → Presentation). NgRx para gerenciamento de estado, Angular Material para componentes UI, Chart.js integrado via wrapper Angular para o gauge de score. Autenticação JWT com refresh token, guards de rota por perfil.

```
Browser (Angular SPA)
  → NgRx Store (estado global)
  → HTTP Interceptor (JWT + TraceID)
  → Spring Boot API (/api/v1/credito/*)
```

### Stack Técnico
- **Framework**: Angular 17+, TypeScript 5, Standalone Components
- **State**: NgRx (Actions, Reducers, Effects, Selectors)
- **UI**: Angular Material 17+, Chart.js (gauge)
- **HTTP**: HttpClient + Interceptors
- **Testes**: Jasmine + Karma, >90% coverage

### Escopo In
- ✅ Tela de consulta manual de score (CPF/CNPJ)
- ✅ Gauge chart semafórico (verde/amarelo/vermelho)
- ✅ Cards com fatores positivos e negativos
- ✅ Histórico de consultas com paginação e filtros
- ✅ Exportação de resultado em PDF (client-side)
- ✅ Login / Logout com JWT
- ✅ Controle de acesso por perfil (route guards)
- ✅ Tema personalizado CreditVision (azul corporativo)

### Fora de Escopo
- ❌ App mobile/PWA
- ❌ Dashboard com múltiplos gráficos (Fase 2)
- ❌ Integração com CRM/ERP
- ❌ White-label por cliente

### Premissas Técnicas
1. API Backend (CV-F01) disponível e documentada
2. Design System: Angular Material com customização de tema (azul #1565C0)
3. PDF gerado client-side via jsPDF (sem servidor)
4. WCAG 2.1 Nível AA obrigatório (contraste, teclado, screen reader)
5. Responsivo: Desktop (prioridade) + Tablet (suporte)

---

## 4. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Gauge exibe score com cor correta (verde >700, amarelo 400-699, vermelho <400) |
| CA-02 | Usuário sem perfil ANALISTA não vê botão de consulta |
| CA-03 | Histórico pagina corretamente (20 itens/página) |
| CA-04 | Loading spinner exibido durante chamada à API |
| CA-05 | Exportar PDF gera arquivo com dados do score |
| CA-06 | Formulário valida CPF antes de submeter |
| CA-07 | Página acessível via teclado (Tab + Enter) |
| CA-08 | Score exibido com contraste ≥ 4.5:1 (WCAG AA) |

---

## 5. USER STORIES

### 5.1 Frontend

| ID | Título | Complexidade |
|----|--------|-------------|
| CV-F02-US-FE-01 | Tela de Login e Autenticação | P |
| CV-F02-US-FE-02 | Painel Principal — Consulta e Gauge de Score | G |
| CV-F02-US-FE-03 | Histórico de Consultas com Filtros | M |

### 5.2 Backend

| ID | Título | Endpoints | Complexidade |
|----|--------|-----------|-------------|
| CV-F02-US-BE-01 | Histórico de Consultas | GET /api/v1/credito/historico | M |
| CV-F02-US-BE-02 | Gestão de Perfis e Permissões | GET /api/v1/usuarios/perfil | P |

### 5.3 Mapeamento FE ↔ BE

| US Frontend | US Backend |
|------------|-----------|
| CV-F02-US-FE-01 (Login) | CV-F01-US-BE-02 (Auth) |
| CV-F02-US-FE-02 (Gauge Score) | CV-F01-US-BE-01 (POST /score) |
| CV-F02-US-FE-03 (Histórico) | CV-F02-US-BE-01 (GET /historico) |

### 5.4 Estimativa de Esforço

| US | Tipo | Complexidade | Story Points | Horas |
|----|------|-------------|-------------|-------|
| CV-F02-US-FE-01 | Frontend | P | 3 | 5h |
| CV-F02-US-FE-02 | Frontend | G | 13 | 22h |
| CV-F02-US-FE-03 | Frontend | M | 5 | 9h |
| CV-F02-US-BE-01 | Backend | M | 5 | 8h |
| CV-F02-US-BE-02 | Backend | P | 2 | 4h |
| **TOTAL FRONTEND** | | | **21** | **36h** |
| **TOTAL BACKEND** | | | **7** | **12h** |
| **TOTAL FEATURE** | | | **28** | **48h** |

---

## 6. DEPENDÊNCIAS

- CV-F01 implementada (API de score disponível)
- JWT Auth Service funcionando
- Design tokens definidos (cores CreditVision)

---
*The Explorer — Solution Center Un2 | CreditVision MVP*
