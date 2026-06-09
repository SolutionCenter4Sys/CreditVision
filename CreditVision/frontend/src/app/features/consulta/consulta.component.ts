import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { documentoValidator } from '../../shared/validators/documento.validator';
import { AlertComponent } from '../../shared/components/alert/alert.component';
import { environment } from '../../../environments/environment';

const FINALIDADES = [
  { value: 'CONCESSAO_CREDITO',  label: 'Concessão de Crédito'  },
  { value: 'MONITORAMENTO',      label: 'Monitoramento'          },
  { value: 'PARCERIA_COMERCIAL', label: 'Parceria Comercial'     },
  { value: 'ANALISE_RISCO',      label: 'Análise de Risco'       },
];

const DEMO_CPFS = [
  { cpf: '52998224725',   mask: '529.982.247-25', score: 742, faixa: 'BOM',        cor: '#388E3C' },
  { cpf: '11144477735',   mask: '111.444.777-35', score: 856, faixa: 'EXCELENTE',  cor: '#1B5E20' },
  { cpf: '26394052024',   mask: '263.940.520-24', score: 690, faixa: 'REGULAR',    cor: '#F9A825' },
  { cpf: '98765432100',   mask: '987.654.321-00', score: 380, faixa: 'MUITO RUIM', cor: '#B71C1C' },
];

// ─── Mock local — fallback offline (espelha server.js) ───────────────────────

const _SCORES_FIXOS: Record<string, { score: number; faixa: string }> = {
  '52998224725':    { score: 742, faixa: 'BOM'        },
  '11144477735':    { score: 856, faixa: 'EXCELENTE'  },
  '26394052024':    { score: 690, faixa: 'REGULAR'    },
  '98765432100':    { score: 380, faixa: 'MUITO_RUIM' },
  '33200574000104': { score: 620, faixa: 'REGULAR'    },
  '45543915000187': { score: 780, faixa: 'BOM'        },
};

const _FAIXA_CFG: Record<string, { corFaixa: string; recomendacao: string }> = {
  EXCELENTE:  { corFaixa: 'VERDE_ESCURO', recomendacao: 'Crédito aprovado sem restrições.'                           },
  BOM:        { corFaixa: 'VERDE',        recomendacao: 'Risco baixo. Crédito recomendado com análise padrão.'       },
  REGULAR:    { corFaixa: 'AMARELO',      recomendacao: 'Risco moderado. Solicite garantias ou documentação.'        },
  RUIM:       { corFaixa: 'LARANJA',      recomendacao: 'Risco alto. Crédito não recomendado para valores elevados.' },
  MUITO_RUIM: { corFaixa: 'VERMELHO',     recomendacao: 'Crédito negado. Documento com restrições significativas.'   },
};

function _mascarar(doc: string): string {
  if (doc.length === 11) return `${doc.slice(0,3)}.***.***-${doc.slice(9)}`;
  if (doc.length === 14) return `${doc.slice(0,2)}.***.***/****-${doc.slice(12)}`;
  return '***';
}

function _calcScore(doc: string): number {
  const soma = doc.split('').reduce((a: number, c: string) => a + (isNaN(+c) ? 0 : +c), 0);
  return [850,760,690,620,540,450,350][soma % 7];
}

function _fromScore(s: number): string {
  if (s > 800) return 'EXCELENTE';
  if (s > 700) return 'BOM';
  if (s > 500) return 'REGULAR';
  if (s > 400) return 'RUIM';
  return 'MUITO_RUIM';
}

function _fatores(score: number): Array<{nome: string; impacto: string; peso: number}> {
  return [
    { nome: 'Histórico de pagamentos',   impacto: score >= 700 ? 'ALTO' : score >= 500 ? 'MÉDIO' : 'BAIXO', peso: 35 },
    { nome: 'Nível de endividamento',    impacto: score >= 700 ? 'BAIXO': score >= 500 ? 'MÉDIO' : 'ALTO',  peso: 30 },
    { nome: 'Consultas recentes ao CPF', impacto: score >= 600 ? 'BAIXO': 'ALTO',                           peso: 15 },
    { nome: 'Tempo de relacionamento',   impacto: score >= 750 ? 'ALTO' : 'MÉDIO',                          peso: 20 },
  ];
}

function _enriquece(res: Record<string, unknown>, fin: string, score: number, doc: string): void {
  const seed = doc.split('').reduce((a: number, c: string) => a + (+c || 0), 0);
  if (fin === 'CONCESSAO_CREDITO') {
    const limite = score >= 800 ? 50000 : score >= 700 ? 25000 : score >= 500 ? 8000 : score >= 400 ? 2000 : 0;
    const prazo  = score >= 800 ? 60 : score >= 700 ? 48 : score >= 500 ? 24 : score >= 400 ? 12 : 0;
    const taxa   = score >= 800 ? 1.2 : score >= 700 ? 1.8 : score >= 500 ? 3.5 : score >= 400 ? 6.9 : null;
    res['credito'] = { limiteAprovado: limite, prazoMaximoMeses: prazo, taxaMensalSugerida: taxa,
                       condicao: limite === 0 ? 'NEGADO' : score >= 700 ? 'APROVADO' : 'CONDICIONAL' };
  } else if (fin === 'MONITORAMENTO') {
    const delta = (seed % 5 === 0) ? -45 : (seed % 3 === 0) ? 28 : (seed % 2 === 0) ? -12 : 7;
    res['monitoramento'] = {
      scoreAtual: score, scoreAnterior: Math.max(0, Math.min(1000, score - delta)), variacao: delta,
      tendencia: delta > 0 ? 'MELHORA' : delta < 0 ? 'PIORA' : 'ESTAVEL',
      alertas: delta < -30
        ? [{ tipo: 'QUEDA_ACENTUADA', descricao: `Score caiu ${Math.abs(delta)} pontos.`, severidade: 'ALTA'  }]
        : delta < 0
        ? [{ tipo: 'QUEDA_LEVE',      descricao: `Redução de ${Math.abs(delta)} pontos.`, severidade: 'MEDIA' }]
        : [{ tipo: 'EVOLUCAO_POSITIVA', descricao: `Score melhorou ${delta} pontos.`,     severidade: 'INFO'  }],
      proximaVerificacao: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    };
    res['fatoresRisco'] = (_fatores(score) as unknown[]).slice(0, 2);
  } else if (fin === 'PARCERIA_COMERCIAL') {
    res['lgpd'] = {
      scoreExibido: false,
      nota: 'Conforme LGPD Art. 12, o score numérico exato não é compartilhado para finalidade de parceria comercial.',
      nivelRisco: score >= 700 ? 'BAIXO' : score >= 500 ? 'MÉDIO' : 'ALTO',
      apto: score >= 600,
      parecerComercial: score >= 700 ? 'Apta para parceria comercial.'
                      : score >= 500 ? 'Parceria viável com cláusulas de garantia.'
                      : 'Parceria não recomendada.',
    };
    res['score']        = null;
    res['fatoresRisco'] = [
      { nome: 'Capacidade de pagamento', impacto: score >= 700 ? 'ALTO' : 'BAIXO', peso: 60 },
      { nome: 'Regularidade fiscal',     impacto: score >= 600 ? 'ALTO' : 'BAIXO', peso: 40 },
    ];
  } else if (fin === 'ANALISE_RISCO') {
    res['analiseRisco'] = {
      protestos: score < 600 ? [{ valor: ((seed * 137) % 9000 + 1000).toFixed(2), cartorio: 'Cartório de Protestos de SP', data: '2024-08-10' }] : [],
      acoesJudiciais: { total: score < 500 ? (seed % 4) + 1 : 0, ativas: score < 450 ? (seed % 3) + 1 : 0, tipo: score < 500 ? 'Execução de Título Extrajudicial' : null },
      restricoesBancarias: score < 550 ? [{ banco: 'Banco XYZ', tipo: 'Cheque sem Fundo', data: '2025-01-15' }] : [],
      scorePonderado: Math.max(0, score - (score < 600 ? 40 : 0)),
      nivelRiscoGlobal: score >= 700 ? 'BAIXO' : score >= 500 ? 'MÉDIO' : score >= 350 ? 'ALTO' : 'CRÍTICO',
    };
    res['fatoresRisco'] = [
      { nome: 'Histórico de pagamentos', impacto: score >= 700 ? 'ALTO' : score >= 500 ? 'MÉDIO' : 'BAIXO', peso: 30 },
      { nome: 'Nível de endividamento',  impacto: score >= 700 ? 'BAIXO': score >= 500 ? 'MÉDIO' : 'ALTO',  peso: 25 },
      { nome: 'Protestos e pendências',  impacto: score >= 600 ? 'BAIXO': score >= 450 ? 'MÉDIO' : 'ALTO',  peso: 20 },
      { nome: 'Ações judiciais ativas',  impacto: score >= 650 ? 'BAIXO': score >= 500 ? 'MÉDIO' : 'ALTO',  peso: 15 },
      { nome: 'Consultas recentes',      impacto: score >= 600 ? 'BAIXO': 'ALTO',                           peso: 6  },
      { nome: 'Tempo de relacionamento', impacto: score >= 750 ? 'ALTO' : 'MÉDIO',                          peso: 4  },
    ];
  }
}

function gerarRespostaMockLocal(doc: string, finalidade: string): Record<string, unknown> {
  const fixed = _SCORES_FIXOS[doc];
  const score = fixed ? fixed.score : _calcScore(doc);
  const faixa = fixed ? fixed.faixa : _fromScore(score);
  const cfg   = _FAIXA_CFG[faixa];
  const fin   = finalidade || 'CONCESSAO_CREDITO';
  const res: Record<string, unknown> = {
    protocolo:     `PROT-LOCAL-${Date.now()}`,
    documentoMask: _mascarar(doc),
    tipoDocumento: doc.length === 11 ? 'CPF' : 'CNPJ',
    score, faixa,
    corFaixa:      cfg.corFaixa,
    recomendacao:  cfg.recomendacao,
    fatoresRisco:  _fatores(score),
    fromCache:     false,
    finalidade:    fin,
    dataConsulta:  new Date().toISOString(),
    _modoOffline:  true,
  };
  _enriquece(res, fin, score, doc);

  // Explicação IA offline
  const textos: Record<string, string> = {
    CONCESSAO_CREDITO: score >= 700
      ? `Score ${score} pts — perfil de baixo risco. Histórico de pagamentos consistente e nível de endividamento controlado. Crédito recomendado com condições padrão de mercado.`
      : score >= 500
      ? `Score ${score} pts — perfil moderado. Capacidade de pagamento presente, mas com pontos de atenção. Crédito condicional com garantias adicionais e limite reduzido.`
      : `Score ${score} pts — perfil de alto risco. Indicadores de inadimplência identificados. Concessão de crédito não recomendada no momento.`,
    MONITORAMENTO: score >= 700
      ? `Perfil estável. Score ${score} pts mantém-se na faixa favorável. Monitoramento de rotina suficiente.`
      : `Atenção requerida. Score ${score} pts indica variação que merece acompanhamento frequente.`,
    PARCERIA_COMERCIAL: score >= 600
      ? `Perfil apto para parceria comercial. Indicadores financeiros demonstram solidez e confiabilidade.`
      : `Parceria não recomendada. Perfil apresenta instabilidade financeira que representa risco ao negócio.`,
    ANALISE_RISCO: score >= 700
      ? `Risco global baixo. Score ${score} pts sem pendências jurídicas ou bancárias identificadas.`
      : `Risco elevado identificado. Score ${score} pts com múltiplos fatores negativos. Análise jurídica recomendada antes de qualquer operação.`,
  };
  res['explicacaoIA'] = textos[fin] || textos['CONCESSAO_CREDITO'];

  return res;
}

// ─────────────────────────────────────────────────────────────────────────────

@Component({
  selector: 'cv-consulta',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
            MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
            MatCardModule, AlertComponent],
  template: `
    <div class="consulta-layout">

      <!-- Formulário principal -->
      <div class="form-col">
        <div class="cv-card">
          <div class="card-header">
            <mat-icon class="card-icon">search</mat-icon>
            <div>
              <h3 class="section-title" style="margin:0">Nova Consulta de Score</h3>
              <p class="card-desc">Informe o documento para consultar o score de crédito.</p>
            </div>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>CPF ou CNPJ</mat-label>
              <mat-icon matPrefix style="margin-right:8px;color:#9CA3AF">badge</mat-icon>
              <input matInput formControlName="documento"
                     placeholder="000.000.000-00 ou 00.000.000/0000-00"
                     maxlength="18"
                     autocomplete="off" />
              <mat-hint>Tipo detectado automaticamente pelo número de dígitos</mat-hint>
              <mat-error *ngIf="form.get('documento')?.hasError('required')">Obrigatório</mat-error>
              <mat-error *ngIf="form.get('documento')?.hasError('documentoInvalido')">CPF ou CNPJ inválido</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Finalidade</mat-label>
              <mat-icon matPrefix style="margin-right:8px;color:#9CA3AF">description</mat-icon>
              <mat-select formControlName="finalidade">
                <mat-option *ngFor="let f of finalidades" [value]="f.value">{{ f.label }}</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Observação (opcional)</mat-label>
              <textarea matInput formControlName="observacao" rows="2" maxlength="500"></textarea>
              <mat-hint align="end">{{ form.get('observacao')?.value?.length || 0 }}/500</mat-hint>
            </mat-form-field>

            <cv-alert [message]="errorMsg"></cv-alert>

            <button mat-raised-button class="btn-primary submit-btn" type="submit" [disabled]="loading">
              <mat-spinner diameter="18" *ngIf="loading; else btnTxt"></mat-spinner>
              <ng-template #btnTxt>
                <mat-icon>insights</mat-icon> Consultar Score
              </ng-template>
            </button>
          </form>
        </div>
      </div>

      <!-- Painel de atalhos demo -->
      <div class="demo-col">
        <div class="cv-card demo-card">
          <h4 class="section-title">
            <mat-icon style="font-size:16px;color:var(--cv-text-muted)">science</mat-icon>
            Atalhos para Demo
          </h4>
          <p class="demo-desc">Clique em um CPF para preencher automaticamente.</p>

          <div class="demo-list">
            <button class="demo-item" *ngFor="let d of demoCpfs"
                    (click)="preencherCpf(d.cpf)" type="button">
              <div class="demo-item-left">
                <span class="demo-cpf-mask">{{ d.mask }}</span>
                <span class="demo-faixa" [style.color]="d.cor">{{ d.faixa }}</span>
              </div>
              <div class="demo-score" [style.color]="d.cor">{{ d.score }} pts</div>
            </button>
          </div>

          <div class="demo-tip">
            <mat-icon style="font-size:14px">info_outline</mat-icon>
            Qualquer CPF válido retorna score determinístico.
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .consulta-layout {
      display: grid;
      grid-template-columns: 1fr 340px;
      gap: 1.5rem;
      align-items: start;
      max-width: 960px;
    }

    .card-header {
      display: flex; gap: 14px; align-items: flex-start;
      margin-bottom: 1.5rem;
    }
    .card-icon {
      font-size: 28px; width: 28px; height: 28px;
      color: var(--cv-accent-red); margin-top: 2px;
    }
    .card-desc { color: var(--cv-text-muted); font-size: 0.85rem; margin: 2px 0 0; }

    .full-width  { width: 100%; margin-bottom: .75rem; }
    .submit-btn  {
      width: 100%; padding: .75rem; font-size: 0.95rem;
      display: flex; align-items: center; justify-content: center; gap: 6px;
      margin-top: .25rem;
    }

    /* Demo card */
    .demo-card   { background: #FFFBEB; border: 1px solid #FDE68A; }
    .demo-desc   { font-size: 0.8rem; color: var(--cv-text-muted); margin: -8px 0 1rem; }

    .demo-list   { display: flex; flex-direction: column; gap: 6px; margin-bottom: 1rem; }
    .demo-item {
      display: flex; justify-content: space-between; align-items: center;
      background: #fff; border: 1px solid var(--cv-border);
      border-radius: 8px; padding: 10px 12px; cursor: pointer;
      text-align: left; width: 100%; transition: all .15s;
      &:hover { border-color: #FCA5A5; background: #FEF2F2; transform: translateX(2px); }
    }
    .demo-item-left  { display: flex; flex-direction: column; gap: 2px; }
    .demo-cpf-mask   { font-family: monospace; font-size: 0.875rem; font-weight: 600; color: #1A1A1A; }
    .demo-faixa      { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; }
    .demo-score      { font-weight: 800; font-size: 1rem; }

    .demo-tip {
      display: flex; align-items: center; gap: 6px;
      font-size: 0.75rem; color: var(--cv-text-muted);
    }

    @media (max-width: 768px) {
      .consulta-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class ConsultaComponent {
  private fb     = inject(FormBuilder);
  private http   = inject(HttpClient);
  private router = inject(Router);

  form = this.fb.group({
    documento:  ['', [Validators.required, documentoValidator()]],
    finalidade: ['CONCESSAO_CREDITO', Validators.required],
    observacao: [''],
  });

  finalidades = FINALIDADES;
  demoCpfs    = DEMO_CPFS;
  loading     = false;
  errorMsg    = '';

  preencherCpf(cpf: string) {
    this.form.patchValue({ documento: cpf });
    this.form.get('documento')?.markAsTouched();
    this.errorMsg = '';
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading  = true;
    this.errorMsg = '';

    const digits    = (this.form.value.documento || '').replace(/\D/g, '');
    const finalidade = this.form.value.finalidade ?? 'CONCESSAO_CREDITO';

    this.http.post<any>(`${environment.apiUrl}/credito/score`, {
      documento: digits, finalidade, observacao: this.form.value.observacao,
    }).subscribe({
      next: (res) => {
        this.loading = false;
        sessionStorage.setItem('cv_resultado', JSON.stringify(res));
        this.router.navigate(['/resultado']);
      },
      error: (err) => {
        this.loading = false;
        // Status 0 = sem conexão → fallback offline silencioso
        if (err.status === 0) {
          const res = gerarRespostaMockLocal(digits, finalidade as string);
          sessionStorage.setItem('cv_resultado', JSON.stringify(res));
          this.router.navigate(['/resultado']);
        } else {
          this.errorMsg = err.error?.message || 'Erro ao consultar score.';
        }
      },
    });
  }
}
