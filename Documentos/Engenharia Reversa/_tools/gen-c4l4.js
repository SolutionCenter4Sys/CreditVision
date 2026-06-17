'use strict';
const fs = require('fs');
const path = require('path');
const { buildShell } = require('./theme');

const OUT = path.join(__dirname, '..', 'architecture', 'c4l4');

const modules = [
  { id: 'auth', title: 'Módulo Auth', items: [
    { cls: 'AuthController', type: 'REST Adapter', sig: 'POST /api/v1/auth/login · GET /api/v1/auth/me' },
    { cls: 'JwtService', type: 'Infrastructure', sig: 'generateToken(userId, email, perfil)' },
    { cls: 'JwtAuthFilter', type: 'Infrastructure', sig: 'doFilterInternal() — Bearer JWT' },
    { cls: 'AuthService (frontend)', type: 'Angular', sig: 'login, logout, isAuthenticated' },
    { cls: 'jwt.interceptor', type: 'Angular', sig: 'Authorization header' },
    { cls: 'authGuard', type: 'Angular', sig: 'canActivate() → /login' },
  ]},
  { id: 'score', title: 'Módulo Consulta Score', items: [
    { cls: 'ConsultarScoreUseCase', type: 'Port IN', sig: 'executar(Command) → ScoreConsulta' },
    { cls: 'ConsultarScoreService', type: 'Application', sig: 'cache → bureau → save → IA' },
    { cls: 'ScoreController', type: 'REST', sig: 'POST /credito/score' },
    { cls: 'BureauPort / MockBureauAdapter', type: 'Port OUT', sig: 'consultar(doc, tipo)' },
    { cls: 'CachePort / RedisCacheAdapter', type: 'Port OUT', sig: 'getScore, putScore TTL 3600s' },
    { cls: 'ScoreJpaAdapter', type: 'Port OUT', sig: 'salvar, listar histórico' },
    { cls: 'ConsultaComponent / ResultadoComponent', type: 'Angular', sig: 'form + gauge + fatores' },
  ]},
  { id: 'historico', title: 'Módulo Histórico', items: [
    { cls: 'HistoricoController', type: 'REST', sig: 'GET /credito/historico' },
    { cls: 'ConsultaScoreEntity', type: 'JPA', sig: 'tb_consulta_score' },
    { cls: 'HistoricoComponent', type: 'Angular', sig: 'tabela paginada' },
  ]},
  { id: 'monitoramento', title: 'Módulo Monitoramento', items: [
    { cls: 'MonitoramentoController', type: 'REST', sig: 'CRUD /monitoramentos + verificar' },
    { cls: 'MonitoramentoEntity', type: 'JPA', sig: 'threshold, email_alerta, status' },
    { cls: '—', type: 'Frontend', sig: 'Sem UI Angular no As-Is' },
  ]},
  { id: 'admin', title: 'Admin / Setup', items: [
    { cls: 'AdminSetupController', type: 'REST', sig: 'POST /setup/reset-demo-passwords' },
    { cls: 'DataSeederConfig', type: 'Config', sig: 'Seed Flyway V2' },
  ]},
  { id: 'shared', title: 'Shared', items: [
    { cls: 'GlobalExceptionHandler', type: 'Advice', sig: 'ProblemDetail RFC 7807' },
    { cls: 'DashboardComponent', type: 'Angular', sig: 'KPIs e resumo' },
    { cls: 'score-gauge.component', type: 'Angular', sig: 'SVG gauge por faixa' },
  ]},
];

const navItems = modules.map(m => `<a href="#${m.id}" data-mod="${m.id}">${m.title}</a>`).join('');
const sections = modules.map(m => {
  const rows = m.items.map(i => `<tr><td><code>${i.cls}</code></td><td><span class="badge badge-info">${i.type}</span></td><td>${i.sig}</td></tr>`).join('');
  return `<section id="${m.id}" class="mod-section"><h2>${m.title}</h2><table><tr><th>Classe/Interface</th><th>Tipo</th><th>Contrato</th></tr>${rows}</table></section>`;
}).join('');

const body = `
<div class="doc-title-card"><h1>C4 Level 4 — Todos os Módulos</h1><div class="doc-meta"><span>🔬 Contratos e classes</span><span>📐 Engenharia Reversa</span></div></div>
<div class="c4-layout">
  <aside class="c4-sidebar"><input type="search" id="search" placeholder="Buscar classe..."><nav id="nav">${navItems}</nav></aside>
  <div class="c4-content cv-card">${sections}</div>
</div>
<script>
const nav=document.getElementById('nav'),search=document.getElementById('search');
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.querySelectorAll('a').forEach(x=>x.classList.remove('active'))));
const obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}})},{rootMargin:'-30% 0 -60% 0'});
document.querySelectorAll('.mod-section').forEach(s=>obs.observe(s));
search.addEventListener('input',()=>{const q=search.value.toLowerCase();
document.querySelectorAll('.mod-section').forEach(s=>{s.classList.toggle('hidden',q.length>1&&!s.textContent.toLowerCase().includes(q))});
nav.querySelectorAll('a').forEach(a=>{const sec=document.getElementById(a.dataset.mod);a.style.display=sec.classList.contains('hidden')?'none':'block'})});
</script>`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'CreditVision_C4L4_All_Modules.html'), buildShell({
  pageTitle: 'C4 Level 4 — All Modules',
  activeFile: 'c4l4/CreditVision_C4L4_All_Modules.html',
  depth: 1,
  bodyContent: body,
}), 'utf8');
console.log('✓ C4L4 gerado');
