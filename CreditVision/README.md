# CreditVision — Guia de Execução Local

> Plataforma de Análise de Crédito — Demo BMAD Pipeline
> Stack: Spring Boot 3.2 + Angular 17 + PostgreSQL 16 + Redis 7 + Docker

---

## Pré-requisitos

| Ferramenta | Versão mínima | Download |
|------------|--------------|---------|
| Docker Desktop | 4.x | https://www.docker.com/products/docker-desktop |
| Git | 2.x | (opcional, para clonar) |

> Não precisa de Java, Node ou Maven instalados — tudo roda dentro dos containers.

---

## Subindo o projeto em 3 passos

```bash
# 1. Navegue até a pasta do código
cd "C:\PROJETO SOLUTION\CREDITVISION\CreditVision"

# 2. Suba todos os serviços (primeira vez: ~5-10 min para compilar)
docker compose up --build

# 3. Aguarde a mensagem:
#    cv_backend  | Started CreditVisionApplication in X.X seconds
```

**Pronto!** Acesse:

| Serviço | URL | Credenciais |
|---------|-----|-------------|
| **Frontend** (Angular) | http://localhost | login abaixo |
| **Backend** (API REST) | http://localhost:8080 | JWT |
| **MailHog** (e-mails de alerta) | http://localhost:8025 | — |
| **PostgreSQL** | localhost:5432 | creditvision / creditvision123 |

---

## Credenciais de Demo

| Usuário | E-mail | Senha | Perfil |
|---------|--------|-------|--------|
| Carlos Mendes | carlos.mendes@creditvision.com.br | Creditvision@2026 | ADMIN |
| **Ana Vaz** *(padrão)* | ana.vaz@creditvision.com.br | Creditvision@2026 | ANALISTA |
| Pedro Lima | pedro.lima@creditvision.com.br | Creditvision@2026 | CONSULTA |

---

## CPFs para a Demo (roteirizados)

| CPF | Score | Faixa | Cenário |
|-----|-------|-------|---------|
| 529.982.247-25 | 742 | BOM | Aprovação padrão ✅ |
| 111.444.777-35 | 856 | EXCELENTE | Aprovação sem restrições 🟢 |
| 011.934.678-90 | 512 | REGULAR | Solicitar garantia 🟡 |
| 987.654.321-00 | 380 | MUITO RUIM | Crédito negado 🔴 |
| 33.200.574/0001-04 | 620 | REGULAR | CNPJ com risco moderado |
| 45.543.915/0001-87 | 780 | BOM | CNPJ saudável ✅ |

> Qualquer outro CPF/CNPJ válido recebe score determinístico (mesmo CPF = mesmo score sempre).

---

## Roteiro de Demo (5 minutos)

### 1. Login
- Acesse http://localhost
- Login: `ana.vaz@creditvision.com.br` / `Creditvision@2026`

### 2. Consulta Score — BOM
- Clique em **Consultar Score**
- CPF: `529.982.247-25` | Finalidade: Concessão de Crédito
- Veja o **gauge animado** e a recomendação

### 3. Consulta Score — MUITO RUIM
- Nova consulta com CPF `987.654.321-00`
- Gauge vai para vermelho — score 380

### 4. Consulta com Cache
- Repita o CPF `529.982.247-25`
- Observe o badge **📦 Cache** no resultado (resposta instantânea)

### 5. Histórico
- Acesse **Histórico** no menu
- Use filtros de tipo e faixa

### 6. E-mail de Alerta
- Acesse http://localhost:8025 (MailHog)
- O job roda a cada hora — ou reinicie o backend para forçar

---

## Estrutura do Projeto

```
CreditVision/
├── docker-compose.yml      # Orquestração de todos os serviços
├── .env.example            # Variáveis de ambiente
├── backend/                # Spring Boot (Java 21 — Arquitetura Hexagonal)
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/
│       └── main/
│           ├── java/br/com/creditvision/
│           │   ├── domain/         # Modelos + Portas (DDD puro)
│           │   ├── application/    # Use cases / Serviços
│           │   └── infrastructure/ # Adapters (JPA, Redis, Mock Bureau, REST)
│           └── resources/
│               ├── application.yml
│               └── db/migration/   # Flyway (V1__init.sql + V2__seed.sql)
└── frontend/               # Angular 17 (Standalone Components)
    ├── package.json
    ├── Dockerfile
    ├── nginx.conf
    └── src/app/
        ├── core/auth/       # AuthService, JwtInterceptor, AuthGuard
        ├── features/        # Login, Consulta, Resultado, Histórico
        └── shared/          # ScoreGauge, Alert, validators
```

---

## Comandos Úteis

```bash
# Parar todos os serviços
docker compose down

# Ver logs do backend
docker compose logs -f backend

# Ver logs do frontend
docker compose logs -f frontend

# Reiniciar apenas o backend
docker compose restart backend

# Limpar tudo (inclusive o banco)
docker compose down -v

# Reconstruir imagem após mudanças no código
docker compose up --build backend
```

---

## Variáveis de Ambiente Importantes

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `JWT_SECRET` | (ver .env.example) | Secret do JWT — troque em produção |
| `CREDITVISION_BUREAU_MOCK` | `true` | **Sempre true** — nunca bate na Serasa real |
| `DB_URL` | jdbc:postgresql://postgres:5432/creditvision | String de conexão |
| `REDIS_HOST` | redis | Host do Redis |

---

## Arquitetura de Componentes

```
[Browser]
    │ HTTP
    ▼
[Frontend: nginx:80]
    │ /api/* → proxy reverso
    ▼
[Backend: Spring Boot:8080]
    │          │           │
    ▼          ▼           ▼
[PostgreSQL] [Redis]  [MailHog]
    :5432     :6379     :1025
```

---

*CreditVision v1.0 — Demo BMAD Solution Center Un2*
*Documentação completa em: C:\PROJETO SOLUTION\CREDITVISION\Documentos\*
