# US Frontend — CV-F02-US-FE-01 — Tela de Login e Autenticação

> Documento elaborado com agente **Escritor Front** — Solution Center UpStream
> Feature Pai: CV-F02 | Data: 08/06/2026 | Versão: 1.0

---

## 1. IDENTIFICAÇÃO

| Campo | Valor |
|-------|-------|
| **ID** | CV-F02-US-FE-01 |
| **Épico** | CV-EPIC-01 — CreditVision |
| **Feature** | CV-F02 — Painel Analítico de Risco |
| **US Backend Relacionada** | CV-F01-US-BE-02 (POST /api/v1/auth/login) |
| **Complexidade** | Médio (M) — 5 Story Points / ~8h |
| **Status** | Especificado |

---

## 2. USER STORY

> **Como** usuário da plataforma CreditVision,
> **Quero** uma tela de login segura e intuitiva com e-mail e senha,
> **Para que** eu possa acessar o painel protegido com minhas credenciais corporativas.

---

## 3. DESCRIÇÃO

Componente `LoginComponent` standalone com formulário reativo, integração NgRx para gerenciar estado de autenticação, interceptor HTTP para injetar JWT em todas as requisições subsequentes e `AuthGuard` para proteger rotas. Armazenamento de tokens no `sessionStorage` (não `localStorage`) por segurança.

---

## 4. FLUXO DA TELA

```
[Rota /login]
  → Verifica se já autenticado → redireciona para /consulta
  ↓ (não autenticado)
  → Exibe LoginComponent
    → Insere email + senha
    → Clica [Entrar]
      ↓ loading
    → POST /api/v1/auth/login
      ↓ success
    → Salva tokens em sessionStorage
    → Despacha AuthActions.loginOK
    → Router navega para /consulta (ou returnUrl)
      ↓ error
    → Exibe erro contextual (401, 403, 429)
```

---

## 5. ESPECIFICAÇÃO TÉCNICA

### 5.1 TypeScript — Interfaces

```typescript
interface AuthState {
  usuario: UsuarioLogado | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
}

interface UsuarioLogado {
  id: string;
  nome: string;
  email: string;
  perfil: 'ADMIN' | 'ANALISTA' | 'CONSULTA';
  permissoes: string[];
}
```

### 5.2 LoginComponent

```typescript
@Component({
  selector: 'cv-login',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule,
            MatIconModule, MatProgressSpinnerModule, CommonModule],
  template: `...`,
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  form: FormGroup;
  isLoading$ = this.store.select(selectAuthLoading);
  error$     = this.store.select(selectAuthError);
  senhaVisible = false;

  ngOnInit() {
    // Redireciona se já logado
    this.store.select(selectIsLogado).pipe(take(1)).subscribe(logado => {
      if (logado) this.router.navigate([this.returnUrl]);
    });

    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  get returnUrl() {
    return this.route.snapshot.queryParams['returnUrl'] || '/consulta';
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.store.dispatch(AuthActions.login(this.form.value));
  }

  toggleSenhaVisible() { this.senhaVisible = !this.senhaVisible; }
}
```

### 5.3 NgRx — Auth Store

```typescript
// auth.actions.ts
export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Login':            props<{ email: string; senha: string }>(),
    'Login OK':         props<{ response: AuthResponse }>(),
    'Login Error':      props<{ message: string }>(),
    'Logout':           emptyProps(),
    'Refresh Token':    emptyProps(),
    'Refresh Token OK': props<{ accessToken: string }>(),
  }
});

// auth.effects.ts
login$ = createEffect(() =>
  this.actions$.pipe(
    ofType(AuthActions.login),
    switchMap(({ email, senha }) =>
      this.authService.login(email, senha).pipe(
        tap(res => {
          sessionStorage.setItem('cv_access_token', res.accessToken);
          sessionStorage.setItem('cv_refresh_token', res.refreshToken);
        }),
        map(res => AuthActions.loginOK({ response: res })),
        catchError(err => of(AuthActions.loginError({ message: this.mapError(err) })))
      )
    )
  )
);
```

### 5.4 HTTP Interceptor (JWT)

```typescript
// jwt.interceptor.ts
export function jwtInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  const token = sessionStorage.getItem('cv_access_token');
  if (token && !req.url.includes('/auth/login')) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('/auth/refresh')) {
        // tenta refresh automático
        inject(Store).dispatch(AuthActions.refreshToken());
      }
      return throwError(() => err);
    })
  );
}
```

### 5.5 AuthGuard

```typescript
// auth.guard.ts
export const authGuard: CanActivateFn = (route, state) => {
  const store = inject(Store);
  const router = inject(Router);

  return store.select(selectIsLogado).pipe(
    take(1),
    map(logado => logado ? true : router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url }
    }))
  );
};
```

### 5.6 Template HTML

```html
<div class="login-page">
  <div class="login-card mat-elevation-z8">
    <div class="login-brand">
      <img src="assets/logo-creditvision.svg" alt="CreditVision" height="48" />
      <h1 class="mat-headline-5">CreditVision</h1>
      <p class="mat-body-2">Plataforma de Análise de Crédito</p>
    </div>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>E-mail corporativo</mat-label>
        <input matInput formControlName="email" type="email" autocomplete="email" />
        <mat-error *ngIf="form.get('email')?.hasError('required')">E-mail obrigatório</mat-error>
        <mat-error *ngIf="form.get('email')?.hasError('email')">Formato de e-mail inválido</mat-error>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Senha</mat-label>
        <input matInput formControlName="senha"
               [type]="senhaVisible ? 'text' : 'password'"
               autocomplete="current-password" />
        <button matSuffix mat-icon-button type="button" (click)="toggleSenhaVisible()"
                [attr.aria-label]="senhaVisible ? 'Ocultar senha' : 'Mostrar senha'">
          <mat-icon>{{ senhaVisible ? 'visibility_off' : 'visibility' }}</mat-icon>
        </button>
        <mat-error *ngIf="form.get('senha')?.hasError('required')">Senha obrigatória</mat-error>
        <mat-error *ngIf="form.get('senha')?.hasError('minlength')">Mínimo 8 caracteres</mat-error>
      </mat-form-field>

      <cv-alert type="error" *ngIf="error$ | async as erro">{{ erro }}</cv-alert>

      <button mat-raised-button color="primary" type="submit"
              [disabled]="isLoading$ | async" class="login-btn">
        <mat-spinner diameter="20" *ngIf="isLoading$ | async; else textBtn"></mat-spinner>
        <ng-template #textBtn>Entrar</ng-template>
      </button>
    </form>

    <p class="login-footer mat-caption">CreditVision v1.0 — Uso interno corporativo</p>
  </div>
</div>
```

### 5.7 SCSS

```scss
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1565C0 0%, #0D47A1 100%);
}
.login-card {
  padding: 2.5rem;
  border-radius: 16px;
  background: #fff;
  width: 100%;
  max-width: 420px;
}
.login-brand {
  text-align: center;
  margin-bottom: 2rem;
  img { margin-bottom: 0.5rem; }
}
.full-width  { width: 100%; margin-bottom: 1rem; }
.login-btn   { width: 100%; padding: 0.75rem; font-size: 1rem; }
.login-footer { text-align: center; color: #9E9E9E; margin-top: 1.5rem; }
```

### 5.8 Acessibilidade (WCAG 2.1 AA)

- `autocomplete="email"` e `autocomplete="current-password"` habilitados
- Toggle de senha com `aria-label` dinâmico
- Erro do servidor exibido com `role="alert"` via `cv-alert`
- Focus management: após erro, foco retorna ao campo e-mail

### 5.9 Testes Unitários

```typescript
describe('LoginComponent', () => {
  it('deve exibir erro se submeter com campos vazios', () => {
    component.onSubmit();
    expect(component.form.get('email')?.touched).toBeTrue();
  });

  it('deve despachar AuthActions.login com credenciais corretas', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    component.form.setValue({ email: 'ana.vaz@creditvision.com.br', senha: 'Creditvision@2026' });
    component.onSubmit();
    expect(dispatchSpy).toHaveBeenCalledWith(AuthActions.login(jasmine.any(Object)));
  });

  it('deve alternar visibilidade da senha', () => {
    expect(component.senhaVisible).toBeFalse();
    component.toggleSenhaVisible();
    expect(component.senhaVisible).toBeTrue();
  });
});
```

---

## 6. CRITÉRIOS DE ACEITE

| # | Critério |
|---|---------|
| CA-01 | Login com credenciais válidas redireciona para /consulta |
| CA-02 | Credenciais inválidas exibem mensagem de erro sem indicar qual campo |
| CA-03 | Usuário inativo recebe mensagem "Usuário inativo" |
| CA-04 | 6+ tentativas → mensagem de bloqueio temporário (429) |
| CA-05 | Token armazenado em sessionStorage (não localStorage) |
| CA-06 | Rota protegida sem token redireciona para /login?returnUrl= |
| CA-07 | returnUrl funciona após login |
| CA-08 | Toggle de senha funciona e é acessível via teclado |

---
*Escritor Front — Solution Center Un2 | CreditVision MVP*
