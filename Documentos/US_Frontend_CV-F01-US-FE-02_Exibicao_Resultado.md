# US Frontend — CV-F01-US-FE-02 — Exibição de Resultado do Score

> Documento elaborado com agente **Escritor Front** — Solution Center UpStream
> Feature Pai: CV-F01 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F01-US-FE-02 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F01 — Consulta de Score via API |
| **US Backend Relacionada** | CV-F01-US-BE-01 (POST /api/v1/credito/score) |
| **US Frontend Relacionada** | CV-F01-US-FE-01 (Formulário de Consulta) |
| **Complexidade** | Médio (M) — 8 Story Points / ~14h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** analista de crédito,
> **Quero** visualizar o resultado da consulta de score de forma clara e visual,
> **Para que** eu tome decisões rápidas de crédito baseadas em dados visuais e indicadores.

---

## 3. DESCRIÇÃO

Componente Angular standalone `ScoreResultComponent` que lê o resultado do NgRx store e exibe: gauge animado com o score, badge de faixa colorido, recomendação textual, fatores de risco em lista expandível, e botões de ação (nova consulta, adicionar ao monitoramento). Nenhuma chamada à API: apenas leitura do store.

---

## 4. LAYOUT DA TELA

```
┌─────────────────────────────────────────────────┐
│  ← Nova Consulta          [Adicionar Monit.]     │
├─────────────────────────────────────────────────┤
│          RESULTADO DA CONSULTA                   │
│  Protocolo: p0000001-…-0001   🗒 Cache: Não     │
│  Finalidade: Concessão de Crédito                │
├──────────────────────┬──────────────────────────┤
│   [GAUGE ANIMADO]    │  Documento: 529.***.***-25│
│      742 pts         │  Tipo: CPF                │
│  ████████████░░      │  Faixa: BOM    [badge]    │
│   BOM PAGADOR        │  Score: 742               │
│                      │  Data: 08/06/2026 11:30   │
├──────────────────────┴──────────────────────────┤
│  📌 Recomendação                                  │
│  Risco moderado. Crédito recomendado com análise │
│  complementar para valores acima de R$ 10.000.  │
├─────────────────────────────────────────────────┤
│  📊 Fatores de Risco  [expandir ▾]               │
│  • Histórico de pagamentos: ALTO (peso 35%)      │
│  • Nível de endividamento: MÉDIO (peso 30%)      │
│  • Consultas recentes: BAIXO (peso 15%)          │
│  • Tempo de relacionamento: ALTO (peso 20%)      │
└─────────────────────────────────────────────────┘
```

---

## 5. ESPECIFICAÇÃO TÉCNICA

### 5.1 TypeScript — Interfaces

```typescript
interface ScoreResult {
  protocolo: string;
  documentoMask: string;
  tipoDocumento: 'CPF' | 'CNPJ';
  score: number;                        // 300–900
  faixa: 'EXCELENTE' | 'BOM' | 'REGULAR' | 'RUIM' | 'MUITO_RUIM';
  corFaixa: 'VERDE_ESCURO' | 'VERDE' | 'AMARELO' | 'LARANJA' | 'VERMELHO';
  recomendacao: string;
  fatoresRisco: FatorRisco[];
  fromCache: boolean;
  dataConsulta: string;                 // ISO 8601
  finalidade: string;
}

interface FatorRisco {
  nome: string;
  impacto: 'ALTO' | 'MÉDIO' | 'BAIXO';
  peso: number;                         // 0–100 (%)
}
```

### 5.2 Mapeamento de Faixas para Cores

```typescript
const FAIXA_CONFIG: Record<ScoreResult['faixa'], { cor: string; label: string; recomendacao: string }> = {
  EXCELENTE: { cor: '#1B5E20', label: 'Excelente Pagador', recomendacao: 'Crédito aprovado sem restrições.' },
  BOM:       { cor: '#388E3C', label: 'Bom Pagador',       recomendacao: 'Risco baixo. Crédito recomendado.' },
  REGULAR:   { cor: '#F9A825', label: 'Pagador Regular',   recomendacao: 'Risco moderado. Solicite garantias.' },
  RUIM:      { cor: '#E65100', label: 'Mau Pagador',       recomendacao: 'Risco alto. Crédito não recomendado.' },
  MUITO_RUIM:{ cor: '#B71C1C', label: 'Inadimplente',      recomendacao: 'Crédito negado. Documento com restrições.' },
};
```

### 5.3 Gauge Animado (Canvas API)

```typescript
@Component({ selector: 'cv-score-gauge', standalone: true, template: `<canvas #gauge></canvas>` })
export class ScoreGaugeComponent implements AfterViewInit {
  @Input() score = 0;  // 300–900
  @ViewChild('gauge') canvasRef!: ElementRef<HTMLCanvasElement>;

  ngAfterViewInit() {
    this.draw(0);
    requestAnimationFrame(() => this.animateTo(this.score));
  }

  private animateTo(target: number) {
    let current = 0;
    const step = () => {
      current = Math.min(current + 12, target);
      this.draw(current);
      if (current < target) requestAnimationFrame(step);
    };
    step();
  }

  private draw(value: number) {
    const ctx = this.canvasRef.nativeElement.getContext('2d')!;
    // arco de 180° (semicírculo), cor varia de vermelho a verde
    const pct = (value - 300) / 600;  // 0–1
    const hue = pct * 120;           // 0=vermelho, 120=verde
    // ... desenha fundo, arco preenchido e texto centralizado
  }
}
```

### 5.4 Component Principal

```typescript
@Component({
  selector: 'cv-score-result',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatChipsModule, MatExpansionModule, ScoreGaugeComponent, RouterModule],
  template: `...`,
  styleUrl: './score-result.component.scss'
})
export class ScoreResultComponent implements OnInit {
  result$  = this.store.select(selectScoreResult);
  isEmpty$ = this.store.select(selectScoreResult).pipe(map(r => !r));

  ngOnInit() {
    // Redireciona para /consulta se não há resultado (ex: acesso direto via URL)
    this.result$.pipe(take(1)).subscribe(r => {
      if (!r) this.router.navigate(['/consulta']);
    });
  }

  novaConsulta() {
    this.store.dispatch(ScoreActions.resetScore());
    this.router.navigate(['/consulta']);
  }

  adicionarMonitoramento(result: ScoreResult) {
    this.store.dispatch(MonitoramentoActions.preencherForm({
      documento: result.documentoMask,  // frontend exibe, usuário confirma
      tipoDocumento: result.tipoDocumento
    }));
    this.router.navigate(['/monitoramento/novo']);
  }
}
```

### 5.5 Template

```html
<ng-container *ngIf="result$ | async as resultado; else semDados">
  <header class="result-header">
    <button mat-button routerLink="/consulta" (click)="novaConsulta()">
      ← Nova Consulta
    </button>
    <button mat-stroked-button color="accent"
      (click)="adicionarMonitoramento(resultado)">
      Adicionar ao Monitoramento
    </button>
  </header>

  <div class="result-card mat-elevation-z4">
    <div class="result-meta">
      <small>Protocolo: {{ resultado.protocolo }}</small>
      <mat-chip [class]="resultado.fromCache ? 'chip-cache' : ''">
        {{ resultado.fromCache ? '📦 Cache' : '🌐 Tempo real' }}
      </mat-chip>
    </div>

    <div class="result-body">
      <cv-score-gauge [score]="resultado.score"></cv-score-gauge>

      <div class="result-info">
        <p><strong>Documento:</strong> {{ resultado.documentoMask }}</p>
        <p><strong>Tipo:</strong> {{ resultado.tipoDocumento }}</p>
        <mat-chip [style.background-color]="faixaConfig[resultado.faixa].cor">
          {{ faixaConfig[resultado.faixa].label }}
        </mat-chip>
        <p><strong>Score:</strong> {{ resultado.score }} pts</p>
        <p><strong>Data:</strong> {{ resultado.dataConsulta | date:'dd/MM/yyyy HH:mm' }}</p>
      </div>
    </div>

    <mat-card class="recomendacao">
      <mat-card-header><mat-card-title>📌 Recomendação</mat-card-title></mat-card-header>
      <mat-card-content>{{ resultado.recomendacao }}</mat-card-content>
    </mat-card>

    <mat-accordion>
      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>📊 Fatores de Risco</mat-panel-title>
        </mat-expansion-panel-header>
        <ul class="fatores-list">
          <li *ngFor="let f of resultado.fatoresRisco">
            <span class="fator-nome">{{ f.nome }}</span>
            <mat-chip [color]="impactoColor(f.impacto)" selected>{{ f.impacto }}</mat-chip>
            <span class="fator-peso">{{ f.peso }}%</span>
          </li>
        </ul>
      </mat-expansion-panel>
    </mat-accordion>
  </div>
</ng-container>

<ng-template #semDados>
  <div class="no-data">
    <p>Nenhum resultado disponível.</p>
    <button mat-raised-button color="primary" routerLink="/consulta">Fazer Consulta</button>
  </div>
</ng-template>
```

### 5.6 SCSS

```scss
.result-header { display: flex; justify-content: space-between; margin-bottom: 1rem; }
.result-card   { padding: 1.5rem; border-radius: 12px; }
.result-body   { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin: 1.5rem 0; }
.result-meta   { display: flex; justify-content: space-between; color: #666; }
.recomendacao  { background: #f1f8e9; margin-bottom: 1rem; }
.fatores-list  { list-style: none; padding: 0; }
.fatores-list li { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid #eee; }

@media (max-width: 600px) {
  .result-body { grid-template-columns: 1fr; }
}
```

### 5.7 Acessibilidade (WCAG 2.1 AA)

- Score numérico com `aria-label="Score de crédito: 742 pontos, faixa BOM"`
- Gauge canvas com `role="img"` e `aria-label` descritivo
- Cores não são o único indicador — texto da faixa sempre visível
- Expansão dos fatores acessível via teclado
- Chips com `title` descritivo

### 5.8 Testes Unitários

```typescript
describe('ScoreResultComponent', () => {
  it('deve redirecionar para /consulta se store não tem resultado', () => {
    store.setState({ score: { result: null } });
    fixture.detectChanges();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/consulta']);
  });

  it('deve exibir o score correto', () => {
    store.setState({ score: { result: mockResult } });
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('.score-value');
    expect(el.textContent).toContain('742');
  });

  it('deve exibir badge com cor correta para faixa BOM', () => {
    // verifica bg-color do badge conforme FAIXA_CONFIG
  });

  it('deve navegar para /consulta ao clicar em Nova Consulta', () => {
    // verifica dispatch + router
  });
});
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Gauge anima progressivamente até o score real |
| CA-02 | Badge de faixa tem cor correta (verde/amarelo/vermelho) |
| CA-03 | Recomendação textual condiz com a faixa do score |
| CA-04 | Documento exibido mascarado |
| CA-05 | Ícone/chip indica se veio de cache ou tempo real |
| CA-06 | Botão "Nova Consulta" limpa store e navega para /consulta |
| CA-07 | Acesso direto à rota /resultado sem dados redireciona para /consulta |
| CA-08 | Gauge tem aria-label descritivo para screen readers |

---
*Escritor Front — Solution Center Un2 | CreditVision MVP*
