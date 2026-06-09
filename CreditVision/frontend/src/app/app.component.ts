import { Component, OnInit, inject } from '@angular/core';
// AppComponent — OnInit para evitar getters com new array (causa loop infinito)
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter } from 'rxjs/operators';
import { AuthService } from './core/auth/auth.service';

// Grupos de navegação — definidos uma vez, referência estável (evita loop de change detection)
const NAV_GROUPS = [
  {
    group: 'PRINCIPAL',
    items: [
      { icon: 'dashboard', label: 'Dashboard',          route: '/dashboard' },
      { icon: 'search',    label: 'Consulta de Score',  route: '/consulta'  },
      { icon: 'history',   label: 'Histórico',           route: '/historico' },
    ]
  },
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule,
            MatIconModule, MatButtonModule, MatMenuModule, MatTooltipModule],
  template: `
    <div class="app-shell" [class.no-sidebar]="!isLogado">

      <!-- ── Sidebar ─────────────────────────────── -->
      <aside class="sidebar" *ngIf="isLogado">
        <div class="sidebar-brand">
          <span class="brand-badge">CV</span>
          <div class="brand-text">
            <span class="brand-name">CreditVision</span>
            <span class="brand-proto badge badge-prototipo">PROTÓTIPO</span>
          </div>
        </div>

        <nav class="sidebar-nav">
          <ng-container *ngFor="let item of navGroups">
            <p class="nav-group-label">{{ item.group }}</p>
            <a *ngFor="let n of item.items"
               class="nav-item"
               [routerLink]="n.route"
               routerLinkActive="active">
              <mat-icon class="nav-icon">{{ n.icon }}</mat-icon>
              <span>{{ n.label }}</span>
            </a>
          </ng-container>
        </nav>

        <div class="sidebar-footer">
          <div class="user-row" [matMenuTriggerFor]="userMenu">
            <div class="user-avatar">{{ userInitial }}</div>
            <div class="user-info">
              <span class="user-name">{{ usuario?.nome }}</span>
              <span class="user-role">{{ usuario?.perfil }}</span>
            </div>
            <mat-icon class="user-caret">expand_more</mat-icon>
          </div>
          <mat-menu #userMenu="matMenu">
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon> Sair
            </button>
          </mat-menu>
        </div>
      </aside>

      <!-- ── Conteúdo principal ──────────────────── -->
      <div class="main-area">
        <!-- Header superior -->
        <header class="top-header" *ngIf="isLogado">
          <div class="page-title">{{ currentPageTitle }}</div>
          <div class="header-actions">
            <span class="header-tag badge badge-info">Bureau de Crédito — Demo</span>
          </div>
        </header>

        <main class="main-content">
          <router-outlet></router-outlet>
        </main>
      </div>

    </div>
  `,
  styles: [`
    /* ── Shell ─────────────────────────────── */
    .app-shell {
      display: grid;
      grid-template-columns: var(--cv-sidebar-width) 1fr;
      min-height: 100vh;
    }
    .app-shell.no-sidebar {
      grid-template-columns: 1fr;
    }

    /* ── Sidebar ────────────────────────────── */
    .sidebar {
      background: var(--cv-sidebar-bg);
      color: #fff;
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
    }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 18px 16px 14px;
      border-bottom: 1px solid rgba(255,255,255,.08);
    }
    .brand-badge {
      width: 36px; height: 36px;
      background: var(--cv-header-bg);
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 0.85rem; color: #fff;
      flex-shrink: 0;
    }
    .brand-text    { display: flex; flex-direction: column; gap: 2px; }
    .brand-name    { font-weight: 700; font-size: 0.95rem; letter-spacing: .3px; }
    .brand-proto   { font-size: 0.65rem !important; padding: 1px 6px !important; width: fit-content; }

    /* Nav */
    .sidebar-nav { flex: 1; padding: 12px 0; }

    .nav-group-label {
      font-size: 0.65rem;
      font-weight: 700;
      letter-spacing: 1px;
      color: rgba(255,255,255,.35);
      text-transform: uppercase;
      margin: 14px 16px 4px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 16px;
      border-radius: 6px;
      margin: 1px 8px;
      cursor: pointer;
      font-size: 0.875rem;
      color: rgba(255,255,255,.65);
      transition: all .15s;

      &:hover  { background: var(--cv-sidebar-hover); color: #fff; }
      &.active { background: var(--cv-header-bg); color: #fff; font-weight: 600; }
    }
    .nav-icon { font-size: 18px; width: 18px; height: 18px; }

    /* Footer */
    .sidebar-footer {
      border-top: 1px solid rgba(255,255,255,.08);
      padding: 12px;
    }
    .user-row {
      display: flex; align-items: center; gap: 10px;
      padding: 8px; border-radius: 8px;
      cursor: pointer;
      &:hover { background: var(--cv-sidebar-hover); }
    }
    .user-avatar {
      width: 32px; height: 32px;
      border-radius: 50%;
      background: var(--cv-header-bg);
      color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 0.85rem; flex-shrink: 0;
    }
    .user-info   { flex: 1; display: flex; flex-direction: column; }
    .user-name   { font-size: 0.8rem; font-weight: 600; color: #fff; }
    .user-role   { font-size: 0.7rem; color: rgba(255,255,255,.5); }
    .user-caret  { font-size: 16px; color: rgba(255,255,255,.4); }

    /* ── Header superior ────────────────────── */
    .top-header {
      background: var(--cv-header-bg);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      height: 52px;
      position: sticky; top: 0; z-index: 50;
    }
    .page-title  { font-weight: 600; font-size: 0.95rem; letter-spacing: .3px; }
    .header-actions { display: flex; gap: 8px; align-items: center; }

    /* ── Main ───────────────────────────────── */
    .main-area    { display: flex; flex-direction: column; min-height: 100vh; }
    .main-content { flex: 1; padding: 1.5rem; background: var(--cv-content-bg); }

    /* ── Responsive ─────────────────────────── */
    @media (max-width: 768px) {
      .app-shell { grid-template-columns: 1fr; }
      .sidebar   { display: none; }
    }
  `]
})
export class AppComponent implements OnInit {
  auth   = inject(AuthService);
  router = inject(Router);

  // Referências estáveis — NÃO usar getters que retornam novos objetos/arrays
  // pois isso causa loop infinito de change detection no Angular
  navGroups        = NAV_GROUPS;
  currentPageTitle = 'CreditVision';
  isLogado         = false;
  usuario          = this.auth.getUsuario();
  userInitial      = 'U';

  private PAGE_TITLES: Record<string, string> = {
    '/consulta':  'Consulta de Score',
    '/resultado': 'Resultado da Consulta',
    '/historico': 'Histórico de Consultas',
    '/login':     'Acesso ao Sistema',
  };

  ngOnInit() {
    this.sync();
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.currentPageTitle = this.PAGE_TITLES[e.urlAfterRedirects] || 'CreditVision';
        this.sync();
      });
  }

  private sync() {
    this.isLogado    = this.auth.isLogado();
    this.usuario     = this.auth.getUsuario();
    this.userInitial = this.usuario?.nome?.[0]?.toUpperCase() || 'U';
  }

  logout() {
    this.auth.logout();
    this.sync();
    this.router.navigate(['/login']);
  }
}
