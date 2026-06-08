import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/consulta', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'consulta',
    loadComponent: () => import('./features/consulta/consulta.component').then(m => m.ConsultaComponent),
    canActivate: [authGuard]
  },
  {
    path: 'resultado',
    loadComponent: () => import('./features/resultado/resultado.component').then(m => m.ResultadoComponent),
    canActivate: [authGuard]
  },
  {
    path: 'historico',
    loadComponent: () => import('./features/historico/historico.component').then(m => m.HistoricoComponent),
    canActivate: [authGuard]
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: '/consulta' }
];
