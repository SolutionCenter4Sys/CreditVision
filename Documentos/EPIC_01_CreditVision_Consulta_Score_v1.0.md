# ÉPICO 01 — Consulta e Scoring de Crédito via API com Painel Analítico

> Documento elaborado com agente **The Visionary** (Solution Center UpStream)
> Data: 08/06/2026 | Versão: 1.0 | Status: Em Aprovação

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID do Épico** | CV-EPIC-01 |
| **Nome** | Consulta e Scoring de Crédito via API com Painel Analítico |
| **Produto** | CreditVision |
| **Release** | MVP — Release 1.0 |
| **Responsável** | Solution Center Un2 |
| **Status** | Em Aprovação |
| **Data de Criação** | 08/06/2026 |
| **Última Atualização** | 08/06/2026 |

---

## 2. RESUMO DO ÉPICO

A **CreditVision** é uma plataforma B2B de análise de crédito que oferece consulta de score, avaliação de risco e monitoramento de CPF/CNPJ via API REST e painel web. Permite que instituições financeiras, fintechs e varejistas tomem decisões de crédito com dados precisos, em tempo real e com rastreabilidade completa — reduzindo inadimplência e acelerando a concessão.

---

## 3. CONTEXTO E PROBLEMA DE NEGÓCIO

### 3.1 Problema Central

O mercado de concessão de crédito no Brasil enfrenta três problemas críticos:

1. **Latência decisória**: Processos manuais de análise de crédito levam de horas a dias, causando abandono de operações por parte do cliente final.
2. **Fragmentação de dados**: Empresas consomem múltiplos bureaus (Serasa, SPC, Quod, Boa Vista) sem consolidação, gerando custo operacional elevado e inconsistência de critérios.
3. **Falta de rastreabilidade**: Ausência de audit trail nas consultas dificulta compliance com BACEN, LGPD e regulações setoriais.

### 3.2 Benchmark de Mercado

| Player | Diferencial | Limitação |
|--------|-------------|-----------|
| **Serasa Experian** | Maior base de dados do Brasil | API legada, integração complexa, custo elevado |
| **Quod** | Dados positivos + negativos | Cobertura menor em PJ |
| **Boa Vista SCPC** | Forte em varejo | UI datada, sem painel analítico moderno |
| **Neurotech** | ML avançado | Só scoring, sem painel operacional |

**Oportunidade**: Nenhum player combina **API moderna + painel analítico consolidado + rastreabilidade LGPD** em um produto único acessível para médias empresas.

### 3.3 Contexto do Cliente

Empresas de médio porte (50–500 colaboradores) nos setores:
- Financeiras e cooperativas de crédito
- Fintechs de empréstimo pessoal e consignado
- Varejistas com crediário próprio
- Gestoras de cobrança e recuperação de crédito

---

## 4. PROPOSTA DE VALOR E BENEFÍCIO

### 4.1 ROI — Retorno sobre Investimento

#### Objetivos de Negócio Mapeados

| # | Objetivo | Tipo | Meta Quantificada |
|---|---------|------|------------------|
| 1 | Aumentar a Receita | Primário | +R$ 480k ARR em contratos B2B no ano 1 |
| 9 | Eficiência Operacional | Primário | Redução de 70% no tempo de análise de crédito |
| 17 | Novos Produtos ou Serviços | Secundário | Lançar produto de API de crédito inexistente no portfólio atual |
| 6 | Fidelização de Clientes | Secundário | NPS +15 pontos pela qualidade da ferramenta |

#### Investimento Estimado

| Item | Qtd | Período | Custo |
|------|-----|---------|-------|
| Desenvolvedor Backend Sênior | 1 | 3 meses | R$ 45.000 |
| Desenvolvedor Frontend Sênior | 1 | 3 meses | R$ 39.000 |
| Infraestrutura (AWS/GCP) | — | 3 meses | R$ 6.000 |
| Licenças e ferramentas | — | — | R$ 3.000 |
| QA e testes | — | 1 mês | R$ 12.000 |
| **TOTAL INVESTIMENTO** | | | **R$ 105.000** |

#### Retorno Esperado (Ano 1)

| Fonte de Retorno | Valor |
|-----------------|-------|
| 4 contratos B2B × R$ 10k/mês × 12 meses | R$ 480.000 |
| Redução de inadimplência interna (30% menor) | R$ 120.000 |
| Economia de mão de obra em análise manual | R$ 80.000 |
| **TOTAL RETORNO ESTIMADO** | **R$ 680.000** |

#### ROI e Payback

```
ROI (%) = (680.000 - 105.000) / 105.000 × 100 = 547%
Payback = 105.000 / (680.000 / 12) ≈ 1,9 meses
```

> **ROI de 547% com payback inferior a 2 meses** — baseado em premissas conservadoras de 4 contratos B2B.

#### Métricas de Sucesso (SMART)

| KPI | Meta | Prazo |
|-----|------|-------|
| Contratos B2B assinados | ≥ 4 | 6 meses após lançamento |
| Volume de consultas/mês | ≥ 50.000 | Mês 6 |
| Latência média da API | ≤ 800ms (p95) | Desde o lançamento |
| Disponibilidade da API | ≥ 99,5% | SLA contratual |
| Score NPS do produto | ≥ 45 | Mês 3 pós-lançamento |
| Taxa de renovação de contratos | ≥ 85% | Mês 12 |

#### Premissas do Cálculo de ROI

1. Custo hora desenvolvedor sênior: R$ 150/h (mercado SP, 2026)
2. 4 contratos B2B fechados no primeiro semestre pós-lançamento
3. Ticket médio de R$ 10.000/mês por contrato (API + suporte)
4. Redução de inadimplência baseada em benchmark Serasa (dados públicos 2025): uso de score reduz inadimplência em 25-35%
5. Integração com bureau externo fictício via contrato de dados — custo de dados não incluído nesta estimativa
6. Equipe já familiarizada com stack Java + Angular (sem curva de aprendizado)

---

## 5. DESCRIÇÃO DETALHADA

### 5.1 Capacidades do Sistema

A plataforma CreditVision entregará as seguintes capacidades no MVP:

**Consulta de Score:**
- Consulta de score de crédito para PF (CPF) e PJ (CNPJ) via API REST
- Retorno com score numérico, faixa semafórica, fatores positivos e negativos
- Cache inteligente com TTL de 6 horas para reduzir custo de consulta ao bureau
- Rate limiting por cliente (API key) para controle de consumo

**Painel Analítico Web:**
- Interface Angular com visualização gráfica do score (gauge chart)
- Histórico de consultas com filtros por período, documento e finalidade
- Exportação de relatórios em PDF
- Gestão de usuários e permissões por perfil (ADMIN, ANALISTA, CONSULTA)

**Alertas de Monitoramento:**
- Cadastro de CPF/CNPJ para monitoramento contínuo
- Notificação por e-mail/webhook quando score cair abaixo de threshold configurável
- Dashboard de documentos monitorados com status

### 5.2 Escopo In — O que será entregue no MVP

- ✅ API REST para consulta de score PF e PJ
- ✅ Autenticação JWT com roles (ADMIN, ANALISTA, CONSULTA)
- ✅ Painel web com consulta manual e histórico
- ✅ Gráfico semafórico de score (verde/amarelo/vermelho)
- ✅ Rate limiting (100 req/min por API key)
- ✅ Audit log de todas as consultas (LGPD)
- ✅ Monitoramento de documentos com alertas por e-mail
- ✅ API key management (geração, revogação, limites)
- ✅ Documentação OpenAPI/Swagger completa
- ✅ Deploy via Docker Compose (on-premise)

### 5.3 Fora de Escopo — MVP não inclui

- ❌ Integração com bureaus reais (mock inteligente no MVP)
- ❌ App mobile (iOS/Android)
- ❌ Score proprietário (usa score do bureau)
- ❌ Motor de decisão de crédito (aprovação/rejeição automática)
- ❌ Integração com ERPs (SAP, TOTVS)
- ❌ Relatório de crédito completo (apenas score no MVP)
- ❌ Multi-tenancy com isolamento de dados (single-tenant no MVP)

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério | Como Verificar |
|---|---------|----------------|
| CA-01 | API retorna score em ≤ 800ms para 95% das requisições | Teste de carga com k6 (1000 req simultâneos) |
| CA-02 | Autenticação JWT funciona com expiração de 8h | Teste com token expirado → 401 |
| CA-03 | Rate limit de 100 req/min por API key é aplicado | Enviar 101 req em 60s → 429 na 101ª |
| CA-04 | Todas as consultas são registradas no audit log | Verificar tabela tb_audit após cada consulta |
| CA-05 | Painel exibe score com gráfico semafórico correto | Score > 700 = verde, 400-699 = amarelo, < 400 = vermelho |
| CA-06 | Alertas são disparados quando score cai abaixo do threshold | Simular queda de score → e-mail recebido em < 5min |
| CA-07 | Dados de CPF/CNPJ são mascarados nos logs (LGPD) | Inspecionar logs → CPF aparece como ***.***.***-** |
| CA-08 | API documenta todos os endpoints no Swagger UI | Acessar /swagger-ui.html → todos os endpoints visíveis |
| CA-09 | Docker Compose sobe todo o ambiente em < 3 min | Executar `docker-compose up` em máquina limpa |
| CA-10 | Cobertura de testes backend ≥ 80% | Relatório JaCoCo pós `mvn test` |

---

## 7. FEATURES SUGERIDAS

| ID | Nome | Descrição | Prioridade | Estimativa |
|----|------|-----------|-----------|-----------|
| **CV-F01** | Consulta de Score via API | Endpoint REST para consulta de score PF/PJ com contratos bem definidos, cache e rate limit | Alta | 8 pts / ~40h |
| **CV-F02** | Painel Analítico Web | Interface Angular com gauge de score, histórico, filtros e exportação PDF | Alta | 13 pts / ~56h |
| **CV-F03** | Alertas de Monitoramento | Cadastro de documentos monitorados com notificação por e-mail quando score varia | Média | 8 pts / ~40h |
| **CV-F04** | Gestão de API Keys | CRUD de API keys com escopos, limites e revogação | Alta | 5 pts / ~24h |

---

## 8. PRÉ-CONDIÇÕES E DEPENDÊNCIAS

| Dependência | Tipo | Responsável | Status |
|------------|------|------------|--------|
| Contrato com bureau de dados (mock no MVP) | Técnica | Arquitetura | Simulado |
| Servidor de e-mail SMTP configurado | Infraestrutura | DevOps | Necessário |
| Certificado SSL (HTTPS) | Segurança | DevOps | Necessário |
| Definição de pricing da API com Comercial | Negócio | Produto | Pendente |
| Design System aprovado (cores, tipografia) | UX | Designer | Aprovado |

---

## 9. RISCOS

| ID | Risco | Probabilidade | Impacto | Mitigação |
|----|-------|--------------|---------|-----------|
| R-01 | Bureau externo indisponível em produção | Média | Alto | Cache de 6h + fallback com último score válido + circuit breaker |
| R-02 | Volume de consultas excede capacidade da infra | Baixa | Alto | Auto-scaling configurado + rate limiting por cliente |
| R-03 | LGPD — vazamento de dados sensíveis | Baixa | Crítico | Mascaramento em logs, criptografia at-rest, audit log imutável |
| R-04 | Latência alta do bureau externo > 2s | Média | Médio | Cache agressivo + timeout configurável + resposta assíncrona |
| R-05 | Adoção lenta pelo mercado | Média | Alto | Plano freemium + integração facilitada (SDK + Postman Collection) |

---

## 10. STAKEHOLDERS

| Papel | Nome/Área | Interesse |
|-------|----------|-----------|
| Product Owner | Solution Center Un2 | Entregas no prazo e dentro do orçamento |
| Tech Lead | Pierre (Peer Review) | Qualidade de código e segurança |
| Dev Backend | Noah | Implementação da API |
| Dev Frontend | Luna | Implementação do painel |
| QA | GherkinFlow + DataForge | Cobertura de testes e massa de dados |
| Cliente Demo | Bureau de Crédito | Aderência ao negócio e facilidade de integração |

---

## 11. MÉTRICAS DE SUCESSO

### Curto Prazo (0–3 meses pós-lançamento)
- API com uptime ≥ 99,5%
- Latência p95 ≤ 800ms
- 1º contrato B2B assinado
- 10.000 consultas/mês processadas

### Médio Prazo (3–6 meses)
- 4 contratos B2B ativos
- 50.000 consultas/mês
- NPS ≥ 45
- Zero incidentes críticos de segurança

### Longo Prazo (6–12 meses)
- 10+ contratos B2B
- Breakeven atingido
- Feature de score proprietário em roadmap
- Certificação de segurança (ISO 27001 em análise)

---

## 12. OBSERVAÇÕES E PRÓXIMOS PASSOS

### Próximos Passos Imediatos
1. ✅ Aprovação do épico pelos stakeholders
2. → Decomposição em Features (The Explorer — CV-F01, CV-F02, CV-F03, CV-F04)
3. → Elaboração de US Backend (Escritor Back)
4. → Elaboração de US Frontend (Escritor Front)
5. → Sprint Planning com Scrum Master
6. → Implementação (Noah + Luna)

### Referências
- [Serasa Developer Portal](https://developer.serasaexperian.com.br) — padrão de API de crédito
- BACEN Resolução 4.557 — Gerenciamento de Riscos
- LGPD (Lei 13.709/2018) — Tratamento de dados pessoais em operações de crédito
- Open Finance Brasil — padrões de API financeira

---

*Documento elaborado com agente **The Visionary** — Solution Center Un2 UpStream Pipeline*
*CreditVision © 2026 — Documento hipotético para demonstração de metodologia*
