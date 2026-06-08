# US Frontend — CV-F01-US-FE-01 — Formulário de Consulta de Score

> Documento elaborado com agente **Escritor Front** — Solution Center UpStream
> Feature Pai: CV-F01 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F01-US-FE-01 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F01 — Consulta de Score via API |
| **US Backend Relacionada** | CV-F01-US-BE-01 (POST /api/v1/credito/score) |
| **Complexidade** | Médio (M) — 5 Story Points / ~8h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** analista de crédito,
> **Quero** um formulário intuitivo para inserir o CPF ou CNPJ e selecionar a finalidade da consulta,
> **Para que** eu possa submeter a consulta de score e aguardar o resultado sem erros.

---

## 3. DESCRIÇÃO

Componente Angular standalone `ScoreFormComponent` com formulário reativo (ReactiveFormsModule), validação de CPF/CNPJ em tempo real e máscara de input. Integração com Redux store (NgRx) via `ScoreActions.consultarScore`. Estados visuais: idle, loading, success, error.

---

## 4. FLUXO DA TELA

```
[Tela Consulta Score]
  ↓
[ScoreFormComponent]
  → Inserir documento (campo com máscara CPF/CNPJ)
  → Detecta tipo automaticamente (CPF/CNPJ)
  → Seleciona finalidade (dropdown)
  → Informa observação (opcional)
  → Clica [Consultar Score]
    ↓ (estado loading)
  → POST /api/v1/credito/score
    ↓ (success)
  → Router navega para /resultado (ScoreResultComponent)
    ↓ (error)
  → Exibe mensagem de erro contextual inline
```

---

## 5. ESPECIFICAÇÃO TÉCNICA

### 5.1 TypeScript — Interfaces

```typescript
// Modelo de requisição
interface ScoreRequest {
  documento: string;       // Apenas dígitos (sem máscara)
  tipoDocumento: 'CPF' | 'CNPJ';
  finalidade: Finalidade;
  observacao?: string;
}

type Finalidade =
  | 'CONCESSAO_CREDITO'
  | 'MONITORAMENTO'
  | 'PARCERIA_COMERCIAL'
  | 'ANALISE_RISCO';
```

### 5.2 Component

```typescript
@Component({
  selector: 'cv-score-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    NgxMaskDirective,  // ngx-mask para CPF/CNPJ
    CommonModule
  ],
  template: `...`,
  styleUrl: './score-form.component.scss'
})
export class ScoreFormComponent implements OnInit, OnDestroy {
  form: FormGroup;
  isLoading$ = this.store.select(selectScoreLoading);
  error$     = this.store.select(selectScoreError);

  finalidades: { value: Finalidade; label: string }[] = [
    { value: 'CONCESSAO_CREDITO',  label: 'Concessão de Crédito' },
    { value: 'MONITORAMENTO',      label: 'Monitoramento' },
    { value: 'PARCERIA_COMERCIAL', label: 'Parceria Comercial' },
    { value: 'ANALISE_RISCO',      label: 'Análise de Risco' },
  ];

  ngOnInit() {
    this.form = this.fb.group({
      documento: ['', [Validators.required, documentoValidator()]],
      finalidade: ['CONCESSAO_CREDITO', Validators.required],
      observacao: ['', Validators.maxLength(500)],
    });
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const raw = this.form.value;
    const request: ScoreRequest = {
      documento:     raw.documento.replace(/\D/g, ''),
      tipoDocumento: raw.documento.replace(/\D/g, '').length === 11 ? 'CPF' : 'CNPJ',
      finalidade:    raw.finalidade,
      observacao:    raw.observacao || undefined,
    };
    this.store.dispatch(ScoreActions.consultarScore({ request }));
  }
}
```

### 5.3 Validação de CPF/CNPJ (Custom Validator)

```typescript
// validators/documento.validator.ts
export function documentoValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const digits = (control.value || '').replace(/\D/g, '');
    if (!digits) return null;  // deixar required cuidar do campo vazio
    const valido = digits.length === 11 ? validarCPF(digits) : validarCNPJ(digits);
    return valido ? null : { documentoInvalido: true };
  };
}
```

### 5.4 NgRx — Actions e Effects

```typescript
// score.actions.ts
export const ScoreActions = createActionGroup({
  source: 'Score',
  events: {
    'Consultar Score':       props<{ request: ScoreRequest }>(),
    'Consultar Score OK':    props<{ result: ScoreResult }>(),
    'Consultar Score Error': props<{ message: string }>(),
  }
});

// score.effects.ts
consultarScore$ = createEffect(() =>
  this.actions$.pipe(
    ofType(ScoreActions.consultarScore),
    switchMap(({ request }) =>
      this.scoreService.consultar(request).pipe(
        tap(() => this.router.navigate(['/resultado'])),
        map(result => ScoreActions.consultarScoreOK({ result })),
        catchError(err => of(ScoreActions.consultarScoreError({
          message: this.mapError(err)
        })))
      )
    )
  )
);
```

### 5.5 Template HTML

```html
<form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
  <mat-form-field appearance="outline" class="full-width">
    <mat-label>CPF ou CNPJ</mat-label>
    <input
      matInput
      formControlName="documento"
      [mask]="form.get('documento')?.value?.replace(/\D/g,'').length > 11 ? '00.000.000/0000-00' : '000.000.000-00'"
      placeholder="000.000.000-00 ou 00.000.000/0000-00"
      autocomplete="off"
    />
    <mat-error *ngIf="form.get('documento')?.hasError('required')">
      CPF ou CNPJ é obrigatório
    </mat-error>
    <mat-error *ngIf="form.get('documento')?.hasError('documentoInvalido')">
      CPF ou CNPJ inválido
    </mat-error>
  </mat-form-field>

  <mat-form-field appearance="outline" class="full-width">
    <mat-label>Finalidade</mat-label>
    <mat-select formControlName="finalidade">
      <mat-option *ngFor="let f of finalidades" [value]="f.value">
        {{ f.label }}
      </mat-option>
    </mat-select>
  </mat-form-field>

  <mat-form-field appearance="outline" class="full-width">
    <mat-label>Observação (opcional)</mat-label>
    <textarea matInput formControlName="observacao" rows="2" maxlength="500"></textarea>
    <mat-hint align="end">{{ form.get('observacao')?.value?.length || 0 }}/500</mat-hint>
  </mat-form-field>

  <cv-alert type="error" *ngIf="error$ | async as erro">{{ erro }}</cv-alert>

  <button
    mat-raised-button color="primary"
    type="submit"
    [disabled]="isLoading$ | async"
    class="submit-btn">
    <mat-spinner diameter="20" *ngIf="isLoading$ | async; else textBtn"></mat-spinner>
    <ng-template #textBtn>Consultar Score</ng-template>
  </button>
</form>
```

### 5.6 SCSS

```scss
:host { display: block; max-width: 520px; margin: 2rem auto; }
.full-width { width: 100%; margin-bottom: 1rem; }
.submit-btn { width: 100%; padding: 0.75rem; font-size: 1rem; }
```

### 5.7 Acessibilidade (WCAG 2.1 AA)

- Label explícito associado a cada campo via `for` / `mat-label`
- Mensagens de erro com `role="alert"` via `<mat-error>`
- Botão desabilitado durante loading com `aria-busy="true"`
- Máscara não impede usuários de screen readers (`aria-label` no input)
- Contraste mínimo 4.5:1 em todos os textos

### 5.8 Testes Unitários (Jasmine)

```typescript
describe('ScoreFormComponent', () => {
  it('deve ser inválido com CPF incorreto (111.111.111-11)', () => {
    component.form.setValue({ documento: '11111111111', finalidade: 'CONCESSAO_CREDITO', observacao: '' });
    expect(component.form.get('documento')?.errors?.['documentoInvalido']).toBeTrue();
  });

  it('deve ser válido com CPF correto', () => {
    component.form.setValue({ documento: '52998224725', finalidade: 'CONCESSAO_CREDITO', observacao: '' });
    expect(component.form.valid).toBeTrue();
  });

  it('deve chamar consultarScore ao submeter formulário válido', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    component.form.setValue({ documento: '52998224725', finalidade: 'CONCESSAO_CREDITO', observacao: '' });
    component.onSubmit();
    expect(dispatchSpy).toHaveBeenCalledWith(ScoreActions.consultarScore(jasmine.any(Object)));
  });

  it('deve marcar campos como touched ao submeter inválido', () => {
    component.onSubmit();
    expect(component.form.get('documento')?.touched).toBeTrue();
  });
});
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | CPF inválido (todos dígitos iguais) exibe erro em tempo real |
| CA-02 | CNPJ válido é aceito |
| CA-03 | Formulário inválido não dispara chamada à API |
| CA-04 | Botão desabilitado enquanto loading |
| CA-05 | Erro da API exibido inline abaixo do formulário |
| CA-06 | Após sucesso, router navega para /resultado |
| CA-07 | Campo observação limita a 500 caracteres |
| CA-08 | Leitores de tela anunciam erro ao invalidar campo |

---
*Escritor Front — Solution Center Un2 | CreditVision MVP*
