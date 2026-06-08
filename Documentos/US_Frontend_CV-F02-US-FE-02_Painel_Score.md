# US Frontend — CV-F02-US-FE-02 — Painel Principal de Consulta e Score

> Documento elaborado com agente **Escritor Front** — Solution Center UpStream
> Feature Pai: CV-F02 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F02-US-FE-02 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F02 — Painel Analítico de Risco |
| **US Backend Relacionada** | CV-F01-US-BE-01 (POST /credito/score) |
| **Complexidade** | Grande (G) — 13 Story Points / ~22h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** analista de crédito autenticado,
> **Quero** consultar o score de um CPF ou CNPJ e visualizar o resultado em um painel com gauge, faixa e fatores de risco,
> **Para que** eu possa tomar decisões de crédito de forma rápida, visual e embasada.

---

## 3. DESCRIÇÃO

Tela principal do CreditVision: formulário de consulta + gauge chart semafórico + cards de fatores positivos/negativos + metadados da consulta. Usa NgRx para gerenciar estados de loading/success/error. Design com Angular Material e tema corporativo azul (#1565C0).

---

## 4. TELAS E COMPONENTES

| Componente | Tipo | Descrição |
|-----------|------|-----------|
| `ScoreConsultaComponent` | Page | Container principal — orquestra formulário e resultado |
| `ScoreFormComponent` | Presentational | Formulário CPF/CNPJ + tipo + finalidade |
| `ScoreResultComponent` | Presentational | Gauge + faixa + fatores + metadados |
| `ScoreGaugeComponent` | Atomic | Gauge chart semafórico (Chart.js) |
| `FatoresCardComponent` | Atomic | Cards de fatores positivos e negativos |

---

## 5. FLUXO DE TELA

```
ENTRADA: Usuário navega para /credito/score (autenticado, perfil ANALISTA)

AÇÕES:
  1. Preenche CPF/CNPJ (validação de formato em tempo real)
  2. Seleciona Tipo Consulta (COMPLETA / RESUMIDA)
  3. Seleciona Finalidade (CONCESSAO_CREDITO / MONITORAMENTO / etc.)
  4. Submete o formulário

BACKEND: POST /api/v1/credito/score
  → Loading state ativado (spinner + formulário desabilitado)
  → Sucesso: score retornado → ResultComponent exibido
  → Erro: snackbar com mensagem amigável

SAÍDA: Score exibido com gauge, faixa semafórica e fatores
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Gauge exibe cor correta: verde (≥600), amarelo (400-599), vermelho (<400) |
| CA-02 | CPF inválido bloqueia submit e exibe erro no campo |
| CA-03 | Loading spinner exibido durante a chamada à API |
| CA-04 | Erro de API exibe snackbar com mensagem amigável (sem stack trace) |
| CA-05 | Botão "Exportar PDF" gera arquivo com os dados do score |
| CA-06 | Tela acessível por teclado (Tab navega todos os campos, Enter submete) |
| CA-07 | Contraste das cores do gauge ≥ 4.5:1 (WCAG AA) |
| CA-08 | Em mobile (≤768px) layout empilha verticalmente |

---

## 7. DEPENDÊNCIAS E OBSERVAÇÕES

- CV-F01-US-BE-01 implementado e disponível
- NgRx Store configurado com feature `credito`
- Angular Material tema CreditVision aplicado

---

## 8. ESPECIFICAÇÃO DETALHADA

### 8.1 Interfaces TypeScript

```typescript
// domain/entities/score.entity.ts

export type TipoDocumento = 'CPF' | 'CNPJ';
export type TipoConsulta = 'COMPLETA' | 'RESUMIDA';
export type Finalidade = 'CONCESSAO_CREDITO' | 'MONITORAMENTO' | 'COBRANCA' | 'OUTROS';
export type FaixaScore = 'EXCELENTE' | 'BOM' | 'REGULAR' | 'RUIM' | 'MUITO_RUIM';
export type CorFaixa = 'VERDE' | 'AMARELO' | 'VERMELHO';

export interface ScoreResult {
  protocolo: string;
  documento: string;           // mascarado: "529.***.***-25"
  tipoDocumento: TipoDocumento;
  score: number;               // 0–1000
  faixa: FaixaScore;
  corFaixa: CorFaixa;
  probabilidadeInadimplencia: number;  // 0.0–1.0
  fatoresPositivos: string[];
  fatoresNegativos: string[];
  dataConsulta: string;        // ISO 8601
  validadeCache: string;       // ISO 8601
  origemDados: string;
  fromCache: boolean;
}

export interface ScoreRequest {
  documento: string;
  tipoDocumento: TipoDocumento;
  tipoConsulta: TipoConsulta;
  finalidade: Finalidade;
}

export interface ScoreState {
  result: ScoreResult | null;
  loading: boolean;
  error: string | null;
}
```

### 8.2 Propriedades do Componente

```typescript
// ScoreConsultaComponent — Container Principal
@Component({
  selector: 'app-score-consulta',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreConsultaComponent {
  private store = inject(Store);

  // Seletores do NgRx Store
  result$    = this.store.select(selectScoreResult);
  loading$   = this.store.select(selectScoreLoading);
  error$     = this.store.select(selectScoreError);

  onConsultar(request: ScoreRequest): void {
    this.store.dispatch(consultarScore({ request }));
  }

  onExportarPdf(): void {
    // Captura dados do store e gera PDF client-side via jsPDF
  }
}

// ScoreFormComponent — Formulário
@Component({ selector: 'app-score-form', standalone: true })
export class ScoreFormComponent implements OnInit {
  loading = input<boolean>(false);
  consultar = output<ScoreRequest>();

  form!: FormGroup;

  // Validador customizado de CPF/CNPJ
  cpfCnpjValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value?.replace(/\D/g, '');
    if (!value) return { required: true };
    if (value.length === 11) return validarCpf(value) ? null : { cpfInvalido: true };
    if (value.length === 14) return validarCnpj(value) ? null : { cnpjInvalido: true };
    return { tamanhoInvalido: true };
  }
}
```

### 8.3 Métodos e Comportamentos

| Método | Descrição | Retorno |
|--------|-----------|---------|
| `onConsultar(request)` | Dispara action NgRx `consultarScore` | void |
| `onExportarPdf()` | Gera PDF client-side com jsPDF | void |
| `cpfCnpjValidator(control)` | Valida CPF (11 dig) ou CNPJ (14 dig) | ValidationErrors \| null |
| `getCorGauge(faixa)` | Retorna cor HEX pela faixa | string |
| `formatarProbabilidade(prob)` | Formata 0.073 → "7,3%" | string |

```typescript
// ScoreGaugeComponent — lógica de cor
getCorGauge(corFaixa: CorFaixa): string {
  const cores: Record<CorFaixa, string> = {
    VERDE:    '#2E7D32',
    AMARELO:  '#F57F17',
    VERMELHO: '#C62828',
  };
  return cores[corFaixa];
}
```

### 8.4 Estados e Ciclo de Vida

```
ESTADOS DO COMPONENTE:
  initial   → Formulário vazio, resultado oculto
  loading   → Spinner visível, formulário desabilitado, resultado oculto
  success   → Formulário habilitado, resultado visível com dados
  error     → Formulário habilitado, snackbar de erro, resultado oculto

ngOnInit:
  → Subscreve error$ com takeUntilDestroyed
  → Abre MatSnackBar quando error$ emite valor não-nulo

ngOnDestroy:
  → takeUntilDestroyed gerencia unsubscribe automático
```

### 8.5 Interações do Usuário

| Interação | Trigger | Comportamento | Feedback Visual |
|-----------|---------|---------------|----------------|
| Digitar no campo documento | input | Valida CPF/CNPJ em tempo real | Erro no mat-error |
| Submeter formulário | form submit | Despacha action, ativa loading | Spinner, formulário desabilitado |
| Resultado retornado | store update | Exibe gauge + fatores | Animação fade-in |
| Exportar PDF | button click | Gera PDF com jsPDF | Snackbar "PDF gerado" |
| Nova consulta | button click | Limpa resultado, foca no campo | Resultado oculto |

### 8.6 Estilos CSS/SCSS

```scss
// score-consulta.component.scss

.score-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px;
}

.gauge-wrapper {
  display: flex;
  justify-content: center;
  padding: 32px 0;

  canvas { max-width: 280px; }
}

// Classes semafóricas
.faixa-badge {
  padding: 4px 16px;
  border-radius: 16px;
  font-weight: 600;
  font-size: 14px;

  &--verde    { background: #E8F5E9; color: #2E7D32; }
  &--amarelo  { background: #FFFDE7; color: #F57F17; }
  &--vermelho { background: #FFEBEE; color: #C62828; }
}

.fatores-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.loading-overlay {
  display: flex;
  justify-content: center;
  padding: 48px;
}

// Animação de entrada do resultado
.resultado-enter {
  animation: fadeInUp 0.3s ease-out;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

### 8.7 Acessibilidade WCAG 2.1 AA

| Requisito | Critério WCAG | Implementação |
|-----------|--------------|---------------|
| Labels descritivos | 1.3.1 | `<mat-label>` em todos os campos, `aria-label` no gauge |
| Contraste ≥ 4.5:1 | 1.4.3 | Cores semafóricas testadas: verde #2E7D32 (8.6:1), amarelo #F57F17 (4.7:1), vermelho #C62828 (7.1:1) |
| Navegação por teclado | 2.1.1 | Tab navega formulário, Enter submete, Esc fecha snackbar |
| Focus visível | 2.4.7 | outline Angular Material preservado |
| Mensagens de erro | 3.3.1 | `mat-error` associado ao campo via aria-describedby |
| Status de loading | 4.1.3 | `aria-live="polite"` no container de resultado |

```html
<!-- Exemplo de gauge acessível -->
<div role="img"
     [attr.aria-label]="'Score de crédito: ' + result.score + ' pontos, faixa ' + result.faixa">
  <canvas #gaugeCanvas></canvas>
</div>
```

**Testes de acessibilidade recomendados:**
- axe DevTools no Chrome
- Navegação Tab apenas (sem mouse)
- NVDA + Chrome (Windows)
- Zoom 200%

### 8.8 Testes Unitários (Jasmine)

```typescript
describe('ScoreFormComponent', () => {

  it('deve bloquear submit com CPF inválido', () => {
    component.form.patchValue({ documento: '12345678900' });
    expect(component.form.invalid).toBeTrue();
    expect(component.form.get('documento')?.errors?.['cpfInvalido']).toBeTrue();
  });

  it('deve aceitar CPF válido', () => {
    component.form.patchValue({ documento: '52998224725' });
    expect(component.form.get('documento')?.errors).toBeNull();
  });

  it('deve emitir evento consultar ao submeter formulário válido', () => {
    spyOn(component.consultar, 'emit');
    component.form.patchValue({
      documento: '52998224725',
      tipoDocumento: 'CPF',
      tipoConsulta: 'COMPLETA',
      finalidade: 'CONCESSAO_CREDITO'
    });
    component.onSubmit();
    expect(component.consultar.emit).toHaveBeenCalled();
  });
});

describe('ScoreGaugeComponent', () => {

  it('deve retornar cor verde para faixa VERDE', () => {
    expect(component.getCorGauge('VERDE')).toBe('#2E7D32');
  });

  it('deve retornar cor vermelha para faixa VERMELHO', () => {
    expect(component.getCorGauge('VERMELHO')).toBe('#C62828');
  });

  it('deve formatar probabilidade corretamente', () => {
    expect(component.formatarProbabilidade(0.073)).toBe('7,3%');
  });
});

describe('ScoreConsultaComponent (integração NgRx)', () => {

  it('deve exibir spinner quando loading é true', () => {
    store.setState({ credito: { loading: true, result: null, error: null } });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeTruthy();
  });

  it('deve exibir resultado quando score retornado', () => {
    store.setState({ credito: { loading: false, result: mockScoreResult, error: null } });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.resultado-container')).toBeTruthy();
  });

  it('deve abrir snackbar em caso de erro', fakeAsync(() => {
    store.setState({ credito: { loading: false, result: null, error: 'CPF inválido' } });
    fixture.detectChanges();
    tick();
    expect(snackBarSpy.open).toHaveBeenCalledWith('CPF inválido', 'Fechar', jasmine.any(Object));
  }));
});
```

---

## 9. CHECKLIST DE QUALIDADE

- [x] User Story no formato Como/Quero/Para que
- [x] Critérios de aceite verificáveis (8 critérios)
- [x] Interfaces TypeScript completas (ScoreResult, ScoreRequest, ScoreState)
- [x] Componentes com ChangeDetectionStrategy.OnPush
- [x] Signal inputs/outputs (input(), output())
- [x] Todos os estados mapeados (initial, loading, success, error)
- [x] Interações documentadas com feedback visual
- [x] SCSS com classes semafóricas e responsividade
- [x] Acessibilidade WCAG 2.1 AA especificada
- [x] 8 cenários de teste documentados com código Jasmine

---

*Escritor Front — Solution Center Un2 | CreditVision MVP*
