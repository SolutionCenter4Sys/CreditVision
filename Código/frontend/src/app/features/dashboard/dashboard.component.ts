import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../environments/environment';

interface KPI { label: string; valor: string | number; icon: string; cor: string; sub?: string; }
interface FaixaBar { faixa: string; label: string; count: number; pct: number; cor: string; }
interface ConsultaRecente { documentoMask: string; score: number | null; faixa: string; finalidade: string; dataConsulta: string; }

const FAIXA_META: Record<string, { label: string; cor: string }> = {
  EXCELENTE:  { label: 'Excelente', cor: '#16A34A' },
  BOM:        { label: 'Bom',       cor: '#65A30D' },
  REGULAR:    { label: 'Regular',   cor: '#D97706' },
  RUIM:       { label: 'Ruim',      cor: '#EA580C' },
  MUITO_RUIM: { label: 'Muito Ruim',cor: '#DC2626' },
};

const FIN_LABEL: Record<string, string> = {
  CONCESSAO_CREDITO: 'Concessão',
  MONITORAMENTO:     'Monitoramento',
  PARCERIA_COMERCIAL:'Parceria',
  ANALISE_RISCO:     'Análise de Risco',
};

@Component({
  selector: 'cv-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="dash-layout" *ngIf="!loading; else spin">

      <!-- Header -->
      <div class="dash-header">
        <div>
          <h2 class="dash-title">Dashboard Executivo</h2>
          <p class="dash-sub">Visão consolidada das consultas de crédito</p>
        </div>
        <button mat-stroked-button routerLink="/consulta" class="btn-outline">
          <mat-icon>add</mat-icon> Nova Consulta
        </button>
      </div>

      <!-- KPIs -->
      <div class="kpi-grid">
        <div class="kpi-card" *ngFor="let k of kpis">
          <div class="kpi-icon" [style.background]="k.cor + '18'" [style.color]="k.cor">
            <mat-icon>{{ k.icon }}</mat-icon>
          </div>
          <div class="kpi-body">
            <div class="kpi-valor" [style.color]="k.cor">{{ k.valor }}</div>
            <div class="kpi-label">{{ k.label }}</div>
            <div class="kpi-sub" *ngIf="k.sub">{{ k.sub }}</div>
          </div>
        </div>
      </div>

      <!-- Linha: Distribuição + Recentes -->
      <div class="dash-row">

        <!-- Distribuição por Faixa -->
        <div class="cv-card chart-card">
          <h4 class="section-title">
            <mat-icon style="font-size:16px">donut_large</mat-icon>
            Distribuição por Faixa
          </h4>
          <div class="bar-list">
            <div class="bar-row" *ngFor="let b of faixaBars">
              <div class="bar-label">{{ b.label }}</div>
              <div class="bar-track">
                <div class="bar-fill" [style.width]="b.pct + '%'" [style.background]="b.cor"></div>
              </div>
              <div class="bar-count" [style.color]="b.cor">{{ b.count }}</div>
              <div class="bar-pct">{{ b.pct }}%</div>
            </div>
          </div>

          <!-- Aprovação vs Negação -->
          <div class="aprovacao-row">
            <div class="aprov-item aprov-ok">
              <mat-icon>check_circle</mat-icon>
              <span>{{ taxaAprovacao }}% aprovados</span>
            </div>
            <div class="aprov-item aprov-neg">
              <mat-icon>cancel</mat-icon>
              <span>{{ 100 - taxaAprovacao }}% negados/risco</span>
            </div>
          </div>
        </div>

        <!-- Consultas Recentes -->
        <div class="cv-card chart-card">
          <h4 class="section-title">
            <mat-icon style="font-size:16px">history</mat-icon>
            Últimas Consultas
          </h4>
          <div class="recentes-list">
            <div class="recente-item" *ngFor="let c of recentes">
              <div class="rec-badge" [style.background]="faixaCor(c.faixa) + '18'" [style.color]="faixaCor(c.faixa)">
                {{ c.score ?? '—' }}
              </div>
              <div class="rec-info">
                <div class="rec-doc">{{ c.documentoMask }}</div>
                <div class="rec-meta">
                  {{ faixaLabel(c.faixa) }} · {{ finLabel(c.finalidade) }}
                </div>
              </div>
              <div class="rec-data">{{ c.dataConsulta | date:'dd/MM HH:mm' }}</div>
            </div>
            <div class="sem-recentes" *ngIf="!recentes.length">
              Nenhuma consulta registrada ainda.
            </div>
          </div>
        </div>

      </div>

      <!-- Finalidades -->
      <div class="cv-card">
        <h4 class="section-title">
          <mat-icon style="font-size:16px">category</mat-icon>
          Consultas por Finalidade
        </h4>
        <div class="fin-grid">
          <div class="fin-item" *ngFor="let f of finalidadeBars">
            <div class="fin-icon" [style.color]="f.cor">
              <mat-icon>{{ f.icon }}</mat-icon>
            </div>
            <div class="fin-label">{{ f.label }}</div>
            <div class="fin-count" [style.color]="f.cor">{{ f.count }}</div>
            <div class="fin-track">
              <div class="fin-fill" [style.width]="f.pct + '%'" [style.background]="f.cor"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- ROI Banner -->
      <div class="roi-banner cv-card">
        <div class="roi-left">
          <mat-icon class="roi-icon">trending_up</mat-icon>
          <div>
            <div class="roi-title">ROI Projetado do Projeto</div>
            <div class="roi-sub">Baseado no épico CreditVision v1.0 — premissas conservadoras (4 contratos B2B)</div>
          </div>
        </div>
        <div class="roi-metrics">
          <div class="roi-metric">
            <div class="roi-val">547%</div>
            <div class="roi-lbl">ROI Ano 1</div>
          </div>
          <div class="roi-metric">
            <div class="roi-val">1,9 meses</div>
            <div class="roi-lbl">Payback</div>
          </div>
          <div class="roi-metric">
            <div class="roi-val">R$ 680k</div>
            <div class="roi-lbl">Retorno Est.</div>
          </div>
          <div class="roi-metric">
            <div class="roi-val">R$ 105k</div>
            <div class="roi-lbl">Investimento</div>
          </div>
        </div>
      </div>

    </div>

    <ng-template #spin>
      <div style="display:flex;align-items:center;justify-content:center;height:200px;">
        <mat-spinner diameter="40"></mat-spinner>
      </div>
    </ng-template>
  `,
  styles: [`
    .dash-layout { display: flex; flex-direction: column; gap: 1.25rem; max-width: 1100px; }

    .dash-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .dash-title  { font-size: 1.4rem; font-weight: 700; margin: 0; color: var(--cv-header-bg); }
    .dash-sub    { font-size: 0.82rem; color: var(--cv-text-muted); margin: 2px 0 0; }

    /* KPIs */
    .kpi-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; }
    .kpi-card { background: #fff; border: 1px solid var(--cv-border); border-radius: 12px;
                padding: 1.25rem; display: flex; gap: 14px; align-items: flex-start;
                box-shadow: 0 1px 4px rgba(0,0,0,.06); }
    .kpi-icon { width: 44px; height: 44px; border-radius: 10px; display: flex;
                align-items: center; justify-content: center; flex-shrink: 0; }
    .kpi-icon mat-icon { font-size: 22px; width: 22px; height: 22px; }
    .kpi-valor { font-size: 1.6rem; font-weight: 800; line-height: 1; }
    .kpi-label { font-size: 0.75rem; color: var(--cv-text-muted); margin-top: 4px; text-transform: uppercase; letter-spacing: .5px; }
    .kpi-sub   { font-size: 0.72rem; color: #9CA3AF; margin-top: 2px; }

    /* Row */
    .dash-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
    .chart-card { display: flex; flex-direction: column; gap: .75rem; }

    /* Barras faixa */
    .bar-list  { display: flex; flex-direction: column; gap: 10px; }
    .bar-row   { display: grid; grid-template-columns: 80px 1fr 30px 40px; align-items: center; gap: 10px; }
    .bar-label { font-size: .78rem; font-weight: 600; }
    .bar-track { height: 8px; background: #F3F4F6; border-radius: 4px; overflow: hidden; }
    .bar-fill  { height: 100%; border-radius: 4px; transition: width .8s ease; }
    .bar-count { font-size: .82rem; font-weight: 700; text-align: right; }
    .bar-pct   { font-size: .72rem; color: #9CA3AF; text-align: right; }

    .aprovacao-row { display: flex; gap: 12px; margin-top: .5rem; padding-top: .75rem; border-top: 1px solid #F3F4F6; }
    .aprov-item    { display: flex; align-items: center; gap: 6px; font-size: .8rem; }
    .aprov-item mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .aprov-ok  { color: #16A34A; }
    .aprov-neg { color: #DC2626; }

    /* Recentes */
    .recentes-list { display: flex; flex-direction: column; gap: 8px; }
    .recente-item  { display: flex; align-items: center; gap: 12px; padding: 6px 0;
                     border-bottom: 1px solid #F9FAFB; }
    .rec-badge     { width: 44px; height: 44px; border-radius: 8px; display: flex;
                     align-items: center; justify-content: center; font-weight: 800; font-size: .9rem; flex-shrink: 0; }
    .rec-info      { flex: 1; }
    .rec-doc       { font-family: monospace; font-size: .85rem; font-weight: 600; }
    .rec-meta      { font-size: .72rem; color: var(--cv-text-muted); }
    .rec-data      { font-size: .72rem; color: #9CA3AF; white-space: nowrap; }
    .sem-recentes  { text-align: center; color: #9CA3AF; font-size: .85rem; padding: 1rem; }

    /* Finalidades */
    .fin-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1.25rem; }
    .fin-item { display: flex; flex-direction: column; align-items: center; gap: 6px; }
    .fin-icon mat-icon { font-size: 28px; width: 28px; height: 28px; }
    .fin-label { font-size: .75rem; text-align: center; color: var(--cv-text-muted); }
    .fin-count { font-size: 1.4rem; font-weight: 800; }
    .fin-track { width: 100%; height: 6px; background: #F3F4F6; border-radius: 3px; overflow: hidden; }
    .fin-fill  { height: 100%; border-radius: 3px; transition: width .8s ease; }

    /* ROI Banner */
    .roi-banner  { background: linear-gradient(135deg, #7F1D1D 0%, #991B1B 100%); color: #fff; border: none; }
    .roi-left    { display: flex; align-items: center; gap: 14px; margin-bottom: 1rem; }
    .roi-icon    { font-size: 32px; width: 32px; height: 32px; opacity: .9; }
    .roi-title   { font-size: 1rem; font-weight: 700; }
    .roi-sub     { font-size: .75rem; opacity: .75; margin-top: 2px; }
    .roi-metrics { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; }
    .roi-metric  { background: rgba(255,255,255,.12); border-radius: 10px; padding: .75rem 1rem; text-align: center; }
    .roi-val     { font-size: 1.4rem; font-weight: 800; }
    .roi-lbl     { font-size: .7rem; opacity: .8; margin-top: 2px; text-transform: uppercase; letter-spacing: .5px; }

    @media (max-width: 900px) {
      .kpi-grid    { grid-template-columns: repeat(2,1fr); }
      .dash-row    { grid-template-columns: 1fr; }
      .fin-grid    { grid-template-columns: repeat(2,1fr); }
      .roi-metrics { grid-template-columns: repeat(2,1fr); }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private http = inject(HttpClient);

  loading   = true;
  kpis:     KPI[]          = [];
  faixaBars: FaixaBar[]    = [];
  recentes:  ConsultaRecente[] = [];
  finalidadeBars: Array<{label:string;count:number;pct:number;cor:string;icon:string}> = [];
  taxaAprovacao = 0;

  private token(): string { return sessionStorage.getItem('cv_token') || ''; }

  ngOnInit() {
    this.http.get<any>(`${environment.apiUrl}/credito/historico?size=100`, {
      headers: { Authorization: `Bearer ${this.token()}` }
    }).subscribe({
      next: (data) => { this.processar(data.content || []); this.loading = false; },
      error: ()    => { this.processar(this.mockLocal()); this.loading = false; },
    });
  }

  private processar(items: ConsultaRecente[]) {
    const total = items.length;

    // KPIs
    const scores   = items.filter(i => i.score !== null).map(i => i.score as number);
    const mediaScore = scores.length ? Math.round(scores.reduce((a,b) => a+b, 0) / scores.length) : 0;
    const aprovados  = items.filter(i => ['EXCELENTE','BOM'].includes(i.faixa)).length;

    this.kpis = [
      { label: 'Total de Consultas', valor: total,              icon: 'search',        cor: '#7F1D1D' },
      { label: 'Score Médio',        valor: mediaScore + ' pts', icon: 'bar_chart',     cor: '#1D4ED8', sub: 'base das consultas realizadas' },
      { label: 'Perfis Aprovados',   valor: aprovados,           icon: 'verified',      cor: '#16A34A', sub: `${total ? Math.round(aprovados/total*100) : 0}% do total` },
      { label: 'Perfis de Risco',    valor: total - aprovados,   icon: 'warning_amber', cor: '#DC2626', sub: `${total ? Math.round((total-aprovados)/total*100) : 0}% do total` },
    ];

    // Distribuição faixas
    const contagem: Record<string, number> = {};
    for (const f of Object.keys(FAIXA_META)) contagem[f] = 0;
    for (const i of items) if (i.faixa) contagem[i.faixa] = (contagem[i.faixa] || 0) + 1;

    this.faixaBars = Object.entries(FAIXA_META).map(([faixa, meta]) => ({
      faixa, label: meta.label, cor: meta.cor,
      count: contagem[faixa] || 0,
      pct: total ? Math.round((contagem[faixa] || 0) / total * 100) : 0,
    }));

    this.taxaAprovacao = total ? Math.round((aprovados / total) * 100) : 0;

    // Recentes
    this.recentes = items.slice(0, 7);

    // Finalidades
    const fins: Record<string, {label:string;count:number;cor:string;icon:string}> = {
      CONCESSAO_CREDITO:  { label: 'Concessão',    count: 0, cor: '#7F1D1D', icon: 'credit_card'  },
      MONITORAMENTO:      { label: 'Monitoramento',count: 0, cor: '#1D4ED8', icon: 'monitor_heart' },
      PARCERIA_COMERCIAL: { label: 'Parceria',     count: 0, cor: '#065F46', icon: 'handshake'    },
      ANALISE_RISCO:      { label: 'Análise Risco',count: 0, cor: '#92400E', icon: 'gavel'        },
    };
    for (const i of items) {
      const key = i.finalidade || 'CONCESSAO_CREDITO';
      if (fins[key]) fins[key].count++;
    }
    const maxFin = Math.max(...Object.values(fins).map(f => f.count), 1);
    this.finalidadeBars = Object.values(fins).map(f => ({
      ...f, pct: Math.round(f.count / maxFin * 100)
    }));
  }

  private mockLocal(): ConsultaRecente[] {
    return [
      { documentoMask: '529.***.***-25', score: 742, faixa: 'BOM',       finalidade: 'CONCESSAO_CREDITO', dataConsulta: new Date(Date.now()-1*3600000).toISOString() },
      { documentoMask: '111.***.***-35', score: 856, faixa: 'EXCELENTE', finalidade: 'ANALISE_RISCO',     dataConsulta: new Date(Date.now()-2*3600000).toISOString() },
      { documentoMask: '011.***.***-90', score: 512, faixa: 'REGULAR',   finalidade: 'MONITORAMENTO',     dataConsulta: new Date(Date.now()-5*3600000).toISOString() },
      { documentoMask: '987.***.***-00', score: 380, faixa: 'MUITO_RUIM',finalidade: 'CONCESSAO_CREDITO', dataConsulta: new Date(Date.now()-8*3600000).toISOString() },
      { documentoMask: '332.***.***/0001-04', score: 620, faixa: 'REGULAR', finalidade: 'PARCERIA_COMERCIAL', dataConsulta: new Date(Date.now()-24*3600000).toISOString() },
    ];
  }

  faixaCor(f: string)   { return FAIXA_META[f]?.cor   || '#6B7280'; }
  faixaLabel(f: string) { return FAIXA_META[f]?.label || f; }
  finLabel(f: string)   { return FIN_LABEL[f]          || f; }
}
