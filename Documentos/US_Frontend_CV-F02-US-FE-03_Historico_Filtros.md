# US Frontend — CV-F02-US-FE-03 — Histórico de Consultas com Filtros

> Documento elaborado com agente **Escritor Front** — Solution Center UpStream
> Feature Pai: CV-F02 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F02-US-FE-03 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F02 — Painel Analítico de Risco |
| **US Backend Relacionada** | CV-F02-US-BE-01 (GET /api/v1/credito/historico) |
| **Complexidade** | Médio (M) — 8 Story Points / ~12h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** analista de crédito,
> **Quero** visualizar o histórico de consultas com filtros por data, tipo e faixa de score,
> **Para que** eu possa auditar operações e analisar padrões de crédito da equipe.

---

## 3. DESCRIÇÃO

Componente `HistoricoComponent` com tabela Material paginada do servidor (server-side pagination), painel de filtros colapsável, sorting por colunas e chip de filtros ativos. Integrado com NgRx para gerenciar estado de filtros e paginação. Documentos sempre mascarados.

---

## 4. LAYOUT DA TELA

```
┌─────────────────────────────────────────────────────────────┐
│  Histórico de Consultas              [🔍 Filtros ▾]          │
├─────────────────────────────────────────────────────────────┤
│  Filtros ativos: [Data: 01/06–08/06] [Faixa: BOM] [✕ Limpar]│
├──────────┬─────────────────┬───────┬──────────┬────────────┤
│ Data ↕   │ Documento       │ Tipo  │ Score ↕  │ Faixa      │
├──────────┼─────────────────┼───────┼──────────┼────────────┤
│ 08/06 09h│ 529.***.***-25  │ CPF   │ 742      │ [BOM]      │
│ 07/06 14h│ 33.***.***/****-│ CNPJ  │ 515      │ [REGULAR]  │
│ 07/06 11h│ 011.***.***-28  │ CPF   │ 345      │ [MUITO RUIM│
├──────────┴─────────────────┴───────┴──────────┴────────────┤
│  < 1 2 3 >                              47 resultados       │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. ESPECIFICAÇÃO TÉCNICA

### 5.1 TypeScript — Interfaces

```typescript
interface HistoricoFilter {
  dataInicio?: string;    // yyyy-MM-dd
  dataFim?: string;       // yyyy-MM-dd
  tipoDocumento?: 'CPF' | 'CNPJ';
  faixa?: ScoreFaixa;
  finalidade?: Finalidade;
  page: number;
  size: number;
  sort: string;           // ex: 'dataConsulta,desc'
}

interface HistoricoPage {
  content: ConsultaResumo[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
  };
}

interface ConsultaResumo {
  protocolo: string;
  documentoMask: string;
  tipoDocumento: 'CPF' | 'CNPJ';
  score: number;
  faixa: ScoreFaixa;
  corFaixa: string;
  finalidade: string;
  fromCache: boolean;
  dataConsulta: string;
}
```

### 5.2 Component

```typescript
@Component({
  selector: 'cv-historico',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatChipsModule, MatDatepickerModule, MatSelectModule,
    MatButtonModule, MatIconModule, ReactiveFormsModule
  ],
  template: `...`,
  styleUrl: './historico.component.scss'
})
export class HistoricoComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['dataConsulta', 'documentoMask', 'tipoDocumento', 'score', 'faixa', 'acoes'];
  dataSource: ConsultaResumo[] = [];
  totalElements = 0;

  filterForm: FormGroup;
  filtrosAtivos: string[] = [];
  isLoading$ = this.store.select(selectHistoricoLoading);

  ngOnInit() {
    this.filterForm = this.fb.group({
      dataInicio: [null],
      dataFim:    [null],
      tipoDocumento: [null],
      faixa:      [null],
    });
    this.loadData();
  }

  ngAfterViewInit() {
    merge(this.sort.sortChange, this.paginator.page).pipe(
      tap(() => this.loadData())
    ).subscribe();
  }

  loadData() {
    const filtro: HistoricoFilter = {
      ...this.filterForm.value,
      page: this.paginator?.pageIndex ?? 0,
      size: this.paginator?.pageSize ?? 20,
      sort: `${this.sort?.active ?? 'dataConsulta'},${this.sort?.direction ?? 'desc'}`,
    };
    this.store.dispatch(HistoricoActions.load({ filtro }));
  }

  aplicarFiltros() {
    this.paginator.pageIndex = 0;
    this.filtrosAtivos = this.buildChips();
    this.loadData();
  }

  limparFiltros() {
    this.filterForm.reset();
    this.filtrosAtivos = [];
    this.loadData();
  }

  private buildChips(): string[] {
    const v = this.filterForm.value;
    const chips: string[] = [];
    if (v.dataInicio) chips.push(`De: ${formatDate(v.dataInicio, 'dd/MM', 'pt-BR')}`);
    if (v.dataFim)    chips.push(`Até: ${formatDate(v.dataFim, 'dd/MM', 'pt-BR')}`);
    if (v.tipoDocumento) chips.push(v.tipoDocumento);
    if (v.faixa)      chips.push(v.faixa);
    return chips;
  }
}
```

### 5.3 Template

```html
<div class="historico-container">
  <div class="historico-header">
    <h2 class="mat-headline-6">Histórico de Consultas</h2>
    <button mat-stroked-button (click)="filtroAberto = !filtroAberto">
      <mat-icon>filter_list</mat-icon> Filtros
    </button>
  </div>

  <!-- Painel de filtros -->
  <mat-card *ngIf="filtroAberto" class="filtro-panel">
    <form [formGroup]="filterForm">
      <div class="filtros-row">
        <mat-form-field appearance="outline">
          <mat-label>Data Início</mat-label>
          <input matInput [matDatepicker]="dpInicio" formControlName="dataInicio" />
          <mat-datepicker-toggle matIconSuffix [for]="dpInicio"></mat-datepicker-toggle>
          <mat-datepicker #dpInicio></mat-datepicker>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Data Fim</mat-label>
          <input matInput [matDatepicker]="dpFim" formControlName="dataFim" />
          <mat-datepicker-toggle matIconSuffix [for]="dpFim"></mat-datepicker-toggle>
          <mat-datepicker #dpFim></mat-datepicker>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Tipo</mat-label>
          <mat-select formControlName="tipoDocumento">
            <mat-option value="">Todos</mat-option>
            <mat-option value="CPF">CPF</mat-option>
            <mat-option value="CNPJ">CNPJ</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Faixa</mat-label>
          <mat-select formControlName="faixa">
            <mat-option value="">Todas</mat-option>
            <mat-option *ngFor="let f of faixas" [value]="f.value">{{ f.label }}</mat-option>
          </mat-select>
        </mat-form-field>
      </div>
      <div class="filtros-actions">
        <button mat-button (click)="limparFiltros()">Limpar</button>
        <button mat-raised-button color="primary" (click)="aplicarFiltros()">Aplicar</button>
      </div>
    </form>
  </mat-card>

  <!-- Chips de filtros ativos -->
  <mat-chip-set *ngIf="filtrosAtivos.length" class="filtros-ativos">
    <mat-chip *ngFor="let chip of filtrosAtivos">{{ chip }}</mat-chip>
    <button mat-button color="warn" (click)="limparFiltros()">✕ Limpar todos</button>
  </mat-chip-set>

  <!-- Tabela -->
  <div class="table-container">
    <mat-progress-bar *ngIf="isLoading$ | async" mode="indeterminate"></mat-progress-bar>
    <table mat-table [dataSource]="dataSource" matSort (matSortChange)="loadData()">
      <ng-container matColumnDef="dataConsulta">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Data</th>
        <td mat-cell *matCellDef="let row">{{ row.dataConsulta | date:'dd/MM/yy HH:mm' }}</td>
      </ng-container>
      <ng-container matColumnDef="documentoMask">
        <th mat-header-cell *matHeaderCellDef>Documento</th>
        <td mat-cell *matCellDef="let row">{{ row.documentoMask }}</td>
      </ng-container>
      <ng-container matColumnDef="tipoDocumento">
        <th mat-header-cell *matHeaderCellDef>Tipo</th>
        <td mat-cell *matCellDef="let row">{{ row.tipoDocumento }}</td>
      </ng-container>
      <ng-container matColumnDef="score">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Score</th>
        <td mat-cell *matCellDef="let row"><strong>{{ row.score }}</strong></td>
      </ng-container>
      <ng-container matColumnDef="faixa">
        <th mat-header-cell *matHeaderCellDef>Faixa</th>
        <td mat-cell *matCellDef="let row">
          <mat-chip [style.background-color]="faixaCor(row.faixa)" class="faixa-chip">
            {{ row.faixa }}
          </mat-chip>
        </td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
      <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      <tr class="mat-row" *matNoDataRow>
        <td class="mat-cell no-data" [attr.colspan]="displayedColumns.length">
          Nenhum resultado encontrado para os filtros aplicados.
        </td>
      </tr>
    </table>
    <mat-paginator
      [length]="totalElements"
      [pageSize]="20"
      [pageSizeOptions]="[10, 20, 50, 100]"
      showFirstLastButtons>
    </mat-paginator>
  </div>
</div>
```

### 5.4 Acessibilidade (WCAG 2.1 AA)

- Tabela com `role="grid"` e `aria-label="Histórico de consultas de score"`
- Sorting anunciado via `aria-sort` nas colunas
- Filtros ativos anunciados via `aria-live="polite"` ao aplicar
- Cores de faixa sempre acompanhadas de texto

### 5.5 Testes Unitários

```typescript
describe('HistoricoComponent', () => {
  it('deve carregar histórico na inicialização', () => {
    // verifica dispatch de HistoricoActions.load no ngOnInit
  });

  it('deve atualizar chips ao aplicar filtros', () => {
    component.filterForm.setValue({ dataInicio: '2026-06-01', dataFim: '2026-06-08', tipoDocumento: 'CPF', faixa: null });
    component.aplicarFiltros();
    expect(component.filtrosAtivos.length).toBe(3);
  });

  it('deve resetar paginator ao aplicar filtros', () => {
    component.paginator.pageIndex = 2;
    component.aplicarFiltros();
    expect(component.paginator.pageIndex).toBe(0);
  });

  it('deve limpar filtros e recarregar', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    component.limparFiltros();
    expect(component.filtrosAtivos.length).toBe(0);
    expect(dispatchSpy).toHaveBeenCalled();
  });
});
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Tabela carrega com paginação correta (20 por página) |
| CA-02 | Filtros de data, tipo e faixa funcionam combinados |
| CA-03 | Chips de filtros ativos aparecem após aplicar |
| CA-04 | Limpar filtros remove chips e recarrega tabela |
| CA-05 | Sorting por data e score funciona via clique no header |
| CA-06 | Documentos sempre mascarados na tabela |
| CA-07 | Mensagem de nenhum resultado ao filtrar sem dados |
| CA-08 | ADMIN vê histórico de todos; ANALISTA vê apenas o próprio |

---
*Escritor Front — Solution Center Un2 | CreditVision MVP*
