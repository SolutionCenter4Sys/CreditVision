import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth/auth.service';
import { AlertComponent } from '../../shared/components/alert/alert.component';

@Component({
  selector: 'cv-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule,
            MatButtonModule, MatIconModule, MatProgressSpinnerModule, AlertComponent],
  template: `
    <div class="login-shell">

      <!-- Painel esquerdo: branding -->
      <div class="login-brand-panel">
        <div class="brand-content">
          <div class="brand-logo">CV</div>
          <h1 class="brand-title">CreditVision</h1>
          <p class="brand-subtitle">Plataforma de Análise de Crédito</p>
          <div class="brand-badge badge badge-prototipo" style="margin-top:12px">PROTÓTIPO</div>
          <div class="brand-features">
            <div class="feature-item">
              <mat-icon>verified</mat-icon>
              <span>Score em tempo real via bureau de crédito</span>
            </div>
            <div class="feature-item">
              <mat-icon>lock</mat-icon>
              <span>Dados mascarados — conformidade LGPD</span>
            </div>
            <div class="feature-item">
              <mat-icon>monitor_heart</mat-icon>
              <span>Monitoramento com alertas automáticos</span>
            </div>
          </div>
        </div>
        <p class="brand-footer">Solution Center Un2 — BMAD Pipeline Demo</p>
      </div>

      <!-- Painel direito: formulário -->
      <div class="login-form-panel">
        <div class="login-form-card">
          <h2>Acesso ao Sistema</h2>
          <p class="form-subtitle">Use suas credenciais corporativas</p>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>E-mail</mat-label>
              <mat-icon matPrefix style="margin-right:8px;color:#9CA3AF">mail_outline</mat-icon>
              <input matInput formControlName="email" type="email" autocomplete="email" />
              <mat-error *ngIf="form.get('email')?.hasError('required')">Obrigatório</mat-error>
              <mat-error *ngIf="form.get('email')?.hasError('email')">E-mail inválido</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Senha</mat-label>
              <mat-icon matPrefix style="margin-right:8px;color:#9CA3AF">lock_outline</mat-icon>
              <input matInput formControlName="senha"
                     [type]="senhaVisible ? 'text' : 'password'"
                     autocomplete="current-password" />
              <button matSuffix mat-icon-button type="button"
                      (click)="senhaVisible = !senhaVisible"
                      [attr.aria-label]="senhaVisible ? 'Ocultar' : 'Mostrar'">
                <mat-icon>{{ senhaVisible ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="form.get('senha')?.hasError('required')">Obrigatório</mat-error>
            </mat-form-field>

            <cv-alert [message]="errorMsg"></cv-alert>

            <button mat-raised-button class="btn-primary login-btn"
                    type="submit" [disabled]="loading">
              <mat-spinner diameter="18" *ngIf="loading; else btnTxt"></mat-spinner>
              <ng-template #btnTxt>
                <mat-icon>login</mat-icon> Entrar
              </ng-template>
            </button>
          </form>

          <!-- Atalhos de demo -->
          <div class="demo-section">
            <p class="demo-title">Acesso rápido — Demo</p>
            <div class="demo-users">
              <button class="demo-user-btn" *ngFor="let u of demoUsers"
                      (click)="loginRapido(u.email)" type="button">
                <div class="demo-avatar">{{ u.initial }}</div>
                <div>
                  <div class="demo-name">{{ u.nome }}</div>
                  <div class="demo-role">{{ u.perfil }}</div>
                </div>
              </button>
            </div>
            <p class="demo-hint">Senha: <code>Creditvision&#64;2026</code></p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    /* Painel esquerdo */
    .login-brand-panel {
      background: var(--cv-header-bg);
      color: #fff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 3rem 3rem 2rem;
    }
    .brand-content  { display: flex; flex-direction: column; }
    .brand-logo     { width: 64px; height: 64px; background: rgba(255,255,255,.15);
                      border-radius: 16px; display: flex; align-items: center; justify-content: center;
                      font-size: 1.5rem; font-weight: 800; margin-bottom: 1.25rem; }
    .brand-title    { font-size: 2rem; font-weight: 800; margin: 0 0 .25rem; }
    .brand-subtitle { color: rgba(255,255,255,.7); margin: 0 0 1rem; font-size: 1rem; }

    .brand-features { margin-top: 2.5rem; display: flex; flex-direction: column; gap: 14px; }
    .feature-item   { display: flex; align-items: center; gap: 10px; font-size: 0.875rem;
                      color: rgba(255,255,255,.8); }
    .feature-item mat-icon { font-size: 18px; color: rgba(255,255,255,.6); }

    .brand-footer { color: rgba(255,255,255,.4); font-size: 0.75rem; }

    /* Painel direito */
    .login-form-panel {
      background: #F4F5F7;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }
    .login-form-card {
      background: #fff;
      border-radius: 12px;
      padding: 2.5rem;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 1px 8px rgba(0,0,0,.08);
    }
    h2            { margin: 0 0 .25rem; font-size: 1.4rem; font-weight: 700; }
    .form-subtitle{ color: var(--cv-text-muted); margin: 0 0 1.5rem; font-size: 0.875rem; }
    .full-width   { width: 100%; margin-bottom: .75rem; }
    .login-btn    { width: 100%; padding: .75rem; font-size: 0.95rem; margin-top: .25rem;
                    display: flex; align-items: center; justify-content: center; gap: 6px; }

    /* Demo section */
    .demo-section { margin-top: 1.75rem; padding-top: 1.5rem; border-top: 1px solid var(--cv-border); }
    .demo-title   { font-size: 0.75rem; font-weight: 700; text-transform: uppercase;
                    letter-spacing: .8px; color: var(--cv-text-muted); margin: 0 0 .75rem; }
    .demo-users   { display: flex; flex-direction: column; gap: 6px; margin-bottom: .75rem; }
    .demo-user-btn{
      display: flex; align-items: center; gap: 10px;
      background: #F9FAFB; border: 1px solid var(--cv-border); border-radius: 8px;
      padding: 8px 12px; cursor: pointer; text-align: left; width: 100%;
      transition: all .15s;
      &:hover { background: #FEF2F2; border-color: #FCA5A5; }
    }
    .demo-avatar  { width: 32px; height: 32px; background: var(--cv-header-bg); color: #fff;
                    border-radius: 50%; display: flex; align-items: center; justify-content: center;
                    font-weight: 700; font-size: 0.8rem; flex-shrink: 0; }
    .demo-name    { font-size: 0.825rem; font-weight: 600; }
    .demo-role    { font-size: 0.72rem; color: var(--cv-text-muted); }
    .demo-hint    { font-size: 0.78rem; color: var(--cv-text-muted); margin: 0; }
    .demo-hint code { background: #F3F4F6; padding: 1px 6px; border-radius: 4px; font-size: 0.8rem; }

    @media (max-width: 768px) {
      .login-shell { grid-template-columns: 1fr; }
      .login-brand-panel { display: none; }
    }
  `]
})
export class LoginComponent implements OnInit {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);
  private route  = inject(ActivatedRoute);

  // Pré-preenchido para facilitar a demo
  form = this.fb.group({
    email: ['ana.vaz@creditvision.com.br', [Validators.required, Validators.email]],
    senha: ['Creditvision@2026', Validators.required],
  });

  senhaVisible = false;
  loading      = false;
  errorMsg     = '';

  ngOnInit() {
    if (this.route.snapshot.queryParams['sessionExpired']) {
      this.errorMsg = 'Sessão expirada. Faça login novamente.';
    }
  }

  demoUsers = [
    { email: 'ana.vaz@creditvision.com.br',      nome: 'Ana Vaz',       perfil: 'ANALISTA', initial: 'A' },
    { email: 'carlos.mendes@creditvision.com.br', nome: 'Carlos Mendes', perfil: 'ADMIN',    initial: 'C' },
    { email: 'pedro.lima@creditvision.com.br',    nome: 'Pedro Lima',    perfil: 'CONSULTA', initial: 'P' },
  ];

  loginRapido(email: string) {
    this.form.patchValue({ email, senha: 'Creditvision@2026' });
    this.fazerLogin(email, 'Creditvision@2026');
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.value;
    this.fazerLogin(v.email!, v.senha!);
  }

  private fazerLogin(email: string, senha: string) {
    this.loading  = true;
    this.errorMsg = '';

    // Valida credenciais localmente primeiro (evita request desnecessário com dados errados)
    const resultado = this.autenticarLocal(email, senha);
    if (!resultado.ok) {
      this.loading  = false;
      this.errorMsg = resultado.erro!;
      return;
    }

    const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/consulta';

    // Tenta autenticar no backend real primeiro
    this.auth.login({ email, senha }).subscribe({
      next: () => {
        // Backend online → token JWT real gravado pelo AuthService
        this.loading = false;
        this.router.navigate([returnUrl]);
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 0) {
          // Backend offline → fallback com token de demo
          const payload = btoa(JSON.stringify({ sub: email, iat: Date.now(), demo: true }));
          sessionStorage.setItem('cv_token',   `cv.${payload}.demo`);
          sessionStorage.setItem('cv_usuario', JSON.stringify({
            email, nome: resultado.usuario!.nome, perfil: resultado.usuario!.perfil
          }));
          this.router.navigate([returnUrl]);
        } else if (err.status === 401 || err.status === 403) {
          this.errorMsg = 'E-mail ou senha incorretos.';
        } else {
          // Outro erro de backend — usa fallback offline para não travar a demo
          const payload = btoa(JSON.stringify({ sub: email, iat: Date.now(), demo: true }));
          sessionStorage.setItem('cv_token',   `cv.${payload}.demo`);
          sessionStorage.setItem('cv_usuario', JSON.stringify({
            email, nome: resultado.usuario!.nome, perfil: resultado.usuario!.perfil
          }));
          this.router.navigate([returnUrl]);
        }
      }
    });
  }

  private autenticarLocal(email: string, senha: string): { ok: boolean; usuario?: { nome: string; perfil: string }; erro?: string } {
    const USUARIOS: Record<string, { nome: string; perfil: string; ativo: boolean }> = {
      'ana.vaz@creditvision.com.br':           { nome: 'Ana Vaz',        perfil: 'ANALISTA', ativo: true  },
      'carlos.mendes@creditvision.com.br':     { nome: 'Carlos Mendes',  perfil: 'ADMIN',    ativo: true  },
      'pedro.lima@creditvision.com.br':        { nome: 'Pedro Lima',     perfil: 'CONSULTA', ativo: true  },
      'marcos.bernardes@creditvision.com.br':  { nome: 'Marcos Bernardes', perfil: 'ANALISTA', ativo: false },
    };
    const u = USUARIOS[email];
    if (!u)                          return { ok: false, erro: 'E-mail ou senha incorretos.' };
    if (senha !== 'Creditvision@2026') return { ok: false, erro: 'E-mail ou senha incorretos.' };
    if (!u.ativo)                    return { ok: false, erro: 'Usuário inativo. Contate o administrador.' };
    return { ok: true, usuario: { nome: u.nome, perfil: u.perfil } };
  }
}
