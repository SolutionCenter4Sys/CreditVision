'use strict';
const fs = require('fs');
const path = require('path');
const { docPage } = require('./theme');

const OUT = path.join(__dirname, '..', 'architecture');

function write(name, html) {
  const p = path.join(OUT, name);
  fs.writeFileSync(p, html, 'utf8');
  console.log('✓', p);
}

write('Tech_Stack_Decisions.html', docPage('Tech Stack & ADRs', [
  { id: 'stack', label: 'Stack Tecnológica', html: `
<div class="grid2">
  <div class="card"><h3>Backend</h3><p><span class="badge badge-arch">Java 21</span> <span class="badge badge-arch">Spring Boot 3.2</span> <span class="badge badge-info">Hexagonal</span> <span class="badge badge-info">JWT</span> <span class="badge badge-moderado">Flyway</span></p></div>
  <div class="card"><h3>Frontend</h3><p><span class="badge badge-arch">Angular 17</span> <span class="badge badge-info">Standalone</span> <span class="badge badge-info">Material</span> <span class="badge badge-moderado">Playwright</span></p></div>
  <div class="card"><h3>Dados</h3><p><span class="badge badge-arch">PostgreSQL 16</span> <span class="badge badge-info">Flyway V1/V2</span> <span class="badge badge-moderado">SHA-256</span></p></div>
  <div class="card"><h3>Infra</h3><p><span class="badge badge-arch">Docker Compose</span> <span class="badge badge-info">mock-server</span> <span class="badge badge-moderado">Mock Bureau</span></p></div>
</div>` },
  { id: 'adr1', label: 'ADR-001 — Hexagonal Architecture', html: `
<div class="card"><h3>Contexto</h3><p>Backend em domain/application/infrastructure com ports para bureau, cache e repositório.</p></div>
<div class="grid2"><div class="card" style="border-left:4px solid var(--cv-accent-green)"><h3>Prós</h3><ul style="padding-left:18px;margin-top:8px"><li>Troca de bureau sem alterar use cases</li><li>Testabilidade via mocks</li><li>Domínio isolado de Spring/JPA</li></ul></div>
<div class="card" style="border-left:4px solid var(--cv-header-bg)"><h3>Contras</h3><ul style="padding-left:18px;margin-top:8px"><li>Mais camadas para CRUD simples</li><li>Curva de aprendizado</li></ul></div></div>` },
  { id: 'adr2', label: 'ADR-002 — JWT Stateless Auth', html: `
<div class="card"><p>JWT HS256, <code>JwtAuthFilter</code>, interceptor Angular com Bearer token.</p></div>
<div class="grid2"><div class="card" style="border-left:4px solid var(--cv-accent-green)"><h3>Prós</h3><ul style="padding-left:18px"><li>Escalável horizontalmente</li><li>Integração SPA simples</li></ul></div>
<div class="card" style="border-left:4px solid var(--cv-header-bg)"><h3>Contras</h3><ul style="padding-left:18px"><li>Revogação exige blacklist</li><li>Secret obrigatório em prod</li></ul></div></div>` },
  { id: 'adr3', label: 'ADR-003 — Mock Bureau + Cache In-Memory', html: `
<div class="card"><p><code>MockBureauAdapter</code> determinístico. <code>RedisCacheAdapter</code> usa ConcurrentHashMap — Redis no compose não wired.</p></div>
<div class="grid2"><div class="card" style="border-left:4px solid var(--cv-accent-green)"><h3>Prós</h3><ul style="padding-left:18px"><li>Demo offline</li><li>Cache TTL 3600s</li></ul></div>
<div class="card" style="border-left:4px solid var(--cv-header-bg)"><h3>Contras</h3><ul style="padding-left:18px"><li>Nome enganoso</li><li>Cache não distribuído</li></ul></div></div>` },
  { id: 'debitos', label: 'Débitos Técnicos', html: `
<table><tr><th>ID</th><th>Débito</th><th>Severidade</th><th>Recomendação</th></tr>
<tr><td>DT-01</td><td>Redis no compose mas adapter in-memory</td><td><span class="badge badge-moderado">Média</span></td><td>Conectar Redis ou renomear</td></tr>
<tr><td>DT-02</td><td>Monitoramento sem UI Angular</td><td><span class="badge badge-moderado">Média</span></td><td>Criar feature module</td></tr>
<tr><td>DT-03</td><td>mock-server schema divergente</td><td><span class="badge badge-info">Baixa</span></td><td>Deprecar ou alinhar</td></tr>
<tr><td>DT-04</td><td>JWT secret default</td><td><span class="badge badge-alerta">Alta</span></td><td>JWT_SECRET via env</td></tr>
<tr><td>DT-05</td><td>Explicação IA é template</td><td><span class="badge badge-info">Baixa</span></td><td>Documentar ou LLM real</td></tr>
</table>` }
], { activeFile: 'Tech_Stack_Decisions.html', depth: 0 }));

write('Architecture_CreditVision_As_Is.html', docPage('Architecture CreditVision — As-Is', [
  { id: 'visao', label: 'Visão Geral', html: `
<p>CreditVision consulta score de crédito para analistas internos: JWT, CPF/CNPJ mascarado, fatores de risco, histórico e dashboard.</p>
<div class="grid3" style="margin-top:16px"><div class="card"><h3>5 telas</h3><p>login, consulta, resultado, histórico, dashboard</p></div>
<div class="card"><h3>11 endpoints</h3><p>Auth, Score, Histórico, Monitoramento, Setup</p></div>
<div class="card"><h3>4 entidades</h3><p>perfil, usuario, consulta_score, monitoramento</p></div></div>` },
  { id: 'backend', label: 'Backend — Camadas', html: `
<table><tr><th>Camada</th><th>Pacote</th><th>Artefatos</th></tr>
<tr><td>Domain</td><td>domain</td><td>ScoreConsulta, Ports IN/OUT</td></tr>
<tr><td>Application</td><td>application</td><td>ConsultarScoreService</td></tr>
<tr><td>Infrastructure IN</td><td>adapter.in.web</td><td>5 Controllers REST</td></tr>
<tr><td>Infrastructure OUT</td><td>adapter.out.*</td><td>JPA, Mock Bureau, Cache</td></tr></table>` },
  { id: 'api', label: 'Contratos API', html: `
<table><tr><th>Método</th><th>Path</th><th>Auth</th><th>Descrição</th></tr>
<tr><td>POST</td><td>/api/v1/auth/login</td><td>Não</td><td>JWT + usuário</td></tr>
<tr><td>GET</td><td>/api/v1/auth/me</td><td>Sim</td><td>Perfil autenticado</td></tr>
<tr><td>POST</td><td>/credito/score</td><td>Sim</td><td>Consulta score</td></tr>
<tr><td>GET</td><td>/credito/historico</td><td>Sim</td><td>Histórico paginado</td></tr>
<tr><td>CRUD</td><td>/monitoramentos/*</td><td>Sim</td><td>Monitoramentos</td></tr></table>` },
  { id: 'frontend', label: 'Frontend Angular', html: `
<p>SPA standalone, <code>authGuard</code>, interceptor JWT.</p>
<table style="margin-top:12px"><tr><th>Rota</th><th>Component</th><th>Função</th></tr>
<tr><td>/login</td><td>LoginComponent</td><td>Autenticação</td></tr>
<tr><td>/consulta</td><td>ConsultaComponent</td><td>Formulário CPF/CNPJ</td></tr>
<tr><td>/resultado</td><td>ResultadoComponent</td><td>Gauge + fatores</td></tr>
<tr><td>/historico</td><td>HistoricoComponent</td><td>Lista consultas</td></tr>
<tr><td>/dashboard</td><td>DashboardComponent</td><td>KPIs</td></tr></table>` },
  { id: 'dados', label: 'Modelo de Dados', html: `<p>Flyway V1/V2, documentos em SHA-256 + máscara. Consultas e monitoramentos vinculados a <code>usuario_id</code>.</p>` },
  { id: 'integracoes', label: 'Integrações', html: `
<div class="card"><h3>BureauPort</h3><p>MockBureauAdapter — score por hash do documento.</p></div>
<div class="card"><h3>CachePort</h3><p>TTL 3600s, implementação in-memory.</p></div>` },
  { id: 'testes', label: 'Testes & Qualidade', html: `<p>19 E2E Playwright — 18 pass, 1 falha (C-IA corrigida em ScoreJpaAdapter).</p>` },
  { id: 'riscos', label: 'Riscos Arquiteturais', html: `
<ul style="padding-left:20px;color:var(--cv-text-muted)">
<li>Cache não distribuído</li><li>Monitoramento sem UI</li><li>Dois backends (Java + Node)</li><li>JWT secret default em prod</li></ul>` }
], { activeFile: 'Architecture_CreditVision_As_Is.html', depth: 0 }));

console.log('Documentos gerados.');
