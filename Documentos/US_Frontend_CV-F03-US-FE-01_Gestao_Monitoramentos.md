# US Frontend — CV-F03-US-FE-01 — Tela de Gestão de Monitoramentos

> Documento elaborado com agente **Escritor Front** — Solution Center UpStream
> Feature Pai: CV-F03 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F03-US-FE-01 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F03 — Alertas de Monitoramento |
| **US Backend Relacionada** | CV-F03-US-BE-01 (CRUD /api/v1/monitoramento) |
| **Complexidade** | Grande (G) — 13 Story Points / ~18h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** analista de crédito,
> **Quero** gerenciar meus monitoramentos de documentos (criar, listar, desativar),
> **Para que** eu seja alertado quando o score de um documento cair abaixo do limite que configurei.

---

## 3. DESCRIÇÃO

Tela completa de gestão de monitoramentos com listagem em cards (desktop) / lista (mobile), formulário de criação em dialog Material, status em tempo real (badge colorido) e histórico de alertas por monitoramento. Integrado com NgRx store para gerenciar estado.

---

## 4. LAYOUT DA TELA

```
┌─────────────────────────────────────────────────────────────┐
│  Monitoramentos                    [+ Novo Monitoramento]    │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────┐  ┌──────────────────────────┐ │
│  │ 529.***.***-25   CPF     │  │ 33.***.***/0001-**  CNPJ │ │
│  │ Threshold: 600           │  │ Threshold: 500           │ │
│  │ Último score: 742        │  │ Último score: 480        │ │
│  │ [● MONITORANDO]          │  │ [⚠ EM ALERTA]            │ │
│  │ alertas@empresa.com      │  │ risco@empresa.com        │ │
│  │ [Ver alertas] [Desativar]│  │ [Ver alertas] [Desativar]│ │
│  └──────────────────────────┘  └──────────────────────────┘ │
│                                                             │
│  ┌──────────────────────────┐                              │
│  │ 011.***.***-28   CPF     │                              │
│  │ [✕ INATIVO]              │                              │
│  └──────────────────────────┘                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. ESPECIFICAÇÃO TÉCNICA

### 5.1 TypeScript — Interfaces

```typescript
interface Monitoramento {
  id: string;
  documentoMask: string;
  tipoDocumento: 'CPF' | 'CNPJ';
  threshold: number;
  emailAlerta: string;
  status: 'MONITORANDO' | 'EM_ALERTA' | 'INATIVO';
  ultimoScore: number | null;
  ultimoAlerta: string | null;   // ISO 8601
  criadoEm: string;
}

interface NovoMonitoramentoForm {
  documento: string;
  tipoDocumento: 'CPF' | 'CNPJ';
  threshold: number;
  emailAlerta: string;
}

interface MonitoramentoState {
  monitoramentos: Monitoramento[];
  loading: boolean;
  saving: boolean;
  error: string | null;
}
```

### 5.2 MonitoramentoListComponent

```typescript
@Component({
  selector: 'cv-monitoramento-list',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatChipsModule,
    MatDialogModule, MatIconModule, MatTooltipModule
  ],
  template: `...`,
  styleUrl: './monitoramento-list.component.scss'
})
export class MonitoramentoListComponent implements OnInit {
  monitoramentos$ = this.store.select(selectMonitoramentos);
  isLoading$      = this.store.select(selectMonitoramentoLoading);

  ngOnInit() {
    this.store.dispatch(MonitoramentoActions.load());
  }

  abrirNovoDialog() {
    this.dialog.open(NovoMonitoramentoDialogComponent, {
      width: '480px',
      disableClose: true,
    }).afterClosed().subscribe(criado => {
      if (criado) this.store.dispatch(MonitoramentoActions.load());
    });
  }

  verAlertas(id: string) {
    this.router.navigate(['/monitoramento', id, 'alertas']);
  }

  desativar(id: string, documentoMask: string) {
    this.dialog.open(ConfirmDialogComponent, {
      data: { mensagem: `Desativar monitoramento de ${documentoMask}?` }
    }).afterClosed().subscribe(confirmado => {
      if (confirmado) this.store.dispatch(MonitoramentoActions.desativar({ id }));
    });
  }

  statusConfig(status: Monitoramento['status']) {
    return {
      MONITORANDO: { icon: 'circle', color: '#4CAF50', label: 'Monitorando' },
      EM_ALERTA:   { icon: 'warning', color: '#FF9800', label: 'Em Alerta' },
      INATIVO:     { icon: 'cancel', color: '#9E9E9E', label: 'Inativo' },
    }[status];
  }
}
```

### 5.3 NovoMonitoramentoDialogComponent

```typescript
@Component({
  selector: 'cv-novo-monitoramento-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule,
            MatInputModule, MatSliderModule, MatButtonModule, NgxMaskDirective],
  template: `
    <h2 mat-dialog-title>Novo Monitoramento</h2>
    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>CPF ou CNPJ</mat-label>
          <input matInput formControlName="documento"
                 [mask]="isCpf ? '000.000.000-00' : '00.000.000/0000-00'" />
          <mat-error *ngIf="form.get('documento')?.hasError('documentoInvalido')">
            CPF ou CNPJ inválido
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Threshold de Alerta ({{ form.get('threshold')?.value }} pts)</mat-label>
          <input matInput type="number" formControlName="threshold" min="300" max="900" step="10" />
          <mat-hint>Score mínimo antes de disparar o alerta. Faixa: 300–900</mat-hint>
          <mat-error *ngIf="form.get('threshold')?.hasError('min')">Mínimo 300</mat-error>
          <mat-error *ngIf="form.get('threshold')?.hasError('max')">Máximo 900</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>E-mail para alerta</mat-label>
          <input matInput type="email" formControlName="emailAlerta" />
          <mat-error *ngIf="form.get('emailAlerta')?.hasError('email')">E-mail inválido</mat-error>
        </mat-form-field>

        <cv-alert type="error" *ngIf="savingError$ | async as erro">{{ erro }}</cv-alert>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-raised-button color="primary" (click)="salvar()"
              [disabled]="saving$ | async">
        <mat-spinner diameter="18" *ngIf="saving$ | async; else salvarText"></mat-spinner>
        <ng-template #salvarText>Salvar</ng-template>
      </button>
    </mat-dialog-actions>
  `
})
export class NovoMonitoramentoDialogComponent {
  saving$     = this.store.select(selectMonitoramentoSaving);
  savingError$ = this.store.select(selectMonitoramentoSavingError);

  form = this.fb.group({
    documento:    ['', [Validators.required, documentoValidator()]],
    threshold:    [600, [Validators.required, Validators.min(300), Validators.max(900)]],
    emailAlerta:  ['', [Validators.required, Validators.email]],
  });

  get isCpf() { return (this.form.get('documento')?.value || '').replace(/\D/g, '').length <= 11; }

  salvar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const raw = this.form.value;
    this.store.dispatch(MonitoramentoActions.criar({
      payload: {
        documento: raw.documento!.replace(/\D/g, ''),
        tipoDocumento: this.isCpf ? 'CPF' : 'CNPJ',
        threshold: raw.threshold!,
        emailAlerta: raw.emailAlerta!,
      }
    }));
    // Effect fecha o dialog ao sucesso
  }
}
```

### 5.4 Template de Cards

```html
<div class="monitoramento-page">
  <div class="page-header">
    <h2 class="mat-headline-6">Monitoramentos</h2>
    <button mat-raised-button color="primary" (click)="abrirNovoDialog()">
      <mat-icon>add</mat-icon> Novo Monitoramento
    </button>
  </div>

  <mat-progress-bar *ngIf="isLoading$ | async" mode="indeterminate"></mat-progress-bar>

  <div class="cards-grid" *ngIf="monitoramentos$ | async as lista; else semDados">
    <mat-card *ngFor="let m of lista"
              class="monit-card"
              [class.card-alerta]="m.status === 'EM_ALERTA'"
              [class.card-inativo]="m.status === 'INATIVO'">
      <mat-card-header>
        <mat-card-title>{{ m.documentoMask }}</mat-card-title>
        <mat-card-subtitle>{{ m.tipoDocumento }}</mat-card-subtitle>
        <mat-chip class="status-chip"
                  [style.background-color]="statusConfig(m.status).color">
          <mat-icon>{{ statusConfig(m.status).icon }}</mat-icon>
          {{ statusConfig(m.status).label }}
        </mat-chip>
      </mat-card-header>
      <mat-card-content>
        <p><strong>Threshold:</strong> {{ m.threshold }} pts</p>
        <p><strong>Último score:</strong> {{ m.ultimoScore ?? '—' }}</p>
        <p><strong>E-mail alerta:</strong> {{ m.emailAlerta }}</p>
        <p *ngIf="m.ultimoAlerta"><strong>Último alerta:</strong>
          {{ m.ultimoAlerta | date:'dd/MM/yy HH:mm' }}</p>
      </mat-card-content>
      <mat-card-actions *ngIf="m.status !== 'INATIVO'">
        <button mat-button (click)="verAlertas(m.id)">Ver alertas</button>
        <button mat-button color="warn" (click)="desativar(m.id, m.documentoMask)">
          Desativar
        </button>
      </mat-card-actions>
    </mat-card>
  </div>

  <ng-template #semDados>
    <div class="no-data" *ngIf="!(isLoading$ | async)">
      <mat-icon>monitor_heart</mat-icon>
      <p>Nenhum monitoramento cadastrado.</p>
      <button mat-raised-button color="primary" (click)="abrirNovoDialog()">
        Criar primeiro monitoramento
      </button>
    </div>
  </ng-template>
</div>
```

### 5.5 SCSS

```scss
.monitoramento-page   { padding: 1.5rem; max-width: 1200px; margin: 0 auto; }
.page-header          { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.cards-grid           { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
.monit-card           { border-radius: 12px; transition: box-shadow 0.2s; }
.monit-card:hover     { box-shadow: 0 6px 24px rgba(0,0,0,0.15); }
.card-alerta          { border-left: 4px solid #FF9800; }
.card-inativo         { opacity: 0.6; }
.status-chip          { margin-left: auto; color: white; font-weight: 600; }
.no-data              { text-align: center; padding: 4rem 0; color: #9E9E9E; }
.no-data mat-icon     { font-size: 64px; height: 64px; width: 64px; }

@media (max-width: 600px) {
  .cards-grid { grid-template-columns: 1fr; }
}
```

### 5.6 Acessibilidade (WCAG 2.1 AA)

- Cards com `role="article"` e `aria-label` com documento mascarado e status
- Status com ícone + texto (não apenas cor)
- Dialog com `aria-labelledby` e `aria-modal="true"`
- Confirmação de desativação via dialog (previne ações acidentais)
- Threshold input com `aria-valuemin="300"` e `aria-valuemax="900"`

### 5.7 Testes Unitários

```typescript
describe('MonitoramentoListComponent', () => {
  it('deve carregar monitoramentos na inicialização', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    component.ngOnInit();
    expect(dispatchSpy).toHaveBeenCalledWith(MonitoramentoActions.load());
  });

  it('deve abrir dialog ao clicar em Novo Monitoramento', () => {
    const openSpy = spyOn(dialog, 'open');
    component.abrirNovoDialog();
    expect(openSpy).toHaveBeenCalledWith(NovoMonitoramentoDialogComponent, jasmine.any(Object));
  });

  it('deve exibir status correto para cada estado', () => {
    expect(component.statusConfig('MONITORANDO').label).toBe('Monitorando');
    expect(component.statusConfig('EM_ALERTA').label).toBe('Em Alerta');
    expect(component.statusConfig('INATIVO').label).toBe('Inativo');
  });
});

describe('NovoMonitoramentoDialogComponent', () => {
  it('deve ser inválido com threshold < 300', () => {
    component.form.patchValue({ threshold: 200 });
    expect(component.form.get('threshold')?.hasError('min')).toBeTrue();
  });

  it('deve despachar MonitoramentoActions.criar com dados corretos', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    component.form.setValue({ documento: '52998224725', threshold: 600, emailAlerta: 'a@b.com' });
    component.salvar();
    expect(dispatchSpy).toHaveBeenCalledWith(MonitoramentoActions.criar(jasmine.any(Object)));
  });
});
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Monitoramentos listados em cards com status visual |
| CA-02 | Card EM_ALERTA tem destaque visual (borda laranja) |
| CA-03 | Formulário valida CPF/CNPJ, threshold e e-mail |
| CA-04 | Threshold < 300 ou > 900 exibe erro de validação |
| CA-05 | Documento duplicado exibe erro 409 do backend |
| CA-06 | Desativar exige confirmação via dialog |
| CA-07 | Cards inativos exibidos com opacidade reduzida sem botões de ação |
| CA-08 | Estado vazio exibe CTA para criar primeiro monitoramento |
| CA-09 | Responsivo: 1 coluna em mobile, grid em desktop |

---
*Escritor Front — Solution Center Un2 | CreditVision MVP*
