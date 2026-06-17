'use strict';
const fs = require('fs');
const path = require('path');
const { page } = require('./theme');

const OUT = path.join(__dirname, '..', 'architecture');
const DIAG = path.join(OUT, 'diagrams');

[OUT, DIAG].forEach(d => fs.mkdirSync(d, { recursive: true }));

function write(name, content) {
  const p = path.join(DIAG, name);
  fs.writeFileSync(p, content, 'utf8');
  console.log('✓', p);
}

function diagramPage(file, title, body) {
  return page(title, `<div class="doc-title-card"><h1>${title}</h1><div class="doc-meta"><span>📐 Diagrama C4 / As-Is</span></div></div>${body}`, {
    activeFile: `diagrams/${file}`, depth: 1,
  });
}

write('C4-L1_Contexto.html', diagramPage('C4-L1_Contexto.html', 'C4 Level 1 — Contexto', `
<div class="cv-card diagram-wrap" style="text-align:center">
  <p style="color:var(--cv-text-muted);margin-bottom:32px">Quem usa o CreditVision e com o que o sistema se integra</p>
  <div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:24px">
    <div class="box box-person">👤 Analista de Crédito<br><small style="font-weight:400">Operador interno</small></div>
    <span class="arrow">→</span>
    <div class="box box-system" style="min-width:200px;padding:24px">🏦 CreditVision<br><small style="font-weight:400;color:#065F46">Consulta score, histórico, dashboard</small></div>
    <span class="arrow">→</span>
    <div class="box box-ext">🏛 Bureau de Crédito<br><small style="font-weight:400">MockBureauAdapter (demo)</small></div>
  </div>
  <div class="grid3" style="margin-top:32px;text-align:left">
    <div class="card"><h3>Persona principal</h3><p>Analista autenticado via JWT consulta CPF/CNPJ, visualiza score, fatores de risco e explicação IA.</p></div>
    <div class="card"><h3>Integração externa</h3><p><code>BureauPort</code> abstrai bureau real; implementação atual é mock determinístico por documento.</p></div>
    <div class="card"><h3>Escopo fora</h3><p>Monitoramento tem API REST completa mas sem tela Angular dedicada no frontend atual.</p></div>
  </div>
</div>`));

write('C4-L2_Containers.html', diagramPage('C4-L2_Containers.html', 'C4 Level 2 — Containers', `
<div class="cv-card diagram-wrap">
  <p style="color:var(--cv-text-muted);margin-bottom:24px">Aplicações executáveis, data stores e comunicação entre containers</p>
  <div style="display:flex;flex-wrap:wrap;gap:20px;justify-content:center;margin-bottom:32px">
    <div class="box box-container" style="min-width:160px">🌐 SPA Angular 17<br>:4200<br><small>Standalone + Material</small></div>
    <span class="arrow" style="align-self:center">HTTPS/REST<br>JWT Bearer</span>
    <div class="box box-container" style="min-width:160px">☕ Spring Boot 3.2<br>:8080<br><small>Hexagonal + JWT</small></div>
    <span class="arrow" style="align-self:center">JDBC</span>
    <div class="box box-db" style="min-width:140px">🐘 PostgreSQL 16<br>creditvision_db<br><small>Flyway V1/V2</small></div>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:20px;justify-content:center;margin-bottom:24px">
    <div class="box box-container">📦 mock-server Node<br><small>Demo alternativa</small></div>
    <div class="box box-container" style="border-color:var(--cv-header-bg);color:#7F1D1D">💾 Cache in-memory<br><small>RedisCacheAdapter</small></div>
    <div class="box box-ext">🏛 Mock Bureau<br><small>MockBureauAdapter</small></div>
  </div>
  <table><tr><th>Container</th><th>Tecnologia</th><th>Responsabilidade</th></tr>
  <tr><td>creditvision-frontend</td><td>Angular 17.3</td><td>UI: login, consulta, resultado, histórico, dashboard</td></tr>
  <tr><td>creditvision-backend</td><td>Java 21 / Spring Boot</td><td>API REST, auth JWT, score, monitoramento</td></tr>
  <tr><td>PostgreSQL</td><td>16 + Flyway</td><td>Persistência: usuários, consultas, monitoramentos</td></tr>
  <tr><td>mock-server</td><td>Node/Express</td><td>Backend alternativo para demo sem Java</td></tr></table>
</div>`));

write('C4-L3_Componentes.html', diagramPage('C4-L3_Componentes.html', 'C4 Level 3 — Componentes', `
<div class="cv-card diagram-wrap">
  <p style="color:var(--cv-text-muted);margin-bottom:24px">Componentes internos do container Spring Boot (arquitetura hexagonal)</p>
  <div class="grid2">
    <div class="card"><h3>🔌 Adapters IN (Web)</h3><ul style="padding-left:18px;margin-top:8px"><li><code>AuthController</code></li><li><code>ScoreController</code></li><li><code>HistoricoController</code></li><li><code>MonitoramentoController</code></li><li><code>AdminSetupController</code></li></ul></div>
    <div class="card"><h3>⚙️ Application Services</h3><ul style="padding-left:18px;margin-top:8px"><li><code>ConsultarScoreService</code></li><li><code>JwtService</code></li><li><code>GlobalExceptionHandler</code></li></ul></div>
    <div class="card"><h3>🎯 Domain Ports</h3><ul style="padding-left:18px;margin-top:8px"><li><code>ConsultarScoreUseCase</code></li><li><code>BureauPort</code></li><li><code>CachePort</code></li><li><code>ScoreRepositoryPort</code></li></ul></div>
    <div class="card"><h3>🔧 Adapters OUT</h3><ul style="padding-left:18px;margin-top:8px"><li><code>MockBureauAdapter</code></li><li><code>RedisCacheAdapter</code></li><li><code>ScoreJpaAdapter</code></li></ul></div>
  </div>
  <div class="card" style="margin-top:16px"><h3>Frontend Angular</h3>
  <p><span class="badge badge-info">login</span> <span class="badge badge-info">consulta</span> <span class="badge badge-info">resultado</span> <span class="badge badge-info">historico</span> <span class="badge badge-info">dashboard</span> <span class="badge badge-arch">authGuard</span></p></div>
</div>`));

write('ER_Entidades.html', diagramPage('ER_Entidades.html', 'Diagrama ER — Entidades', `
<div class="cv-card diagram-wrap">
  <div style="display:flex;flex-wrap:wrap;gap:20px;justify-content:center;margin-bottom:28px">
    <div class="box box-db" style="text-align:left;min-width:200px"><strong>tb_perfil</strong><br><small>id PK, nome</small></div>
    <div class="box box-db" style="text-align:left;min-width:240px"><strong>tb_usuario</strong><br><small>id UUID PK, email, senha_hash</small></div>
    <div class="box box-db" style="text-align:left;min-width:280px"><strong>tb_consulta_score</strong><br><small>protocolo, documento_hash, score</small></div>
    <div class="box box-db" style="text-align:left;min-width:280px"><strong>tb_monitoramento</strong><br><small>threshold, email_alerta, status</small></div>
  </div>
  <p style="color:var(--cv-text-muted);text-align:center;margin-bottom:20px">tb_usuario 1──N tb_consulta_score · tb_usuario 1──N tb_monitoramento</p>
  <table><tr><th>Tabela</th><th>Campos-chave</th><th>Índices</th></tr>
  <tr><td>tb_usuario</td><td>email UNIQUE, perfil</td><td>PK id</td></tr>
  <tr><td>tb_consulta_score</td><td>protocolo UNIQUE, documento_hash</td><td>idx_consulta_usuario</td></tr>
  <tr><td>tb_monitoramento</td><td>threshold 300-900</td><td>idx_monit_usuario</td></tr>
  <tr><td>tb_perfil</td><td>Catálogo de perfis</td><td>Seed V2</td></tr></table>
</div>`));

write('DataFlow_ConsultaScore.html', diagramPage('DataFlow_ConsultaScore.html', 'Fluxo — Consulta Score', `
<div class="cv-card diagram-wrap">
  <div style="display:flex;flex-direction:column;gap:12px;max-width:700px;margin:0 auto">
    <div class="card" style="border-left:4px solid var(--cv-header-bg)"><strong>1.</strong> Angular → POST <code>/credito/score</code> + JWT</div>
    <div class="card" style="border-left:4px solid var(--cv-accent-green)"><strong>2.</strong> <code>ScoreController</code> → <code>ConsultarScoreService</code></div>
    <div class="card" style="border-left:4px solid #1D4ED8"><strong>3.</strong> SHA-256 → <code>CachePort.getScore(hash)</code></div>
    <div class="card" style="border-left:4px solid var(--cv-header-bg)"><strong>4a.</strong> Cache HIT → fromCache=true</div>
    <div class="card" style="border-left:4px solid var(--cv-header-bg)"><strong>4b.</strong> Cache MISS → <code>BureauPort</code> → putScore TTL 3600s</div>
    <div class="card" style="border-left:4px solid var(--cv-accent-green)"><strong>5.</strong> <code>ScoreFaixa</code> + explicação IA por finalidade</div>
    <div class="card" style="border-left:4px solid #1D4ED8"><strong>6.</strong> Persistência → tb_consulta_score</div>
    <div class="card" style="border-left:4px solid var(--cv-accent-green)"><strong>7.</strong> Response → <code>resultado.component</code></div>
  </div>
</div>`));

write('Infraestrutura.html', diagramPage('Infraestrutura.html', 'Infraestrutura', `
<div class="cv-card diagram-wrap"><div class="grid2">
  <div class="card"><h3>🖥 Desenvolvimento Local</h3><ul style="padding-left:18px;margin-top:8px"><li>Frontend :4200 · Backend :8080</li><li>PostgreSQL :5432/5433</li><li>Flyway auto-migrate</li></ul></div>
  <div class="card"><h3>🐳 Docker Compose</h3><ul style="padding-left:18px;margin-top:8px"><li>postgres, redis, mailhog</li><li>Redis no compose não wired ao adapter</li></ul></div>
  <div class="card"><h3>🔐 Segurança</h3><ul style="padding-left:18px;margin-top:8px"><li>JWT HS256 · 8h</li><li>Documentos em SHA-256</li></ul></div>
  <div class="card"><h3>🧪 Qualidade</h3><ul style="padding-left:18px;margin-top:8px"><li>19 E2E Playwright</li><li>18 pass / 1 falha (C-IA)</li></ul></div>
</div></div>`));

write('Rede.html', diagramPage('Rede.html', 'Diagrama de Rede', `
<div class="cv-card diagram-wrap" style="text-align:center">
  <div style="border:2px dashed var(--cv-border);border-radius:8px;padding:32px;margin-bottom:24px;background:#fff">
    <p style="color:var(--cv-header-bg);font-weight:600;margin-bottom:20px">Rede Local / Browser</p>
    <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:16px;align-items:center">
      <div class="box box-person">Browser :4200</div><span class="arrow">→</span><div class="box box-container">Angular Dev Server</div>
    </div>
    <div style="margin:20px 0"><span class="arrow">↓</span> API REST</div>
    <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:16px;align-items:center">
      <div class="box box-container">Spring Boot :8080</div><span class="arrow">→</span><div class="box box-db">PostgreSQL</div>
    </div>
  </div>
  <table><tr><th>Porta</th><th>Serviço</th><th>Protocolo</th></tr>
  <tr><td>4200</td><td>Angular SPA</td><td>HTTP</td></tr>
  <tr><td>8080</td><td>Spring Boot API</td><td>REST + JWT</td></tr>
  <tr><td>5432/5433</td><td>PostgreSQL</td><td>TCP/JDBC</td></tr></table>
</div>`));

console.log('Diagramas gerados.');
