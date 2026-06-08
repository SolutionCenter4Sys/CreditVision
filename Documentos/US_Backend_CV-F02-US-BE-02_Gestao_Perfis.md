# US Backend — CV-F02-US-BE-02 — Gestão de Perfis e Permissões

> Documento elaborado com agente **Escritor Back** — Solution Center UpStream
> Feature Pai: CV-F02 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F02-US-BE-02 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F02 — Painel Analítico de Risco |
| **US Frontend Relacionada** | CV-F02-US-FE-01 (Login — dados do usuário logado) |
| **Complexidade** | Pequeno (P) — 2 Story Points / ~4h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** sistema CreditVision,
> **Quero** expor os dados do usuário autenticado e seus perfis/permissões,
> **Para que** o frontend possa renderizar menus, botões e rotas conforme o perfil do usuário.

---

## 3. DESCRIÇÃO

Endpoint que retorna os dados do usuário autenticado (nome, e-mail, perfil, permissões). Usado pelo frontend logo após o login para montar a navegação e aplicar os guards de rota. Complementa a US de autenticação (CV-F01-US-BE-02).

---

## 4. ENDPOINTS

| Método | Rota | Descrição | Auth | Complexidade |
|--------|------|-----------|------|-------------|
| GET | /api/v1/auth/me | Retornar perfil do usuário logado | JWT Bearer | P |
| GET | /api/v1/usuarios/perfis | Listar perfis disponíveis (admin) | JWT + ADMIN | P |

---

## 5. ESPECIFICAÇÃO DETALHADA DE CONTRATOS

### 5.1 GET /api/v1/auth/me

**Response 200 OK:**
```json
{
  "id": "b1000000-0000-0000-0000-000000000002",
  "nome": "Ana Vaz",
  "email": "ana.vaz@creditvision.com.br",
  "perfil": "ANALISTA",
  "permissoes": [
    "credito:consultar",
    "credito:historico:ler",
    "monitoramento:gerenciar"
  ],
  "ativo": true,
  "ultimoLogin": "2026-06-08T09:00:00Z"
}
```

### 5.2 Mapeamento de Permissões por Perfil

| Perfil | Permissões |
|--------|-----------|
| ADMIN | Todas as permissões + gerenciar usuários + ver histórico global |
| ANALISTA | credito:consultar, credito:historico:ler, monitoramento:gerenciar |
| CONSULTA | credito:historico:ler (somente leitura) |

### 5.3 Regras de Negócio

| ID | Regra |
|----|-------|
| RN-001 | Endpoint requer token JWT válido e ativo |
| RN-002 | Usuário inativo retorna 403 mesmo com token válido |
| RN-003 | Permissões derivadas do perfil (não configuráveis por usuário no MVP) |

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Retorna dados corretos do usuário autenticado |
| CA-02 | Lista de permissões bate com o perfil do usuário |
| CA-03 | Token inválido retorna 401 |
| CA-04 | Usuário inativo com token ainda válido retorna 403 |

---
*Escritor Back — Solution Center Un2 | CreditVision MVP*
