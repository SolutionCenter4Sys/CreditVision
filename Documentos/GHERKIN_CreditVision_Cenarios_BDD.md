# Cenários BDD — CreditVision — Plataforma de Análise de Crédito

> Documento elaborado com agente **GherkinFlow** — Solution Center QA
> Data: 08/06/2026 | Versão: 1.0 | Analista: GherkinFlow Agent
> Cobertura: Modo CURADO — Features CV-F01, CV-F02, CV-F03

---

## SUMÁRIO

| Tipo | Quantidade |
|------|-----------|
| Positivo | 8 |
| Negativo | 9 |
| Regressivo | 5 |
| **Total** | **22** |

---

## FEATURE CV-F01 — Consulta de Score via API

---

### Cenário 01 — [Positivo] Consulta de score para CPF válido com resultado completo

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista autenticado com perfil ANALISTA |
| **Quando** | Solicito consulta completa de score para um CPF válido com finalidade CONCESSAO_CREDITO |
| **Então** | O sistema retorna score numérico, faixa semafórica, fatores positivos e negativos e protocolo de rastreabilidade |
| **E** | A consulta é registrada no histórico de auditoria |
| **Referência** | `POST /api/v1/credito/score` → `ConsultarScoreService.execute()` → `BureauMockAdapter` |

---

### Cenário 02 — [Positivo] Consulta reutiliza cache quando mesmo documento é consultado dentro de 6 horas

| Campo | Valor |
|-------|-------|
| **Dado** | Um CPF já consultado há menos de 6 horas |
| **Quando** | Solicito nova consulta para o mesmo CPF |
| **Então** | O sistema retorna o resultado com `fromCache: true` e mesmos dados da consulta anterior |
| **E** | O tempo de resposta é inferior ao de uma consulta nova ao bureau |
| **Referência** | `RedisCacheAdapter.find()` → TTL 6h → `ScoreResponse.fromCache` |

---

### Cenário 03 — [Positivo] Consulta para CNPJ retorna score empresarial

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista autenticado |
| **Quando** | Solicito consulta de score para um CNPJ válido com finalidade MONITORAMENTO |
| **Então** | O sistema retorna score para pessoa jurídica com fatores específicos para empresas |
| **Referência** | `POST /api/v1/credito/score` com `tipoDocumento: CNPJ` |

---

### Cenário 04 — [Negativo] CPF com dígitos verificadores inválidos é rejeitado

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista autenticado |
| **Quando** | Solicito consulta informando um CPF que não passa na validação de dígitos verificadores |
| **Então** | O sistema recusa a solicitação com erro de validação |
| **E** | A mensagem indica especificamente o campo "documento" como inválido |
| **Referência** | `Documento.validarCpf()` → HTTP 400 → `details[].field = "documento"` |

---

### Cenário 05 — [Negativo] Solicitação sem autenticação é bloqueada

| Campo | Valor |
|-------|-------|
| **Dado** | Uma requisição sem token de autenticação |
| **Quando** | Solicito consulta de score |
| **Então** | O sistema bloqueia o acesso com erro de autenticação |
| **Referência** | `JwtAuthFilter` → HTTP 401 |

---

### Cenário 06 — [Negativo] Perfil CONSULTA não pode realizar consultas de score

| Campo | Valor |
|-------|-------|
| **Dado** | Um usuário autenticado com perfil CONSULTA (somente leitura) |
| **Quando** | Solicito consulta de score para qualquer documento |
| **Então** | O sistema bloqueia a operação por falta de permissão |
| **Referência** | `@PreAuthorize("hasRole('ANALISTA') or hasRole('ADMIN')")` → HTTP 403 |

---

### Cenário 07 — [Negativo] Rate limit bloqueia excesso de requisições por API key

| Campo | Valor |
|-------|-------|
| **Dado** | Uma API key que já atingiu 100 requisições no último minuto |
| **Quando** | Solicito mais uma consulta com a mesma API key |
| **Então** | O sistema bloqueia a requisição com erro de limite excedido |
| **E** | A resposta informa o tempo em segundos até liberar novas requisições |
| **Referência** | `RateLimitFilter` → `X-API-Key` → HTTP 429 → `retryAfterSeconds` |

---

### Cenário 08 — [Regressivo] ⚠️ Bureau indisponível retorna erro amigável sem expor detalhes técnicos

> **reg-note:** Cicatriz arquitetural — implementação de circuit breaker no `BureauMockAdapter`
> indica ocorrência passada de stack trace expostos ao cliente em falhas do bureau externo.
> Risco alto de regressão em refatorações do adapter ou troca de provedor de bureau.

| Campo | Valor |
|-------|-------|
| **Dado** | O serviço de bureau externo está simulado como indisponível |
| **Quando** | Solicito qualquer consulta de score |
| **Então** | O sistema retorna erro de serviço temporariamente indisponível com mensagem genérica ao cliente |
| **E** | Nenhum detalhe técnico interno é exposto na resposta |
| **Referência** | `BureauPort.consultar()` → `BureauUnavailableException` → `GlobalExceptionHandler` → HTTP 503 |

---

## FEATURE CV-F02 — Painel Analítico Web

---

### Cenário 09 — [Positivo] Score exibido com gauge verde para faixa BOA

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista autenticado no painel |
| **Quando** | Consulto um CPF cujo score retornado está na faixa BOM (600–749) |
| **Então** | O gauge exibe o marcador na zona verde com o valor numérico do score |
| **E** | Os fatores positivos são exibidos em destaque e os negativos em alerta |
| **Referência** | `ScoreGaugeComponent.getCorGauge('VERDE')` → `#2E7D32` |

---

### Cenário 10 — [Positivo] Histórico de consultas exibe resultados paginados

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista com mais de 20 consultas realizadas |
| **Quando** | Acesso a tela de histórico sem filtros ativos |
| **Então** | O sistema exibe os 20 registros mais recentes com controles de paginação |
| **E** | Cada registro mostra documento mascarado, score, data e protocolo |
| **Referência** | `GET /api/v1/credito/historico?page=0&size=20` → `HistoricoComponent` |

---

### Cenário 11 — [Positivo] Exportação de PDF gerada com dados do score consultado

| Campo | Valor |
|-------|-------|
| **Dado** | Um resultado de consulta visível no painel |
| **Quando** | Solicito exportação do resultado em PDF |
| **Então** | O sistema gera e baixa um arquivo PDF com score, faixa, fatores e protocolo da consulta |
| **Referência** | `ScoreConsultaComponent.onExportarPdf()` → `jsPDF` client-side |

---

### Cenário 12 — [Negativo] Formulário bloqueia consulta com CPF em formato inválido

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista no formulário de consulta |
| **Quando** | Informo um CPF com menos de 11 dígitos e tento submeter |
| **Então** | O sistema bloqueia a submissão e sinaliza o campo documento como inválido |
| **E** | O botão de consulta permanece desabilitado enquanto o erro persiste |
| **Referência** | `ScoreFormComponent.cpfCnpjValidator()` → `form.invalid` → submit bloqueado |

---

### Cenário 13 — [Negativo] Erro de API exibido ao usuário sem expor detalhes técnicos

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista realizando uma consulta no painel |
| **Quando** | A API retorna um erro (bureau indisponível ou timeout) |
| **Então** | O sistema exibe uma mensagem amigável via snackbar |
| **E** | Nenhum stack trace ou mensagem técnica é exibida ao usuário |
| **Referência** | `ScoreConsultaComponent` → `error$` → `MatSnackBar.open()` |

---

### Cenário 14 — [Negativo] Usuário sem perfil ANALISTA não consegue submeter consulta

| Campo | Valor |
|-------|-------|
| **Dado** | Um usuário autenticado com perfil CONSULTA |
| **Quando** | Acesso a tela de consulta de score |
| **Então** | O sistema não exibe o formulário de consulta ou desabilita o botão de submit |
| **Referência** | `AuthGuard` → `ROLE_ANALISTA` → formulário oculto/desabilitado |

---

### Cenário 15 — [Regressivo] Gauge exibe cor correta para todos os valores extremos de faixa

> **reg-note:** Lógica de mapeamento de cor implementada como `Record<CorFaixa, string>` no
> `ScoreGaugeComponent`. Alterações no enum `CorFaixa` no backend (ex: nova faixa) sem
> atualização do frontend geram exibição incorreta sem erro de compilação.
> Risco de regressão em atualizações de contrato de API.

| Campo | Valor |
|-------|-------|
| **Dado** | Um resultado de consulta com score em cada faixa (EXCELENTE, BOM, REGULAR, RUIM, MUITO_RUIM) |
| **Quando** | O painel exibe os resultados de cada faixa |
| **Então** | O gauge exibe cor verde para EXCELENTE e BOM, amarelo para REGULAR, vermelho para RUIM e MUITO_RUIM |
| **Referência** | `ScoreGaugeComponent.getCorGauge()` → mapeamento de cores por faixa |

---

### Cenário 16 — [Regressivo] Loading state desabilita formulário durante chamada à API

> **reg-note:** Comportamento crítico de UX. Ausência de desabilitamento durante loading
> permite dupla submissão, gerando consultas duplicadas e custos extras no bureau.
> Risco de regressão em refatorações do NgRx effect.

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista submetendo uma consulta |
| **Quando** | A chamada à API está em andamento (estado loading) |
| **Então** | O formulário fica desabilitado e o spinner é exibido |
| **E** | Nenhuma segunda submissão é possível enquanto a primeira não finaliza |
| **Referência** | `selectScoreLoading` → `[disabled]="loading \| async"` no formulário |

---

## FEATURE CV-F03 — Alertas de Monitoramento

---

### Cenário 17 — [Positivo] Usuário cadastra CPF para monitoramento com threshold personalizado

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista na tela de monitoramentos |
| **Quando** | Cadastro um CPF válido com threshold de 600 e e-mail de notificação |
| **Então** | O sistema confirma o cadastro e o documento aparece na lista com status "Monitorando" |
| **Referência** | `POST /api/v1/monitoramento` → `MonitoramentoService.cadastrar()` |

---

### Cenário 18 — [Positivo] Alerta é disparado quando score cai abaixo do threshold

| Campo | Valor |
|-------|-------|
| **Dado** | Um CPF monitorado com threshold de 600 cujo score atual é 580 |
| **Quando** | O job de verificação executa a verificação periódica |
| **Então** | O sistema envia e-mail de alerta para o endereço cadastrado |
| **E** | O documento é marcado com status "Em Alerta" na lista de monitoramentos |
| **Referência** | `MonitoramentoScheduler` → `AlertaService.dispararAlerta()` → `JavaMailSender` |

---

### Cenário 19 — [Negativo] Threshold fora do intervalo válido (300–900) é rejeitado

| Campo | Valor |
|-------|-------|
| **Dado** | Um analista tentando cadastrar monitoramento |
| **Quando** | Informo threshold igual a 50 (abaixo do mínimo de 300) |
| **Então** | O sistema rejeita o cadastro com erro de validação no campo threshold |
| **Referência** | `@Min(300) @Max(900)` em `MonitoramentoRequest.threshold` → HTTP 400 |

---

### Cenário 20 — [Negativo] Mesmo documento não pode ter dois monitoramentos ativos simultaneamente

| Campo | Valor |
|-------|-------|
| **Dado** | Um CPF já cadastrado para monitoramento ativo |
| **Quando** | Solicito novo monitoramento para o mesmo CPF |
| **Então** | O sistema rejeita com erro de conflito informando que já existe monitoramento ativo |
| **Referência** | `MonitoramentoService.cadastrar()` → `RN-MON-001` → HTTP 409 |

---

### Cenário 21 — [Regressivo] ⚠️ E-mail de alerta contém documento mascarado (LGPD)

> **reg-note:** Requisito LGPD crítico. O template de e-mail usa `documento_mask`
> (ex: "529.***.***-25") e não o documento em claro. Qualquer refatoração no
> `AlertaEmailTemplate` que substitua `documento_mask` por `documento_hash` ou
> documento original viola a LGPD e gera risco regulatório severo.

| Campo | Valor |
|-------|-------|
| **Dado** | Um CPF monitorado com alerta disparado |
| **Quando** | O e-mail de alerta é enviado ao usuário |
| **Então** | O corpo do e-mail exibe o CPF mascarado (ex: 529.***.***-25) e não o número completo |
| **Referência** | `AlertaEmailTemplate` → `documento_mask` field → LGPD compliance |

---

### Cenário 22 — [Regressivo] Job de monitoramento não dispara alerta duplicado para mesma queda de score

> **reg-note:** Guard `ultimoAlertaEm` na entidade `Monitoramento` previne spam de alertas.
> Lógica implementada como proteção após incidente de loop de alertas em ambiente de testes.
> Risco de regressão se a condição de deduplicação for removida durante otimizações de performance.

| Campo | Valor |
|-------|-------|
| **Dado** | Um documento com alerta já disparado na última hora |
| **Quando** | O job executa nova verificação e o score ainda está abaixo do threshold |
| **Então** | O sistema não envia novo e-mail de alerta (deduplicação por janela de 1h) |
| **Referência** | `MonitoramentoScheduler` → `ultimoAlertaEm` check → sem envio duplicado |

---

## NOTAS DE EXECUÇÃO

### Ambiente Recomendado para Testes
- Backend: Spring Boot rodando via `docker-compose up`
- Frontend: Angular em `http://localhost:4200`
- Banco: PostgreSQL com massa do DataForge aplicada
- SMTP: Mailhog (captura e-mails localmente sem envio real)

### Dados de Teste Sugeridos

| CPF | Score Mockado | Faixa |
|-----|-------------|-------|
| 52998224725 | 742 | BOM (VERDE) |
| 34879381543 | 312 | RUIM (VERMELHO) |
| 61984725319 | 891 | EXCELENTE (VERDE) |
| 48125763937 | 541 | REGULAR (AMARELO) |
| 75361928437 | 189 | MUITO_RUIM (VERMELHO) |

---

*GherkinFlow — Solution Center QA | CreditVision MVP*
*Cenários gerados por análise de especificações upstream (Épico + Features + US)*
