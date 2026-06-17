'use strict';

const { groups: INDEX_GROUPS } = require('../../_html_tools/nav-catalog');

const NAV_ITEMS = [
  { file: 'Home.html', icon: '🏠', label: 'Hub As-Is', desc: 'Ponto de entrada da engenharia reversa' },
  { file: 'Tech_Stack_Decisions.html', icon: '⚙️', label: 'Tech Stack & ADRs', desc: 'Stack, decisões e débitos técnicos' },
  { file: 'Architecture_CreditVision_As_Is.html', icon: '📋', label: 'Architecture As-Is', desc: 'Documento completo com sidebar' },
  { file: 'diagrams/C4-L1_Contexto.html', icon: '🌐', label: 'C4 L1 — Contexto', desc: 'Personas e sistemas externos' },
  { file: 'diagrams/C4-L2_Containers.html', icon: '📦', label: 'C4 L2 — Containers', desc: 'Angular, Spring Boot, PostgreSQL' },
  { file: 'diagrams/C4-L3_Componentes.html', icon: '🧩', label: 'C4 L3 — Componentes', desc: 'Hexagonal backend + features Angular' },
  { file: 'diagrams/ER_Entidades.html', icon: '🗄️', label: 'Diagrama ER', desc: '4 tabelas Flyway + relacionamentos' },
  { file: 'diagrams/DataFlow_ConsultaScore.html', icon: '🔄', label: 'Fluxo Consulta Score', desc: 'Cache → Bureau → Persistência' },
  { file: 'diagrams/Leadtime_Fluxo.html', icon: '⏱', label: 'Leadtime Fluxo', desc: 'Pipeline Solution Center · bugs que passam liso' },
  { file: 'diagrams/Infraestrutura.html', icon: '🏗️', label: 'Infraestrutura', desc: 'Local, Docker, segurança, testes' },
  { file: 'diagrams/Rede.html', icon: '🔗', label: 'Diagrama de Rede', desc: 'Portas e protocolos' },
  { file: 'c4l4/CreditVision_C4L4_All_Modules.html', icon: '🔬', label: 'C4 L4 — All Modules', desc: 'Contratos e classes navegáveis' },
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
:root {
  --cv-header-bg:#7B1F1F;--cv-sidebar-bg:#1A1A1A;--cv-sidebar-hover:#2A2A2A;
  --cv-accent-red:#B71C1C;--cv-accent-green:#27AE60;--cv-accent-orange:#E67E22;
  --cv-content-bg:#F4F5F7;--cv-card-bg:#FFFFFF;--cv-text-primary:#1A1A1A;
  --cv-text-muted:#6B7280;--cv-border:#E5E7EB;--cv-sidebar-w:220px;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{font-family:'Inter',system-ui,sans-serif;font-size:14px;line-height:1.6;color:var(--cv-text-primary);background:var(--cv-content-bg)}
a{color:var(--cv-accent-red);text-decoration:none}a:hover{text-decoration:underline}
.app-shell{display:grid;grid-template-columns:var(--cv-sidebar-w) 1fr;min-height:100vh}
.sidebar{background:var(--cv-sidebar-bg);color:#fff;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;overflow-y:auto}
.sidebar-brand{display:flex;align-items:center;gap:10px;padding:18px 16px 14px;border-bottom:1px solid rgba(255,255,255,.08)}
.brand-badge{width:36px;height:36px;background:var(--cv-header-bg);border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;color:#fff;flex-shrink:0}
.brand-text{display:flex;flex-direction:column;gap:3px}
.brand-name{font-weight:700;font-size:15px}
.brand-proto{display:inline-flex;padding:2px 7px;border-radius:12px;font-size:10px;font-weight:600;background:#FEF3C7;color:#92400E;border:1px solid #FDE68A;width:fit-content}
.sidebar-nav{flex:1;padding:12px 0}
.nav-group-label{font-size:10px;font-weight:700;letter-spacing:1px;color:rgba(255,255,255,.35);text-transform:uppercase;margin:14px 16px 4px}
.nav-item{display:flex;align-items:center;gap:10px;padding:8px 16px;border-radius:6px;margin:1px 8px;font-size:13px;color:rgba(255,255,255,.65);text-decoration:none;transition:all .15s}
.nav-item:hover{background:var(--cv-sidebar-hover);color:#fff;text-decoration:none}
.nav-item.active{background:var(--cv-header-bg);color:#fff;font-weight:600}
.nav-icon{font-size:16px;width:18px;text-align:center;flex-shrink:0}
.nav-subitems{margin:2px 8px 12px 8px;padding-left:10px;border-left:2px solid rgba(255,255,255,.1)}
.nav-subgroup-label{font-size:9px;font-weight:700;letter-spacing:.8px;color:rgba(255,255,255,.28);text-transform:uppercase;margin:10px 8px 4px 14px}
.nav-subitem{display:flex;align-items:center;gap:8px;padding:6px 10px 6px 18px;border-radius:6px;margin:1px 4px;font-size:12px;color:rgba(255,255,255,.55);text-decoration:none;transition:all .15s}
.nav-subitem:hover{background:var(--cv-sidebar-hover);color:#fff;text-decoration:none}
.nav-subitem.active{background:rgba(123,31,31,.55);color:#fff;font-weight:600}
.nav-subitem .nav-icon{font-size:13px;width:16px}
.sidebar-footer{border-top:1px solid rgba(255,255,255,.08);padding:12px 16px}
.sidebar-footer-text{font-size:11px;color:rgba(255,255,255,.35);line-height:1.5}
.main-area{display:flex;flex-direction:column;min-height:100vh}
.top-header{background:var(--cv-header-bg);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 24px;height:52px;position:sticky;top:0;z-index:50;box-shadow:0 1px 4px rgba(0,0,0,.2)}
.page-title{font-weight:600;font-size:14px}
.header-tag{background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.25);color:#fff;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600}
.main-content{flex:1;padding:24px;background:var(--cv-content-bg)}
.cv-card{background:var(--cv-card-bg);border-radius:8px;box-shadow:0 1px 4px rgba(0,0,0,.08);padding:24px;margin-bottom:20px}
.doc-title-card{background:linear-gradient(135deg,#7F1D1D 0%,#991B1B 100%);color:#fff;border-radius:8px;padding:24px 28px;margin-bottom:20px;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.doc-title-card h1{font-size:20px;font-weight:700;margin:0 0 8px;color:#fff}
.doc-meta{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:rgba(255,255,255,.75)}
.section-title{font-size:14px;font-weight:700;color:var(--cv-text-primary);margin:0 0 16px;padding-bottom:10px;border-bottom:1px solid var(--cv-border)}
.badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:600}
.badge-info{background:#DBEAFE;color:#1E40AF}
.badge-arch{background:#FEE2E2;color:#991B1B;border:1px solid #FECACA}
.badge-aprovado{background:#D1FAE5;color:#065F46}
.badge-alerta{background:#FEE2E2;color:#991B1B}
.badge-moderado{background:#FEF3C7;color:#92400E}
.btn-outline{background:transparent;color:var(--cv-text-primary);border:1.5px solid var(--cv-border);border-radius:6px;padding:6px 14px;font-size:13px;font-weight:500;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
.btn-outline:hover{border-color:#aaa;text-decoration:none;color:var(--cv-text-primary)}
.index-hero{background:linear-gradient(135deg,#7F1D1D 0%,#991B1B 100%);color:#fff;padding:36px 28px;border-radius:8px;margin-bottom:24px;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.index-hero h1{font-size:22px;font-weight:800;margin:0 0 6px}
.index-hero p{font-size:13px;opacity:.85;margin:0 0 20px}
.stats-bar{display:flex;gap:12px;flex-wrap:wrap}
.stat{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:10px 18px;text-align:center;min-width:100px}
.stat-n{font-size:22px;font-weight:800}.stat-lb{font-size:11px;opacity:.75;text-transform:uppercase;letter-spacing:.5px}
.group{margin-bottom:28px}
.group-header{display:flex;align-items:center;gap:10px;border-left:4px solid var(--cv-header-bg);padding-left:14px;margin-bottom:12px}
.group-badge{font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;padding:3px 9px;border-radius:4px;color:#fff;background:var(--cv-header-bg)}
.group-count{color:var(--cv-text-muted);font-size:12px}
.doc-list{display:grid;gap:8px}
.doc-link{display:flex;align-items:center;gap:14px;background:var(--cv-card-bg);border:1px solid var(--cv-border);border-radius:8px;padding:12px 16px;text-decoration:none;color:var(--cv-text-primary);box-shadow:0 1px 4px rgba(0,0,0,.06);transition:box-shadow .15s,transform .15s}
.doc-link:hover{box-shadow:0 4px 14px rgba(0,0,0,.1);transform:translateY(-1px);text-decoration:none;color:var(--cv-text-primary)}
.doc-link-icon{flex-shrink:0;width:40px;height:40px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:18px;background:#7F1D1D14;color:#7F1D1D}
.doc-link-text{display:flex;flex-direction:column;gap:2px;flex:1}
.doc-link-title{font-weight:600;font-size:13px}
.doc-link-meta{font-size:11px;color:var(--cv-text-muted)}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
.grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.card{background:var(--cv-card-bg);border:1px solid var(--cv-border);border-radius:8px;padding:20px;margin-bottom:16px;box-shadow:0 1px 4px rgba(0,0,0,.06)}
.card h3{color:var(--cv-header-bg);margin-bottom:10px;font-size:14px;font-weight:700}
.card p,.card li{color:var(--cv-text-muted);font-size:13px}
table{width:100%;border-collapse:collapse;font-size:13px;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);background:#fff}
th{background:#F9FAFB;color:var(--cv-text-primary);padding:10px 14px;text-align:left;border-bottom:2px solid var(--cv-border);font-weight:600;font-size:12px}
td{padding:9px 14px;border-bottom:1px solid var(--cv-border);color:var(--cv-text-muted);vertical-align:top}
tbody tr:hover{background:#F3F4F6}
code{font-family:Consolas,monospace;font-size:12px;background:#FEE2E2;color:#991B1B;padding:2px 6px;border-radius:4px}
.diagram-wrap{padding:8px 0;overflow-x:auto}
.box{display:inline-block;border-radius:8px;padding:14px 18px;text-align:center;font-size:12px;font-weight:600;min-width:120px;border:2px solid;box-shadow:0 1px 4px rgba(0,0,0,.08)}
.box-person{background:#F3F4F6;border-color:#9CA3AF;color:#374151}
.box-system{background:#FFF8F8;border-color:var(--cv-header-bg);color:#7F1D1D}
.box-container{background:#fff;border-color:var(--cv-accent-green);color:#065F46}
.box-ext{background:#EFF6FF;border-color:#3B82F6;color:#1D4ED8}
.box-db{background:#F0FDF4;border-color:#16A34A;color:#166534}
.arrow{color:var(--cv-header-bg);font-size:1.4rem;margin:0 8px;font-weight:700}
.sidebar-doc{display:grid;grid-template-columns:240px 1fr;gap:20px;align-items:start}
.sidebar-doc nav{background:var(--cv-card-bg);border:1px solid var(--cv-border);border-radius:8px;padding:12px 0;position:sticky;top:76px;box-shadow:0 1px 4px rgba(0,0,0,.06)}
.sidebar-doc nav a{display:block;padding:9px 16px;color:var(--cv-text-muted);font-size:13px;border-left:3px solid transparent;text-decoration:none}
.sidebar-doc nav a:hover,.sidebar-doc nav a.active{color:var(--cv-header-bg);border-left-color:var(--cv-header-bg);background:#FFF8F8;text-decoration:none}
.sidebar-doc main h2{color:var(--cv-header-bg);margin:28px 0 12px;font-size:17px;padding-bottom:6px;border-bottom:1px solid var(--cv-border)}
.sidebar-doc main h2:first-child{margin-top:0}
.preview-box{background:#fff;border:1px solid var(--cv-border);border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.08)}
.preview-toolbar{padding:12px 16px;background:#F9FAFB;display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--cv-border)}
.preview-toolbar select{flex:1;padding:8px;border:1px solid var(--cv-border);border-radius:6px;font-family:inherit;font-size:13px}
.preview-box iframe{width:100%;height:420px;border:none;background:#fff}
.doc-figure img{width:100%;display:block;border-radius:8px;border:1px solid var(--cv-border);box-shadow:0 2px 12px rgba(0,0,0,.1)}
.doc-figure figcaption{font-size:12px;color:var(--cv-text-muted);margin-top:10px;text-align:center;line-height:1.5}
.c4-layout{display:grid;grid-template-columns:260px 1fr;gap:20px;align-items:start}
.c4-sidebar{background:var(--cv-card-bg);border:1px solid var(--cv-border);border-radius:8px;padding:12px 0;position:sticky;top:76px;max-height:calc(100vh - 100px);overflow-y:auto;box-shadow:0 1px 4px rgba(0,0,0,.06)}
.c4-sidebar input{width:calc(100% - 24px);margin:0 12px 10px;padding:8px 10px;border:1px solid var(--cv-border);border-radius:6px;font-family:inherit;font-size:13px}
.c4-sidebar a{display:block;padding:8px 16px;color:var(--cv-text-muted);font-size:13px;border-left:3px solid transparent;text-decoration:none}
.c4-sidebar a:hover,.c4-sidebar a.active{color:var(--cv-header-bg);border-left-color:var(--cv-header-bg);background:#FFF8F8;text-decoration:none}
.c4-content h2{color:var(--cv-header-bg);margin:0 0 14px;font-size:17px;padding-bottom:6px;border-bottom:1px solid var(--cv-border)}
.mod-section{margin-bottom:36px;scroll-margin-top:80px}
.hidden{display:none!important}
@media(max-width:768px){.app-shell{grid-template-columns:1fr}.sidebar{display:none}.sidebar-doc,.c4-layout{grid-template-columns:1fr}.sidebar-doc nav,.c4-sidebar{position:static}}
`;

function relPrefix(fromDepth) {
  return fromDepth === 0 ? '' : '../';
}

function portalHref(fromDepth) {
  return fromDepth === 0 ? '../../HTML/index.html' : '../../../HTML/index.html';
}

function homeHref(fromDepth) {
  return fromDepth === 0 ? 'Home.html' : '../Home.html';
}

function htmlPortalPrefix(depth) {
  return depth === 0 ? '../../HTML/' : '../../../HTML/';
}

function subItemHref(item, prefix) {
  if (item.hash) {
    return `${prefix}${item.file}#${item.hash}`;
  }
  return `${prefix}${item.file}`;
}

function indexSubNavHtml(depth) {
  const prefix = htmlPortalPrefix(depth);
  let html = '<div class="nav-subitems">';
  for (const g of INDEX_GROUPS) {
    html += `<p class="nav-subgroup-label">${g.label}</p>`;
    for (const item of g.items) {
      html += `<a class="nav-subitem" href="${subItemHref(item, prefix)}" title="${item.label}">
        <span class="nav-icon">${item.icon}</span><span>${item.label}</span></a>`;
    }
  }
  html += '</div>';
  return html;
}

function sidebarNav(activeFile, depth) {
  const p = relPrefix(depth);
  const portal = portalHref(depth);
  let html = `<p class="nav-group-label">NAVEGAÇÃO</p>
<a class="nav-item" href="${portal}"><span class="nav-icon">📋</span><span>Índice Geral</span></a>
${indexSubNavHtml(depth)}
<p class="nav-group-label">ENGENHARIA REVERSA</p>`;
  for (const item of NAV_ITEMS) {
    const href = p + item.file;
    const active = activeFile === item.file ? ' active' : '';
    html += `<a class="nav-item${active}" href="${href}" title="${item.desc}"><span class="nav-icon">${item.icon}</span><span>${item.label}</span></a>`;
  }
  return html;
}

function buildShell({ pageTitle, badge = 'AS-IS / C4', badgeClass = 'badge-arch', activeFile, depth = 0, bodyContent }) {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${pageTitle} — CreditVision</title><style>${CSS}</style></head><body>
<div class="app-shell">
<aside class="sidebar">
  <div class="sidebar-brand"><div class="brand-badge">CV</div><div class="brand-text"><span class="brand-name">CreditVision</span><span class="brand-proto">PROTÓTIPO</span></div></div>
  <nav class="sidebar-nav">${sidebarNav(activeFile, depth)}</nav>
  <div class="sidebar-footer"><div class="sidebar-footer-text">Solution Center Un2 · 2026<br>Engenharia Reversa As-Is</div></div>
</aside>
<div class="main-area">
  <header class="top-header"><div class="page-title">${pageTitle}</div>
    <div style="display:flex;gap:8px;align-items:center"><span class="badge ${badgeClass}">${badge}</span><span class="header-tag">Bureau de Crédito — Demo</span></div>
  </header>
  <main class="main-content">${bodyContent}</main>
</div></div></body></html>`;
}

function page(title, body, opts = {}) {
  const activeFile = opts.activeFile || 'Home.html';
  const depth = opts.depth || 0;
  return buildShell({ pageTitle: title, activeFile, depth, bodyContent: body, ...opts });
}

function docPage(title, sections, opts = {}) {
  const activeFile = opts.activeFile || 'Architecture_CreditVision_As_Is.html';
  const depth = opts.depth || 0;
  const nav = sections.map(s => `<a href="#${s.id}">${s.label}</a>`).join('');
  const content = sections.map(s => `<h2 id="${s.id}">${s.label}</h2>${s.html}`).join('');
  const body = `<div class="doc-title-card"><h1>${title}</h1><div class="doc-meta"><span>📐 Engenharia Reversa</span><span>🏷️ As-Is / C4 Model</span></div></div>
<div class="sidebar-doc"><nav>${nav}</nav><main class="cv-card"><div class="doc-content">${content}</div></main></div>
<script>
document.querySelectorAll('.sidebar-doc nav a').forEach(a=>a.addEventListener('click',()=>document.querySelectorAll('.sidebar-doc nav a').forEach(x=>x.classList.remove('active'))));
const obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){document.querySelectorAll('.sidebar-doc nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}})},{rootMargin:'-40% 0 -55% 0'});
document.querySelectorAll('.sidebar-doc main h2').forEach(h=>obs.observe(h));
</script>`;
  return buildShell({ pageTitle: title, activeFile, depth, bodyContent: body });
}

module.exports = { CSS, NAV_ITEMS, page, docPage, buildShell, sidebarNav };
