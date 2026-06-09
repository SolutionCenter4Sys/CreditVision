# Evidências de Testes — CreditVision MVP
**Data de execução:** 09/06/2026  
**Ambiente:** localhost:4200 (Angular) + localhost:8080 (Spring Boot) + PostgreSQL  
**Framework de Testes:** Playwright v1.x | Chromium headless  
**Total de Cenários BDD:** 22 (GherkinFlow)  
**Cenários Automatizados:** 19 testes E2E  

---

## Resultado da Última Execução

| Status | Quantidade |
|--------|-----------|
| ✅ Passou | 18 |
| ❌ Falhou | 1 (C-IA — bug de backend corrigido, pendente reinicialização) |
| ⏭️ Pulado | 0 |
| **Total** | **19** |

---

## Cobertura por Feature

### CV-F02 — Autenticação (4/4 ✅)
| ID | Cenário | Resultado |
|----|---------|-----------|
| C09-POS | Login com credenciais válidas redireciona para tela principal | ✅ PASSOU |
| C12-NEG | Login com senha incorreta exibe mensagem de erro | ✅ PASSOU |
| C14-NEG | Acesso direto à rota protegida redireciona para /login | ✅ PASSOU |
| C-ACC | Atalho de demo faz login automaticamente | ✅ PASSOU |

### CV-F01 — Consulta de Score (5/5 ✅)
| ID | Cenário | Resultado |
|----|---------|-----------|
| C01-POS | CPF válido retorna score com protocolo de rastreabilidade | ✅ PASSOU |
| C03-POS | CNPJ válido retorna score empresarial | ✅ PASSOU |
| C04-NEG | CPF com dígitos inválidos é rejeitado pelo formulário | ✅ PASSOU |
| C-FIN | Finalidade MONITORAMENTO exibe painel de monitoramento | ✅ PASSOU |
| C-FIN | Finalidade PARCERIA_COMERCIAL oculta score (LGPD) | ✅ PASSOU |
| C-ATALHO | Atalho de demo preenche CPF automaticamente | ✅ PASSOU |

### CV-F01 — Resultado do Score (4/5 ⚠️)
| ID | Cenário | Resultado |
|----|---------|-----------|
| C09-POS | Gauge exibe score numérico e faixa EXCELENTE | ✅ PASSOU |
| C01-POS | Fatores de risco são exibidos no resultado | ✅ PASSOU |
| C-IA | Explicação IA exibida no resultado | ❌ BUG CORRIGIDO — aguarda reinicialização do backend |
| C-PROT | Protocolo de rastreabilidade exibido | ✅ PASSOU |
| C-VOLTAR | Botão Nova Consulta retorna ao formulário | ✅ PASSOU |

### CV-F02 — Histórico (1/1 ✅)
| ID | Cenário | Resultado |
|----|---------|-----------|
| C10-POS | Histórico carrega tabela com consultas realizadas | ✅ PASSOU |

### CV-F02 — Dashboard (1/1 ✅)
| ID | Cenário | Resultado |
|----|---------|-----------|
| C-DASH | Dashboard exibe métricas e KPIs | ✅ PASSOU |

### CV-F01 — Concessão de Crédito (2/2 ✅)
| ID | Cenário | Resultado |
|----|---------|-----------|
| C-CREDITO-POS | Parecer APROVADO para CPF com score EXCELENTE | ✅ PASSOU |
| C-CREDITO-NEG | Parecer exibido para CPF com score baixo | ✅ PASSOU |

---

## Bug Identificado e Corrigido

**Bug:** `ScoreJpaAdapter.toModel()` descartava o campo `explicacaoIA` ao persistir no banco, retornando sempre `null`.  
**Impacto:** Card "Análise Inteligente" nunca exibido no frontend com backend real.  
**Arquivo corrigido:** `backend/src/.../ScoreJpaAdapter.java`  
**Correção:** Adicionado método `toModelEnriquecido()` que preserva `explicacaoIA` e `fatoresRisco` do objeto de entrada.  
**Status:** Corrigido. Requer reinicialização do backend para validação.

---

## Dados de Teste Utilizados

| Documento | Tipo | Score | Faixa | Uso |
|-----------|------|-------|-------|-----|
| 529.982.247-25 | CPF | 742 pts | BOM | Consulta padrão |
| 111.444.777-35 | CPF | 856 pts | EXCELENTE | Gauge e crédito aprovado |
| 548.631.290/0001-52 | CNPJ | ~540 pts | REGULAR | Score empresarial |
| 12345678900 | CPF | — | Inválido | Validação de formulário |
| 348.793.815-43 | CPF | ~312 pts | RUIM | Fatores de risco |
| 619.847.253-19 | CPF | ~350 pts | MUITO RUIM | Navegação de volta |

---

## Artefatos Gerados

```
Evidências - testes/
├── EVIDENCIAS_TESTES_CreditVision.md   ← este arquivo
├── videos/                              ← gravações .webm dos testes que falharam
├── screenshots/                         ← capturas dos momentos de falha
└── report/                              ← relatório HTML interativo (Playwright)
```

---

## Como Visualizar o Relatório Completo

```powershell
cd "C:\PROJETOS SOLUTION\CREDITVISION\CreditVision\frontend"
npx playwright show-report
```

---

*Gerado automaticamente pelo pipeline QA — GherkinFlow + DataForge + Playwright Agent*  
*Solution Center Un2 — BMAD Pipeline Demo | CreditVision MVP*
