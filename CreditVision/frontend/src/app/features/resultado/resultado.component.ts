import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { ScoreGaugeComponent } from '../../shared/components/score-gauge/score-gauge.component';

const FAIXA_CONFIG: Record<string, { cor: string; bg: string; label: string }> = {
  EXCELENTE:  { cor: '#065F46', bg: '#D1FAE5', label: 'Excelente Pagador'  },
  BOM:        { cor: '#166534', bg: '#DCFCE7', label: 'Bom Pagador'        },
  REGULAR:    { cor: '#92400E', bg: '#FEF3C7', label: 'Pagador Regular'    },
  RUIM:       { cor: '#C2410C', bg: '#FFEDD5', label: 'Mau Pagador'        },
  MUITO_RUIM: { cor: '#991B1B', bg: '#FEE2E2', label: 'Inadimplente'       },
};

@Component({
  selector: 'cv-resultado',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe, MatButtonModule, MatIconModule,
            MatExpansionModule, ScoreGaugeComponent],
  template: `
    <div class="resultado-layout" *ngIf="res; else semDados">

      <!-- Breadcrumb / ações -->
      <div class="result-actions">
        <button mat-button routerLink="/consulta" class="btn-outline">
          <mat-icon>arrow_back</mat-icon> Nova Consulta
        </button>
        <div class="result-meta">
          <span class="badge badge-info">{{ res.protocolo }}</span>
          <span class="badge" [class]="res.fromCache ? 'badge-moderado' : 'badge-info'">
            {{ res.fromCache ? '📦 Cache' : '🌐 Tempo real' }}
          </span>
          <span class="badge badge-info">{{ res.dataConsulta | date:'dd/MM/yyyy HH:mm' }}</span>
        </div>
      </div>

      <!-- Status principal — como no Release Management -->
      <div class="status-banner" [style.background]="faixaCfg.bg" [style.border-color]="faixaCfg.cor + '44'">
        <div class="status-content">
          <div class="status-label" [style.color]="faixaCfg.cor">STATUS DO SCORE</div>
          <div class="status-value" [style.color]="faixaCfg.cor">{{ faixaCfg.label }}</div>
          <div class="status-desc">{{ res.recomendacao }}</div>
        </div>
        <div class="status-score" [style.color]="faixaCfg.cor">
          <cv-score-gauge *ngIf="res.score !== null" [score]="res.score" [faixa]="res.faixa"></cv-score-gauge>
          <div *ngIf="res.score === null" class="score-lgpd-mask">
            <mat-icon style="font-size:36px;width:36px;height:36px">lock</mat-icon>
            <div style="font-size:.75rem;margin-top:4px">Oculto (LGPD)</div>
          </div>
        </div>
      </div>

      <!-- Grid de informações -->
      <div class="result-grid">

        <!-- Card: Dados do documento -->
        <div class="cv-card info-card">
          <h4 class="section-title">
            <mat-icon style="font-size:16px">badge</mat-icon>
            Dados do Documento
          </h4>
          <div class="info-grid">
            <div class="info-item">
              <div class="info-label">Documento</div>
              <div class="info-value mono">{{ res.documentoMask }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Tipo</div>
              <div class="info-value">{{ res.tipoDocumento }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">Score</div>
              <div class="info-value" [style.color]="faixaCfg.cor">
                <ng-container *ngIf="res.score !== null">{{ res.score }} pts</ng-container>
                <span *ngIf="res.score === null" style="font-size:.78rem;color:#6B7280">Restrito (LGPD)</span>
              </div>
            </div>
            <div class="info-item">
              <div class="info-label">Faixa</div>
              <div class="info-value">
                <span class="badge" [style.background]="faixaCfg.bg" [style.color]="faixaCfg.cor">
                  {{ faixaCfg.label }}
                </span>
              </div>
            </div>
            <div class="info-item">
              <div class="info-label">Finalidade</div>
              <div class="info-value">{{ res.finalidade | titlecase }}</div>
            </div>
          </div>
        </div>

        <!-- Card: Fatores de risco -->
        <div class="cv-card" *ngIf="res.fatoresRisco?.length">
          <h4 class="section-title">
            <mat-icon style="font-size:16px">analytics</mat-icon>
            Fatores de Risco
          </h4>
          <div class="fatores-list">
            <div class="fator-item" *ngFor="let f of res.fatoresRisco">
              <div class="fator-nome">{{ f.nome }}</div>
              <div class="fator-bar-wrap">
                <div class="fator-bar" [style.width]="f.peso + '%'"
                     [style.background]="impactoCor(f.impacto)"></div>
              </div>
              <div class="fator-impacto" [style.color]="impactoCor(f.impacto)">{{ f.impacto }}</div>
              <div class="fator-peso">{{ f.peso }}%</div>
            </div>
          </div>
        </div>

      </div><!-- /result-grid -->

      <!-- ══════════════════════════════════════════════
           BLOCO: EXPLICAÇÃO IA
      ══════════════════════════════════════════════ -->
      <div class="cv-card ia-card" *ngIf="res.explicacaoIA">
        <h4 class="section-title">
          <mat-icon style="font-size:16px">psychology</mat-icon>
          Análise Inteligente
          <span class="ia-badge">IA</span>
        </h4>
        <p class="ia-texto">{{ res.explicacaoIA }}</p>
      </div>

      <!-- ══════════════════════════════════════════════
           BLOCO: CONCESSÃO DE CRÉDITO
      ══════════════════════════════════════════════ -->
      <div class="cv-card fin-card" *ngIf="res.finalidade === 'CONCESSAO_CREDITO' && res.credito">
        <h4 class="section-title">
          <mat-icon style="font-size:16px">credit_card</mat-icon>
          Parecer de Crédito
        </h4>
        <div class="concessao-banner"
             [class.aprovado]="res.credito.condicao === 'APROVADO'"
             [class.condicional]="res.credito.condicao === 'CONDICIONAL'"
             [class.negado]="res.credito.condicao === 'NEGADO'">
          <div class="con-status">{{ res.credito.condicao }}</div>
          <div class="con-valor" *ngIf="res.credito.limiteAprovado > 0">
            Limite: <strong>{{ res.credito.limiteAprovado | currency:'BRL':'symbol':'1.0-0' }}</strong>
          </div>
          <div class="con-detalhe" *ngIf="res.credito.prazoMaximoMeses > 0">
            Prazo máx.: {{ res.credito.prazoMaximoMeses }} meses &nbsp;|&nbsp;
            Taxa sugerida: {{ res.credito.taxaMensalSugerida }}% a.m.
          </div>
          <div class="con-detalhe" *ngIf="res.credito.limiteAprovado === 0">
            Documento com restrições significativas. Crédito não liberado.
          </div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════
           BLOCO: MONITORAMENTO
      ══════════════════════════════════════════════ -->
      <div class="cv-card fin-card" *ngIf="res.finalidade === 'MONITORAMENTO' && res.monitoramento">
        <h4 class="section-title">
          <mat-icon style="font-size:16px">trending_up</mat-icon>
          Painel de Monitoramento
        </h4>
        <div class="monitor-grid">
          <div class="monitor-item">
            <div class="mon-label">Score Atual</div>
            <div class="mon-valor" [style.color]="faixaCfg.cor">{{ res.monitoramento.scoreAtual }} pts</div>
          </div>
          <div class="monitor-item">
            <div class="mon-label">Score Anterior</div>
            <div class="mon-valor">{{ res.monitoramento.scoreAnterior }} pts</div>
          </div>
          <div class="monitor-item">
            <div class="mon-label">Variação</div>
            <div class="mon-valor" [style.color]="res.monitoramento.variacao >= 0 ? '#16A34A' : '#DC2626'">
              {{ res.monitoramento.variacao >= 0 ? '+' : '' }}{{ res.monitoramento.variacao }} pts
            </div>
          </div>
          <div class="monitor-item">
            <div class="mon-label">Tendência</div>
            <div class="mon-valor tendencia" [class]="'tend-' + res.monitoramento.tendencia">
              {{ res.monitoramento.tendencia }}
            </div>
          </div>
        </div>
        <div class="alertas-list" *ngIf="res.monitoramento.alertas?.length">
          <div class="alerta-item" *ngFor="let a of res.monitoramento.alertas"
               [class]="'alerta-' + a.severidade">
            <mat-icon style="font-size:16px">{{ a.severidade === 'ALTA' ? 'warning' : a.severidade === 'MEDIA' ? 'info' : 'check_circle' }}</mat-icon>
            <span>{{ a.descricao }}</span>
          </div>
        </div>
        <div class="mon-proxima">
          Próxima verificação agendada: <strong>{{ res.monitoramento.proximaVerificacao | date:'dd/MM/yyyy' }}</strong>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════
           BLOCO: PARCERIA COMERCIAL (LGPD)
      ══════════════════════════════════════════════ -->
      <div class="cv-card fin-card" *ngIf="res.finalidade === 'PARCERIA_COMERCIAL' && res.lgpd">
        <h4 class="section-title">
          <mat-icon style="font-size:16px">handshake</mat-icon>
          Parecer Comercial
        </h4>
        <div class="lgpd-banner" [class.apto]="res.lgpd.apto" [class.inapto]="!res.lgpd.apto">
          <div class="lgpd-status">{{ res.lgpd.apto ? 'APTO' : 'INAPTO' }}</div>
          <div class="lgpd-risco">Nível de risco: <strong>{{ res.lgpd.nivelRisco }}</strong></div>
          <p class="lgpd-parecer">{{ res.lgpd.parecerComercial }}</p>
        </div>
        <div class="lgpd-nota">
          <mat-icon style="font-size:14px;vertical-align:middle">lock</mat-icon>
          {{ res.lgpd.nota }}
        </div>
      </div>

      <!-- ══════════════════════════════════════════════
           BLOCO: ANÁLISE DE RISCO
      ══════════════════════════════════════════════ -->
      <div class="cv-card fin-card" *ngIf="res.finalidade === 'ANALISE_RISCO' && res.analiseRisco">
        <h4 class="section-title">
          <mat-icon style="font-size:16px">gavel</mat-icon>
          Análise de Risco Completa
        </h4>

        <div class="risco-global" [class]="'rg-' + res.analiseRisco.nivelRiscoGlobal">
          Nível de Risco Global: <strong>{{ res.analiseRisco.nivelRiscoGlobal }}</strong>
          &nbsp;|&nbsp; Score Ponderado: <strong>{{ res.analiseRisco.scorePonderado }} pts</strong>
        </div>

        <!-- Protestos -->
        <div class="risco-secao" *ngIf="res.analiseRisco.protestos?.length">
          <div class="risco-secao-titulo">
            <mat-icon style="font-size:14px">receipt_long</mat-icon> Protestos Encontrados
          </div>
          <div class="protest-item" *ngFor="let p of res.analiseRisco.protestos">
            <span>{{ p.cartorio }}</span>
            <span class="protest-val">R$ {{ p.valor }}</span>
            <span class="protest-dt">{{ p.data }}</span>
          </div>
        </div>
        <div class="risco-secao risco-ok" *ngIf="!res.analiseRisco.protestos?.length">
          <mat-icon style="font-size:14px">check_circle</mat-icon> Nenhum protesto encontrado.
        </div>

        <!-- Ações judiciais -->
        <div class="risco-secao" *ngIf="res.analiseRisco.acoesJudiciais.total > 0">
          <div class="risco-secao-titulo">
            <mat-icon style="font-size:14px">balance</mat-icon>
            Ações Judiciais: {{ res.analiseRisco.acoesJudiciais.total }} total
            ({{ res.analiseRisco.acoesJudiciais.ativas }} ativas)
          </div>
          <div class="protest-item">{{ res.analiseRisco.acoesJudiciais.tipo }}</div>
        </div>
        <div class="risco-secao risco-ok" *ngIf="res.analiseRisco.acoesJudiciais.total === 0">
          <mat-icon style="font-size:14px">check_circle</mat-icon> Nenhuma ação judicial ativa.
        </div>

        <!-- Restrições bancárias -->
        <div class="risco-secao" *ngIf="res.analiseRisco.restricoesBancarias?.length">
          <div class="risco-secao-titulo">
            <mat-icon style="font-size:14px">account_balance</mat-icon> Restrições Bancárias
          </div>
          <div class="protest-item" *ngFor="let r of res.analiseRisco.restricoesBancarias">
            <span>{{ r.banco }}</span>
            <span>{{ r.tipo }}</span>
            <span class="protest-dt">{{ r.data }}</span>
          </div>
        </div>
        <div class="risco-secao risco-ok" *ngIf="!res.analiseRisco.restricoesBancarias?.length">
          <mat-icon style="font-size:14px">check_circle</mat-icon> Sem restrições bancárias.
        </div>
      </div>

    </div>
    <!-- /resultado-layout -->

    <ng-template #semDados>
      <div class="sem-dados cv-card">
        <mat-icon>search_off</mat-icon>
        <p>Nenhum resultado disponível.</p>
        <button mat-raised-button class="btn-primary" routerLink="/consulta">
          Fazer Consulta
        </button>
      </div>
    </ng-template>
  `,
  styles: [`
    .resultado-layout { max-width: 960px; display: flex; flex-direction: column; gap: 1.25rem; }

    .result-actions {
      display: flex; align-items: center; justify-content: space-between;
    }
    .result-meta { display: flex; gap: 8px; align-items: center; }

    /* Banner de status — inspirado no "STATUS COLEGIADO: Aprovada" */
    .status-banner {
      border-radius: 12px;
      border: 1.5px solid;
      padding: 1.5rem 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .status-label { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
    .status-value { font-size: 2rem; font-weight: 800; margin: 4px 0; }
    .status-desc  { font-size: 0.875rem; opacity: .75; max-width: 400px; }

    /* Grid de cards */
    .result-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }

    /* Info card */
    .info-card   { }
    .mono        { font-family: monospace; font-size: 1rem; }

    /* Fatores de risco */
    .fatores-list   { display: flex; flex-direction: column; gap: 14px; }
    .fator-item     { display: grid; grid-template-columns: 1fr auto auto auto; align-items: center; gap: 12px; }
    .fator-nome     { font-size: 0.825rem; }
    .fator-bar-wrap { height: 6px; background: #E5E7EB; border-radius: 3px; overflow: hidden; }
    .fator-bar      { height: 100%; border-radius: 3px; transition: width .6s ease; }
    .fator-impacto  { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; width: 50px; text-align: right; }
    .fator-peso     { font-size: 0.72rem; color: var(--cv-text-muted); width: 30px; text-align: right; }

    /* Explicação IA */
    .ia-card   { border-left: 3px solid #7F1D1D; background: #FFF7F7; }
    .ia-badge  { font-size: .62rem; font-weight: 800; background: #7F1D1D; color: #fff;
                 padding: 2px 7px; border-radius: 20px; letter-spacing: .5px; margin-left: 8px; vertical-align: middle; }
    .ia-texto  { font-size: .875rem; line-height: 1.65; color: #374151; margin: 0; }

    /* Score oculto LGPD */
    .score-lgpd-mask { display:flex; flex-direction:column; align-items:center; justify-content:center;
      width:120px; height:120px; border-radius:50%; background:rgba(0,0,0,.06); }

    /* Sem dados */
    .sem-dados { text-align: center; padding: 3rem; max-width: 400px; margin: 2rem auto; }
    .sem-dados mat-icon { font-size: 48px; width: 48px; height: 48px; color: #9CA3AF; margin-bottom: 1rem; }

    /* ── Cards de Finalidade ── */
    .fin-card { margin-top: 0; }

    /* Concessão */
    .concessao-banner { border-radius: 8px; padding: 1rem 1.5rem; display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
    .concessao-banner.aprovado   { background: #DCFCE7; border-left: 4px solid #16A34A; }
    .concessao-banner.condicional{ background: #FEF3C7; border-left: 4px solid #D97706; }
    .concessao-banner.negado     { background: #FEE2E2; border-left: 4px solid #DC2626; }
    .con-status { font-weight: 800; font-size: 1.1rem; letter-spacing: 1px; }
    .con-valor  { font-size: 1rem; }
    .con-detalhe{ font-size: 0.82rem; color: #6B7280; width: 100%; }

    /* Monitoramento */
    .monitor-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; margin-bottom: 1rem; }
    .monitor-item { background: #F9FAFB; border-radius: 8px; padding: .75rem 1rem; text-align: center; }
    .mon-label  { font-size: 0.72rem; color: #6B7280; text-transform: uppercase; margin-bottom: 4px; }
    .mon-valor  { font-size: 1.25rem; font-weight: 700; }
    .tendencia  { font-size: .85rem !important; padding: 4px 8px; border-radius: 20px; }
    .tend-MELHORA  { background: #DCFCE7; color: #16A34A; }
    .tend-PIORA    { background: #FEE2E2; color: #DC2626; }
    .tend-ESTAVEL  { background: #F3F4F6; color: #6B7280; }
    .alertas-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: .75rem; }
    .alerta-item  { display: flex; align-items: center; gap: 8px; padding: .6rem 1rem; border-radius: 6px; font-size: .82rem; }
    .alerta-ALTA  { background: #FEE2E2; color: #991B1B; }
    .alerta-MEDIA { background: #FEF3C7; color: #92400E; }
    .alerta-INFO  { background: #DCFCE7; color: #065F46; }
    .mon-proxima  { font-size: 0.8rem; color: #6B7280; margin-top: .5rem; }

    /* LGPD / Parceria */
    .lgpd-banner { border-radius: 8px; padding: 1rem 1.5rem; margin-bottom: .75rem; }
    .lgpd-banner.apto   { background: #DCFCE7; border-left: 4px solid #16A34A; }
    .lgpd-banner.inapto { background: #FEE2E2; border-left: 4px solid #DC2626; }
    .lgpd-status  { font-weight: 800; font-size: 1.25rem; margin-bottom: 4px; }
    .lgpd-risco   { font-size: .875rem; margin-bottom: 4px; }
    .lgpd-parecer { font-size: .82rem; margin: 8px 0 0; color: #374151; }
    .lgpd-nota    { font-size: 0.75rem; color: #6B7280; background: #F9FAFB; border-radius: 6px; padding: .5rem .75rem; }

    /* Análise de Risco */
    .risco-global { font-size: .9rem; padding: .6rem 1rem; border-radius: 6px; margin-bottom: 1rem; background:#F3F4F6; }
    .rg-BAIXO   { background:#DCFCE7; color:#065F46; }
    .rg-MÉDIO   { background:#FEF3C7; color:#92400E; }
    .rg-ALTO    { background:#FFEDD5; color:#C2410C; }
    .rg-CRÍTICO { background:#FEE2E2; color:#991B1B; }
    .risco-secao       { margin-bottom: .75rem; }
    .risco-secao-titulo{ display:flex; align-items:center; gap:6px; font-size:.8rem; font-weight:600; margin-bottom:6px; color:#374151; }
    .risco-ok          { display:flex; align-items:center; gap:6px; font-size:.82rem; color:#16A34A; }
    .protest-item { display:flex; gap:12px; font-size:.82rem; padding:.4rem .5rem; border-bottom:1px solid #F3F4F6; }
    .protest-val  { font-weight:600; color:#DC2626; }
    .protest-dt   { color:#6B7280; margin-left:auto; }

    @media (max-width: 768px) {
      .result-grid { grid-template-columns: 1fr; }
      .status-banner { flex-direction: column; text-align: center; }
      .monitor-grid { grid-template-columns: repeat(2,1fr); }
    }
  `]
})
export class ResultadoComponent implements OnInit {
  private router = inject(Router);
  res: any = null;

  get faixaCfg() {
    return FAIXA_CONFIG[this.res?.faixa] || { cor: '#6B7280', bg: '#F3F4F6', label: 'Indefinido' };
  }

  ngOnInit() {
    const raw = sessionStorage.getItem('cv_resultado');
    if (!raw) { this.router.navigate(['/consulta']); return; }
    this.res = JSON.parse(raw);
  }

  impactoCor(impacto: string) {
    return { ALTO: '#16A34A', 'MÉDIO': '#D97706', BAIXO: '#DC2626', MEDIO: '#D97706' }[impacto] || '#6B7280';
  }
}
