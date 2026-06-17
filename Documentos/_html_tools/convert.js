/**
 * CreditVision — Conversor Markdown/SQL → HTML
 * Layout idêntico ao app Angular (sidebar escuro, header vinho, fonte Inter).
 */
const fs   = require('fs');
const path = require('path');
const { marked }   = require('marked');
const hljs = require('highlight.js');

// ── marked ────────────────────────────────────────────────────────────────────
marked.setOptions({
  highlight(code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
  },
  langPrefix: 'hljs language-',
  gfm: true,
  breaks: false,
});

// ── Pastas ────────────────────────────────────────────────────────────────────
const DOCS_DIR = path.join(__dirname, '..');
const OUT_DIR  = path.join(DOCS_DIR, 'HTML');
const ASSETS_DIR = path.join(OUT_DIR, 'assets');
const CURSOR_ASSET_SRC = path.join(
  process.env.USERPROFILE || '',
  '.cursor/projects/c-Users-gusta-OneDrive-Foursys-Gustavo-CURSOR-BMAD-SOLUTION/assets',
  'c__Users_gusta_AppData_Roaming_Cursor_User_workspaceStorage_d32ffd5f1a259bb65b613fe1c3b008f9_images_visualizador_dependencias_blur-6a39be78-0341-4ae2-afb9-519a6848f73d.png'
);

function syncAssets() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const dest = path.join(ASSETS_DIR, 'visualizador-dependencias-as400.png');
  if (fs.existsSync(CURSOR_ASSET_SRC)) {
    fs.copyFileSync(CURSOR_ASSET_SRC, dest);
    console.log('  🖼️ assets/visualizador-dependencias-as400.png');
  } else if (!fs.existsSync(dest)) {
    console.warn('  ⚠️ Imagem assets/visualizador-dependencias-as400.png não encontrada');
  }
}

// ── Identidade visual extraída do Angular ─────────────────────────────────────
// cores extraídas de styles.scss e componentes:
//   --cv-header-bg:  #7B1F1F  (vinho)
//   --cv-sidebar-bg: #1A1A1A  (escuro)
//   --cv-accent-red: #B71C1C
//   --cv-content-bg: #F4F5F7
//   --cv-border:     #E5E7EB
//   --cv-text-muted: #6B7280
//   font: Inter

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

:root {
  --cv-header-bg:    #7B1F1F;
  --cv-sidebar-bg:   #1A1A1A;
  --cv-sidebar-hover:#2A2A2A;
  --cv-accent-red:   #B71C1C;
  --cv-accent-green: #27AE60;
  --cv-accent-orange:#E67E22;
  --cv-content-bg:   #F4F5F7;
  --cv-card-bg:      #FFFFFF;
  --cv-text-primary: #1A1A1A;
  --cv-text-muted:   #6B7280;
  --cv-border:       #E5E7EB;
  --cv-sidebar-w:    220px;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html, body { height: 100%; }

body {
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 14px;
  line-height: 1.6;
  color: var(--cv-text-primary);
  background: var(--cv-content-bg);
}

a { color: var(--cv-accent-red); text-decoration: none; }
a:hover { text-decoration: underline; }

/* ── App Shell ──────────────────────────────────────────────────────── */
.app-shell {
  display: grid;
  grid-template-columns: var(--cv-sidebar-w) 1fr;
  min-height: 100vh;
}

/* ── Sidebar ────────────────────────────────────────────────────────── */
.sidebar {
  background: var(--cv-sidebar-bg);
  color: #fff;
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #333 transparent;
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
  font-weight: 800; font-size: 13px; color: #fff;
  flex-shrink: 0; letter-spacing: .5px;
}
.brand-text  { display: flex; flex-direction: column; gap: 3px; }
.brand-name  { font-weight: 700; font-size: 15px; letter-spacing: .3px; }
.brand-proto {
  display: inline-flex; align-items: center;
  padding: 2px 7px; border-radius: 12px;
  font-size: 10px; font-weight: 600; letter-spacing: .3px;
  background: #FEF3C7; color: #92400E; border: 1px solid #FDE68A;
  width: fit-content;
}

/* Nav */
.sidebar-nav { flex: 1; padding: 12px 0; }

.nav-group-label {
  font-size: 10px; font-weight: 700; letter-spacing: 1px;
  color: rgba(255,255,255,.35); text-transform: uppercase;
  margin: 14px 16px 4px;
}

.nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 16px; border-radius: 6px;
  margin: 1px 8px; cursor: pointer;
  font-size: 13px; color: rgba(255,255,255,.65);
  text-decoration: none; transition: all .15s;
}
.nav-item:hover { background: var(--cv-sidebar-hover); color: #fff; text-decoration: none; }
.nav-item.active { background: var(--cv-header-bg); color: #fff; font-weight: 600; }
.nav-icon { font-size: 16px; width: 18px; text-align: center; flex-shrink: 0; }

/* Subitens do Índice Geral */
.nav-subitems {
  margin: 2px 8px 12px 8px;
  padding-left: 10px;
  border-left: 2px solid rgba(255,255,255,.1);
}
.nav-subgroup-label {
  font-size: 9px; font-weight: 700; letter-spacing: .8px;
  color: rgba(255,255,255,.28); text-transform: uppercase;
  margin: 10px 8px 4px 14px;
}
.nav-subitem {
  display: flex; align-items: center; gap: 8px;
  padding: 6px 10px 6px 18px; border-radius: 6px;
  margin: 1px 4px; font-size: 12px;
  color: rgba(255,255,255,.55); text-decoration: none;
  transition: all .15s;
}
.nav-subitem:hover { background: var(--cv-sidebar-hover); color: #fff; text-decoration: none; }
.nav-subitem.active { background: rgba(123,31,31,.55); color: #fff; font-weight: 600; }
.nav-subitem .nav-icon { font-size: 13px; width: 16px; }

/* Footer da sidebar */
.sidebar-footer {
  border-top: 1px solid rgba(255,255,255,.08);
  padding: 12px 16px;
}
.sidebar-footer-text {
  font-size: 11px; color: rgba(255,255,255,.35);
  line-height: 1.5;
}

/* ── Área principal ─────────────────────────────────────────────────── */
.main-area { display: flex; flex-direction: column; min-height: 100vh; }

/* Header superior */
.top-header {
  background: var(--cv-header-bg);
  color: #fff;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 24px; height: 52px;
  position: sticky; top: 0; z-index: 50;
  box-shadow: 0 1px 4px rgba(0,0,0,.2);
}
.page-title { font-weight: 600; font-size: 14px; letter-spacing: .3px; }
.header-tag {
  background: rgba(255,255,255,.15); border: 1px solid rgba(255,255,255,.25);
  color: #fff; padding: 3px 10px; border-radius: 12px;
  font-size: 11px; font-weight: 600; letter-spacing: .3px;
}

/* Conteúdo */
.main-content { flex: 1; padding: 24px; background: var(--cv-content-bg); }

/* ── Cards (cv-card) ────────────────────────────────────────────────── */
.cv-card {
  background: var(--cv-card-bg);
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0,0,0,.08);
  padding: 24px;
  margin-bottom: 20px;
}

.doc-title-card {
  background: linear-gradient(135deg, #7F1D1D 0%, #991B1B 100%);
  color: #fff; border-radius: 8px;
  padding: 24px 28px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,.15);
}
.doc-title-card h1 {
  font-size: 20px; font-weight: 700; margin: 0 0 8px;
  color: #fff; border: none; padding: 0;
}
.doc-meta {
  display: flex; gap: 16px; flex-wrap: wrap;
  font-size: 12px; color: rgba(255,255,255,.75);
}
.doc-meta span { display: flex; align-items: center; gap: 5px; }

/* ── Section title (igual ao app) ───────────────────────────────────── */
.section-title {
  font-size: 14px; font-weight: 700; color: var(--cv-text-primary);
  margin: 0 0 16px; display: flex; align-items: center; gap: 6px;
  padding-bottom: 10px; border-bottom: 1px solid var(--cv-border);
}

/* ── Badges ─────────────────────────────────────────────────────────── */
.badge {
  display: inline-flex; align-items: center;
  padding: 3px 10px; border-radius: 12px;
  font-size: 11px; font-weight: 600; letter-spacing: .3px;
}
.badge-prototipo { background: #FEF3C7; color: #92400E; border: 1px solid #FDE68A; }
.badge-aprovado  { background: #D1FAE5; color: #065F46; }
.badge-alerta    { background: #FEE2E2; color: #991B1B; }
.badge-moderado  { background: #FEF3C7; color: #92400E; }
.badge-info      { background: #DBEAFE; color: #1E40AF; }
.badge-epic      { background: #EDE9FE; color: #5B21B6; border: 1px solid #C4B5FD; }
.badge-feature   { background: #DBEAFE; color: #1E40AF; }
.badge-story-be  { background: #D1FAE5; color: #065F46; }
.badge-story-fe  { background: #FEF3C7; color: #92400E; }
.badge-gherkin   { background: #F0FDF4; color: #166534; border: 1px solid #BBF7D0; }
.badge-sql       { background: #FFF7ED; color: #9A3412; border: 1px solid #FED7AA; }
.badge-evidencia { background: #F3F4F6; color: #374151; border: 1px solid #D1D5DB; }
.badge-arch      { background: #FEE2E2; color: #991B1B; border: 1px solid #FECACA; }

/* ── Tipografia do documento ────────────────────────────────────────── */
.doc-content h1 { font-size: 22px; font-weight: 700; color: var(--cv-header-bg); border-bottom: 2px solid var(--cv-border); padding-bottom: 10px; margin: 28px 0 14px; }
.doc-content h2 { font-size: 17px; font-weight: 700; color: var(--cv-header-bg); border-bottom: 1px solid var(--cv-border); padding-bottom: 6px; margin: 24px 0 12px; }
.doc-content h3 { font-size: 14px; font-weight: 700; color: var(--cv-text-primary); margin: 20px 0 10px; }
.doc-content h4 { font-size: 13px; font-weight: 600; color: var(--cv-text-muted); margin: 16px 0 8px; text-transform: uppercase; letter-spacing: .5px; }
.doc-content h5, .doc-content h6 { font-size: 13px; font-weight: 600; color: var(--cv-text-muted); margin: 12px 0 6px; }
.doc-content > h1:first-child { display: none; }
.doc-content p  { margin-bottom: 12px; font-size: 14px; }
.doc-content ul, .doc-content ol { padding-left: 22px; margin-bottom: 12px; }
.doc-content li { margin-bottom: 4px; font-size: 14px; }
.doc-content li > ul, .doc-content li > ol { margin-top: 4px; margin-bottom: 0; }
.doc-content strong { font-weight: 700; color: var(--cv-text-primary); }
.doc-content em { color: var(--cv-text-muted); }
.doc-content hr { border: none; border-top: 1px solid var(--cv-border); margin: 20px 0; }

/* Blockquote */
.doc-content blockquote {
  border-left: 3px solid var(--cv-header-bg);
  background: #FFF8F8;
  padding: 12px 16px;
  margin: 14px 0;
  border-radius: 0 6px 6px 0;
  font-size: 13px; color: #7F1D1D; font-style: italic;
}
.doc-content blockquote p { margin: 0; }

/* Tabelas */
.doc-content table {
  width: 100%;
  border-collapse: collapse;
  margin: 14px 0;
  font-size: 13px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
}
.doc-content thead tr { background: #F9FAFB; border-bottom: 2px solid var(--cv-border); }
.doc-content thead th {
  padding: 10px 14px; text-align: left;
  font-weight: 600; font-size: 12px; letter-spacing: .3px;
  color: var(--cv-text-primary);
}
.doc-content tbody tr:hover { background: #F3F4F6; }
.doc-content td {
  padding: 9px 14px;
  border-bottom: 1px solid var(--cv-border);
  vertical-align: top;
}
.doc-content tbody tr:last-child td { border-bottom: none; }

/* Código inline */
.doc-content code {
  font-family: 'Cascadia Code', 'Fira Code', Consolas, monospace;
  font-size: 12px;
  background: #FEE2E2;
  color: #991B1B;
  padding: 2px 6px; border-radius: 4px;
}

/* Bloco de código */
.doc-content pre {
  background: #1A1A1A;
  border-radius: 8px;
  padding: 18px 20px;
  overflow-x: auto;
  margin: 14px 0;
  box-shadow: inset 0 2px 6px rgba(0,0,0,.3);
  border-left: 3px solid var(--cv-header-bg);
}
.doc-content pre code {
  background: transparent; color: #E8EDF4;
  font-size: 12px; line-height: 1.65;
  padding: 0; border-radius: 0;
}

/* highlight.js tokens */
.hljs-keyword  { color: #F87171; }
.hljs-string   { color: #86EFAC; }
.hljs-comment  { color: #6B7280; font-style: italic; }
.hljs-number   { color: #FCD34D; }
.hljs-built_in { color: #93C5FD; }
.hljs-title    { color: #C4B5FD; }
.hljs-operator { color: #F9A825; }
.hljs-type     { color: #67E8F9; }

/* ── Botões ─────────────────────────────────────────────────────────── */
.btn-primary {
  background: var(--cv-accent-red); color: #fff;
  border: none; border-radius: 6px; padding: 7px 16px;
  font-size: 13px; font-weight: 600; cursor: pointer;
  font-family: inherit; letter-spacing: .3px;
  text-decoration: none; display: inline-flex; align-items: center; gap: 6px;
  transition: background .15s;
}
.btn-primary:hover { background: #7F1D1D; text-decoration: none; color: #fff; }
.btn-outline {
  background: transparent; color: var(--cv-text-primary);
  border: 1.5px solid var(--cv-border); border-radius: 6px; padding: 6px 14px;
  font-size: 13px; font-weight: 500; cursor: pointer;
  font-family: inherit; text-decoration: none;
  display: inline-flex; align-items: center; gap: 6px;
  transition: border-color .15s;
}
.btn-outline:hover { border-color: #aaa; text-decoration: none; color: var(--cv-text-primary); }

/* ── Index ──────────────────────────────────────────────────────────── */
.index-hero {
  background: linear-gradient(135deg, #7F1D1D 0%, #991B1B 100%);
  color: #fff; padding: 36px 28px 28px; border-radius: 8px; margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,.15);
}
.index-hero h1 { font-size: 22px; font-weight: 800; margin: 0 0 6px; }
.index-hero p  { font-size: 13px; opacity: .8; margin: 0 0 20px; }
.stats-bar { display: flex; gap: 12px; flex-wrap: wrap; }
.stat {
  background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.2);
  border-radius: 8px; padding: 10px 18px; text-align: center; min-width: 100px;
}
.stat-n  { font-size: 22px; font-weight: 800; }
.stat-lb { font-size: 11px; opacity: .75; text-transform: uppercase; letter-spacing: .5px; }

.group { margin-bottom: 28px; }
.group-header {
  display: flex; align-items: center; gap: 10px;
  border-left: 4px solid var(--cv-header-bg);
  padding-left: 14px; margin-bottom: 12px;
}
.group-badge {
  font-size: 10px; font-weight: 700; letter-spacing: .8px;
  text-transform: uppercase; padding: 3px 9px; border-radius: 4px; color: #fff;
}
.group-count { color: var(--cv-text-muted); font-size: 12px; }

.doc-list { display: grid; gap: 8px; }
.doc-link {
  display: flex; align-items: center; gap: 14px;
  background: var(--cv-card-bg); border: 1px solid var(--cv-border);
  border-radius: 8px; padding: 12px 16px;
  text-decoration: none; color: var(--cv-text-primary);
  box-shadow: 0 1px 4px rgba(0,0,0,.06);
  transition: box-shadow .15s, transform .15s;
}
.doc-link:hover {
  box-shadow: 0 4px 14px rgba(0,0,0,.1); transform: translateY(-1px);
  text-decoration: none; color: var(--cv-text-primary);
}
.doc-link-icon {
  flex-shrink: 0; width: 40px; height: 40px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; font-size: 18px;
}
.doc-link-text  { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.doc-link-title { font-weight: 600; font-size: 13px; }
.doc-link-meta  { font-size: 11px; color: var(--cv-text-muted); }
.doc-link-badge { flex-shrink: 0; }

.doc-figure img {
  width: 100%; display: block; border-radius: 8px;
  border: 1px solid var(--cv-border);
  box-shadow: 0 2px 12px rgba(0,0,0,.1);
}
.doc-figure figcaption {
  font-size: 12px; color: var(--cv-text-muted);
  margin-top: 10px; text-align: center; line-height: 1.5;
}

@media (max-width: 768px) {
  .app-shell { grid-template-columns: 1fr; }
  .sidebar { display: none; }
  .main-content { padding: 16px; }
}

/* ── Relatório de Testes (estilo Dashboard) ─────────────────────────── */
.kpi-grid {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem;
  margin-bottom: 20px;
}
.kpi-card {
  background: var(--cv-card-bg); border: 1px solid var(--cv-border);
  border-radius: 12px; padding: 1.25rem; display: flex; gap: 14px;
  align-items: flex-start; box-shadow: 0 1px 4px rgba(0,0,0,.06);
}
.kpi-icon {
  width: 44px; height: 44px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  font-size: 22px; flex-shrink: 0;
}
.kpi-valor { font-size: 1.6rem; font-weight: 800; line-height: 1; }
.kpi-label {
  font-size: 0.75rem; color: var(--cv-text-muted); margin-top: 4px;
  text-transform: uppercase; letter-spacing: .5px;
}
.kpi-sub { font-size: 0.72rem; color: #9CA3AF; margin-top: 2px; }

.actions-bar {
  display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px;
}
.bug-alert {
  background: #FFF8F8; border: 1px solid #FECACA; border-left: 4px solid var(--cv-accent-red);
  border-radius: 8px; padding: 16px 20px; margin: 16px 0;
}
.bug-alert strong { color: #991B1B; }
.screenshot-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px; margin-top: 12px;
}
.screenshot-item {
  border: 1px solid var(--cv-border); border-radius: 8px; overflow: hidden;
  background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.06);
}
.screenshot-item img { width: 100%; display: block; }
.screenshot-caption {
  padding: 10px 12px; font-size: 11px; color: var(--cv-text-muted);
  border-top: 1px solid var(--cv-border);
}
.playwright-frame-wrap {
  border: 1px solid var(--cv-border); border-radius: 8px; overflow: hidden;
  background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.08);
  margin-top: 12px;
}
.playwright-frame-wrap iframe {
  width: 100%; height: calc(100vh - 180px); min-height: 600px; border: none; display: block;
}
.env-tags { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }

@media (max-width: 900px) {
  .kpi-grid { grid-template-columns: repeat(2, 1fr); }
}
`;

// ── Rótulos e badges por arquivo ──────────────────────────────────────────────
const LABELS = {
  'EPIC_01':              { tipo: 'ÉPICO',            badge: 'badge-epic',     cor: '#7C3AED' },
  'FEATURE_CV-F01':       { tipo: 'FEATURE F01',      badge: 'badge-feature',  cor: '#1D4ED8' },
  'FEATURE_CV-F02':       { tipo: 'FEATURE F02',      badge: 'badge-feature',  cor: '#1D4ED8' },
  'FEATURE_CV-F03':       { tipo: 'FEATURE F03',      badge: 'badge-feature',  cor: '#1D4ED8' },
  'GHERKIN_':             { tipo: 'GHERKIN / BDD',    badge: 'badge-gherkin',  cor: '#15803D' },
  'DATAFORGE_':           { tipo: 'SQL / MASSA',      badge: 'badge-sql',      cor: '#C2410C' },
  'EVIDENCIAS_':          { tipo: 'EVIDÊNCIAS',       badge: 'badge-evidencia',cor: '#374151' },
  'US_Backend_':          { tipo: 'USER STORY — BACKEND',  badge: 'badge-story-be', cor: '#065F46' },
  'US_Frontend_':         { tipo: 'USER STORY — FRONTEND', badge: 'badge-story-fe', cor: '#92400E' },
};
function getLabel(base) {
  for (const [k, v] of Object.entries(LABELS)) {
    if (base.startsWith(k)) return v;
  }
  return { tipo: 'DOCUMENTO', badge: 'badge-info', cor: '#1D4ED8' };
}

const { groups: INDEX_GROUPS } = require('./nav-catalog');
const ARCH_BASE = '../Engenharia Reversa/architecture';
const ARCHITECTURE_ITEMS = [
  { href: `${ARCH_BASE}/Home.html`,                         icon: '🏠', label: 'Hub As-Is',              desc: 'Ponto de entrada da engenharia reversa' },
  { href: `${ARCH_BASE}/Tech_Stack_Decisions.html`,         icon: '⚙️', label: 'Tech Stack & ADRs',      desc: 'Stack, decisões e débitos técnicos' },
  { href: `${ARCH_BASE}/Architecture_CreditVision_As_Is.html`, icon: '📋', label: 'Architecture As-Is', desc: 'Documento completo com sidebar' },
  { href: `${ARCH_BASE}/diagrams/C4-L1_Contexto.html`,     icon: '🌐', label: 'C4 L1 — Contexto',       desc: 'Personas e sistemas externos' },
  { href: `${ARCH_BASE}/diagrams/C4-L2_Containers.html`,   icon: '📦', label: 'C4 L2 — Containers',     desc: 'Angular, Spring Boot, PostgreSQL' },
  { href: `${ARCH_BASE}/diagrams/C4-L3_Componentes.html`,  icon: '🧩', label: 'C4 L3 — Componentes',  desc: 'Hexagonal backend + features Angular' },
  { href: `${ARCH_BASE}/diagrams/ER_Entidades.html`,       icon: '🗄', label: 'Diagrama ER',            desc: '4 tabelas Flyway + relacionamentos' },
  { href: `${ARCH_BASE}/diagrams/DataFlow_ConsultaScore.html`, icon: '🔄', label: 'Fluxo Consulta Score', desc: 'Cache → Bureau → Persistência' },
  { href: `${ARCH_BASE}/diagrams/Leadtime_Fluxo.html`, icon: '⏱', label: 'Leadtime Fluxo', desc: 'Pipeline · bugs funcionais que passam liso' },
  { href: `${ARCH_BASE}/diagrams/Infraestrutura.html`,     icon: '🏗', label: 'Infraestrutura',         desc: 'Local, Docker, segurança, testes' },
  { href: `${ARCH_BASE}/diagrams/Rede.html`,               icon: '🔗', label: 'Diagrama de Rede',       desc: 'Portas e protocolos' },
  { href: `${ARCH_BASE}/c4l4/CreditVision_C4L4_All_Modules.html`, icon: '🔬', label: 'C4 L4 — All Modules', desc: 'Contratos e classes navegáveis' },
];

function archNavHtml() {
  let html = `<p class="nav-group-label">ENGENHARIA REVERSA</p>`;
  for (const a of ARCHITECTURE_ITEMS) {
    html += `<a class="nav-item" href="${a.href}" title="${a.desc}">
      <span class="nav-icon">${a.icon}</span>
      <span>${a.label}</span>
    </a>`;
  }
  return html;
}

function archIndexGroup() {
  const links = ARCHITECTURE_ITEMS.map(a => `
      <a class="doc-link" href="${a.href}">
        <div class="doc-link-icon" style="background:#7F1D1D14;color:#7F1D1D">${a.icon}</div>
        <div class="doc-link-text">
          <span class="doc-link-title">${a.label}</span>
          <span class="doc-link-meta">${a.href.replace('../', '')}</span>
        </div>
        <div class="doc-link-badge">
          <span class="badge badge-arch">AS-IS / C4</span>
        </div>
      </a>`).join('');

  return `
    <div class="group">
      <div class="group-header" style="border-left-color:#7F1D1D">
        <span class="group-badge" style="background:#7F1D1D">ENGENHARIA REVERSA</span>
        <span class="group-count">${ARCHITECTURE_ITEMS.length} artefatos</span>
      </div>
      <div class="doc-list">${links}</div>
    </div>`;
}

// ── Nav links (todos os docs) ─────────────────────────────────────────────────
let ALL_DOCS = [];  // populado depois

function subItemHref(item, isIndex) {
  if (item.hash) {
    return isIndex ? `#${item.hash}` : `${item.file}#${item.hash}`;
  }
  return item.file;
}

function indexSubNavHtml(activeFilename, isIndex) {
  let html = '<div class="nav-subitems">';
  for (const g of INDEX_GROUPS) {
    html += `<p class="nav-subgroup-label">${g.label}</p>`;
    for (const item of g.items) {
      const active = !isIndex && item.file === activeFilename && !item.hash ? ' active' : '';
      html += `<a class="nav-subitem${active}" href="${subItemHref(item, isIndex)}" title="${item.label}">
        <span class="nav-icon">${item.icon}</span><span>${item.label}</span></a>`;
    }
  }
  html += '</div>';
  return html;
}

function navHtml(activeFilename) {
  return indexSubNavHtml(activeFilename, false);
}

function iconFor(tipo) {
  const m = {
    'ÉPICO': '🗺️', 'FEATURE F01': '⚡', 'FEATURE F02': '⚡', 'FEATURE F03': '⚡',
    'USER STORY — BACKEND': '⚙️', 'USER STORY — FRONTEND': '🖥️',
    'GHERKIN / BDD': '🧪', 'SQL / MASSA': '🗄️', 'EVIDÊNCIAS': '📸',
  };
  return m[tipo] || '📄';
}

// ── Template HTML completo ────────────────────────────────────────────────────
function buildHtml({ filename, pageTitle, tipo, badge, bodyContent, isIndex }) {
  const date = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle} — CreditVision</title>
  <style>${CSS}</style>
</head>
<body>
  <div class="app-shell">

    <!-- ── Sidebar ─────────────────────────────────────────────── -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-badge">CV</div>
        <div class="brand-text">
          <span class="brand-name">CreditVision</span>
          <span class="brand-proto">PROTÓTIPO</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <p class="nav-group-label">NAVEGAÇÃO</p>
        <a class="nav-item${isIndex ? ' active' : ''}" href="index.html">
          <span class="nav-icon">📋</span>
          <span>Índice Geral</span>
        </a>
        ${indexSubNavHtml(filename, isIndex)}
        ${archNavHtml()}
      </nav>

      <div class="sidebar-footer">
        <div class="sidebar-footer-text">
          Solution Center Un2 · 2026<br>
          Bureau de Crédito — Demo
        </div>
      </div>
    </aside>

    <!-- ── Main ─────────────────────────────────────────────────── -->
    <div class="main-area">

      <!-- Header -->
      <header class="top-header">
        <div class="page-title">${pageTitle}</div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="badge ${badge}">${tipo}</span>
          <span class="header-tag">Bureau de Crédito — Demo</span>
        </div>
      </header>

      <!-- Conteúdo -->
      <main class="main-content">
        ${bodyContent}
      </main>

    </div>
  </div>
</body>
</html>`;
}

// ── Extrai título H1 ──────────────────────────────────────────────────────────
function extractTitle(md) {
  const m = md.match(/^#\s+(.+)$/m);
  if (!m) return null;
  return m[1].replace(/\*\*/g, '').replace(/`/g, '').replace(/[—–]/g, '—').trim();
}

// ── Nav label curto (≤ 30 chars) ─────────────────────────────────────────────
function navLabel(base) {
  const map = {
    'EPIC_01_CreditVision_Consulta_Score_v1.0': 'Épico 01 — Consulta Score',
    'FEATURE_CV-F01_Consulta_Score_API':        'F01 · Consulta Score API',
    'FEATURE_CV-F02_Painel_Analitico':          'F02 · Painel Analítico',
    'FEATURE_CV-F03_Alertas_Monitoramento':     'F03 · Alertas',
    'GHERKIN_CreditVision_Cenarios_BDD':        'Gherkin · BDD',
    'DATAFORGE_CreditVision_Massa_SQL':         'DataForge · SQL',
    'EVIDENCIAS_TESTES_CreditVision':           'Evidências de Testes',
    'US_Backend_CV-F01-US-BE-01_Consulta_Score':'BE01 · Consulta Score',
    'US_Backend_CV-F01-US-BE-02_Autenticacao':  'BE02 · Autenticação',
    'US_Backend_CV-F02-US-BE-01_Historico_Consultas':'BE03 · Histórico',
    'US_Backend_CV-F02-US-BE-02_Gestao_Perfis': 'BE04 · Gestão de Perfis',
    'US_Backend_CV-F03-US-BE-01_Monitoramentos_Job':'BE05 · Job Monitoramento',
    'US_Frontend_CV-F01-US-FE-01_Formulario_Consulta':'FE01 · Formulário',
    'US_Frontend_CV-F01-US-FE-02_Exibicao_Resultado':'FE02 · Resultado',
    'US_Frontend_CV-F02-US-FE-01_Login_Autenticacao':'FE03 · Login',
    'US_Frontend_CV-F02-US-FE-02_Painel_Score': 'FE04 · Painel Score',
    'US_Frontend_CV-F02-US-FE-03_Historico_Filtros':'FE05 · Histórico',
    'US_Frontend_CV-F03-US-FE-01_Gestao_Monitoramentos':'FE06 · Monitoramentos',
  };
  return map[base] || base.replace(/_/g, ' ').slice(0, 30);
}

// ── Relatório de Evidências de Testes (layout enriquecido) ────────────────────
const EVID_DIR = path.join(DOCS_DIR, 'Evidências - testes');

function styleTestResults(html) {
  return html
    .replace(/✅ PASSOU/g, '<span class="badge badge-aprovado">✅ PASSOU</span>')
    .replace(/✅ Passou/g, '<span class="badge badge-aprovado">✅ Passou</span>')
    .replace(/❌ FALHOU/g, '<span class="badge badge-alerta">❌ FALHOU</span>')
    .replace(/❌ BUG CORRIGIDO[^|]*/g, m => `<span class="badge badge-moderado">${m.trim()}</span>`)
    .replace(/⚠️/g, '<span class="badge badge-moderado">⚠️</span>')
    .replace(/⏭️ Pulado/g, '<span class="badge badge-info">⏭️ Pulado</span>');
}

function buildKpiCards() {
  return `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#16A34A18;color:#16A34A">✅</div>
        <div>
          <div class="kpi-valor" style="color:#16A34A">18</div>
          <div class="kpi-label">Testes Passou</div>
          <div class="kpi-sub">94,7% de sucesso</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#DC262618;color:#DC2626">❌</div>
        <div>
          <div class="kpi-valor" style="color:#DC2626">1</div>
          <div class="kpi-label">Teste Falhou</div>
          <div class="kpi-sub">Bug corrigido (C-IA)</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#7F1D1D18;color:#7F1D1D">🧪</div>
        <div>
          <div class="kpi-valor" style="color:#7F1D1D">19</div>
          <div class="kpi-label">E2E Automatizados</div>
          <div class="kpi-sub">Playwright · Chromium</div>
        </div>
      </div>
      <div class="kpi-card">
        <div class="kpi-icon" style="background:#1D4ED818;color:#1D4ED8">📋</div>
        <div>
          <div class="kpi-valor" style="color:#1D4ED8">22</div>
          <div class="kpi-label">Cenários BDD</div>
          <div class="kpi-sub">GherkinFlow · CV-F01/F02/F03</div>
        </div>
      </div>
    </div>`;
}

function buildScreenshotGallery(relPrefix) {
  const shotDir = path.join(EVID_DIR, 'screenshots');
  if (!fs.existsSync(shotDir)) return '';
  const files = fs.readdirSync(shotDir).filter(f => /\.(png|jpg|webp)$/i.test(f));
  if (!files.length) return '';

  const items = files.map(f => {
    const src = `${relPrefix}screenshots/${encodeURIComponent(f)}`;
    const label = f.replace(/creditvision-/i, '').replace(/-chromium.*/i, '').replace(/-/g, ' ');
    return `
      <div class="screenshot-item">
        <img src="${src}" alt="${label}" loading="lazy">
        <div class="screenshot-caption">${label}</div>
      </div>`;
  }).join('');

  return `
    <div class="cv-card">
      <p class="section-title">📸 Screenshots de Falha</p>
      <div class="screenshot-grid">${items}</div>
    </div>`;
}

function buildVideoList(relPrefix) {
  const vidDir = path.join(EVID_DIR, 'videos');
  if (!fs.existsSync(vidDir)) return '';
  const files = fs.readdirSync(vidDir).filter(f => /\.webm$/i.test(f));
  if (!files.length) return '';

  const items = files.slice(0, 8).map(f => {
    const href = `${relPrefix}videos/${encodeURIComponent(f)}`;
    const label = f.replace(/creditvision-/i, '').replace(/\.webm$/i, '').slice(0, 60);
    return `<a class="doc-link" href="${href}" target="_blank" style="padding:10px 14px">
      <div class="doc-link-icon" style="background:#7F1D1D14;color:#7F1D1D">🎬</div>
      <div class="doc-link-text"><span class="doc-link-title">${label}</span></div>
    </a>`;
  }).join('');

  const extra = files.length > 8 ? `<p style="font-size:12px;color:var(--cv-text-muted);margin-top:8px">+ ${files.length - 8} vídeos adicionais na pasta <code>videos/</code></p>` : '';

  return `
    <div class="cv-card">
      <p class="section-title">🎬 Gravações de Execução (${files.length})</p>
      <div class="doc-list">${items}</div>
      ${extra}
    </div>`;
}

function processEvidencias(srcPath, outPath, filename) {
  const raw  = fs.readFileSync(srcPath, 'utf8');
  const base = path.basename(srcPath, '.md');
  const { tipo, badge, cor } = getLabel(base);
  const title = extractTitle(raw) || base;
  const bodyHtml = styleTestResults(marked(raw));

  const bodyContent = `
    <div class="doc-title-card">
      <h1>${title}</h1>
      <div class="doc-meta">
        <span>📅 Execução: 09/06/2026</span>
        <span>🧪 Playwright v1.x · Chromium headless</span>
        <span>🏷️ ${tipo}</span>
      </div>
      <div class="env-tags">
        <span class="badge badge-info">Angular :4200</span>
        <span class="badge badge-info">Spring Boot :8080</span>
        <span class="badge badge-info">PostgreSQL</span>
      </div>
    </div>

    ${buildKpiCards()}

    <div class="actions-bar">
      <a class="btn-primary" href="relatorio-playwright.html">▶ Relatório Playwright Interativo</a>
      <a class="btn-outline" href="index.html">📋 Índice de Documentação</a>
    </div>

    <div class="cv-card">
      <div class="doc-content">${bodyHtml}</div>
    </div>

    ${buildScreenshotGallery('../Evidências - testes/')}
    ${buildVideoList('../Evidências - testes/')}`;

  const html = buildHtml({ filename, pageTitle: 'Evidências de Testes', tipo, badge, bodyContent, isIndex: false });
  fs.writeFileSync(outPath, html, 'utf8');
  return { base, filename, title, tipo, badge, cor, navLabel: navLabel(base) };
}

function buildPlaywrightPortal(outPath) {
  const bodyContent = `
    <div class="doc-title-card">
      <h1>Relatório Playwright — Execução E2E</h1>
      <div class="doc-meta">
        <span>📅 09/06/2026</span>
        <span>🧪 19 testes · 18 passou · 1 falhou</span>
      </div>
    </div>
    <div class="actions-bar">
      <a class="btn-outline" href="EVIDENCIAS_TESTES_CreditVision.html">← Voltar ao Resumo</a>
      <a class="btn-outline" href="../Evidências - testes/report/index.html" target="_blank">Abrir em nova aba</a>
    </div>
    <div class="cv-card" style="padding:0">
      <div class="playwright-frame-wrap">
        <iframe src="../Evidências - testes/report/index.html" title="Relatório Playwright"></iframe>
      </div>
    </div>`;

  const html = buildHtml({
    filename: 'relatorio-playwright.html',
    pageTitle: 'Relatório Playwright',
    tipo: 'EVIDÊNCIAS',
    badge: 'badge-evidencia',
    bodyContent,
    isIndex: false,
  });
  fs.writeFileSync(outPath, html, 'utf8');
}

// ── Processa Markdown ─────────────────────────────────────────────────────────
function processMd(srcPath, outPath, filename) {
  const raw  = fs.readFileSync(srcPath, 'utf8');
  const base = path.basename(srcPath, '.md');
  const { tipo, badge, cor } = getLabel(base);
  const title = extractTitle(raw) || base;
  const date  = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  const bodyHtml = marked(raw);

  const bodyContent = `
    <div class="doc-title-card">
      <h1>${title}</h1>
      <div class="doc-meta">
        <span>📅 ${date}</span>
        <span>📄 ${path.basename(srcPath)}</span>
        <span>🏷️ ${tipo}</span>
      </div>
    </div>
    <div class="cv-card">
      <div class="doc-content">${bodyHtml}</div>
    </div>`;

  const html = buildHtml({ filename, pageTitle: navLabel(base), tipo, badge, bodyContent, isIndex: false });
  fs.writeFileSync(outPath, html, 'utf8');

  return { base, filename, title, tipo, badge, cor, navLabel: navLabel(base) };
}

// ── Processa SQL ──────────────────────────────────────────────────────────────
function processSql(srcPath, outPath, filename) {
  const raw  = fs.readFileSync(srcPath, 'utf8');
  const base = path.basename(srcPath, '.sql');
  const { tipo, badge, cor } = getLabel(base);
  const title   = 'DataForge — Massa de Dados CreditVision MVP';
  const date    = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  const hl      = hljs.highlight(raw, { language: 'sql' }).value;

  const bodyContent = `
    <div class="doc-title-card">
      <h1>${title}</h1>
      <div class="doc-meta">
        <span>📅 ${date}</span>
        <span>📄 ${path.basename(srcPath)}</span>
        <span>🏷️ ${tipo}</span>
      </div>
    </div>
    <div class="cv-card">
      <p class="section-title">🗄️ Script SQL — PostgreSQL 16</p>
      <div class="doc-content">
        <pre><code class="hljs language-sql">${hl}</code></pre>
      </div>
    </div>`;

  const html = buildHtml({ filename, pageTitle: 'DataForge · SQL', tipo, badge, bodyContent, isIndex: false });
  fs.writeFileSync(outPath, html, 'utf8');

  return { base, filename, title, tipo, badge, cor, navLabel: navLabel(base) };
}

// ── Índice ────────────────────────────────────────────────────────────────────
function buildIndex(docs) {
  const groupOrder = [
    { label: 'ÉPICO',               filter: d => d.tipo === 'ÉPICO' },
    { label: 'FEATURES',            filter: d => d.tipo.startsWith('FEATURE') },
    { label: 'USER STORY — BACKEND',filter: d => d.tipo.includes('BACKEND') },
    { label: 'USER STORY — FRONTEND',filter: d => d.tipo.includes('FRONTEND') },
    { label: 'QUALIDADE & DADOS',   filter: d => ['GHERKIN / BDD','SQL / MASSA','EVIDÊNCIAS'].includes(d.tipo) },
  ];

  const date = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

  let groups = '';
  for (const g of groupOrder) {
    const items = docs.filter(g.filter);
    if (!items.length) continue;
    const cor = items[0].cor;

    const links = items.map(d => `
      <a class="doc-link" href="${d.filename}">
        <div class="doc-link-icon" style="background:${d.cor}14;color:${d.cor}">${iconFor(d.tipo)}</div>
        <div class="doc-link-text">
          <span class="doc-link-title">${d.title}</span>
          <span class="doc-link-meta">${d.filename}</span>
        </div>
        <div class="doc-link-badge">
          <span class="badge ${d.badge}">${d.tipo}</span>
        </div>
      </a>`).join('');

    groups += `
    <div class="group">
      <div class="group-header" style="border-left-color:${cor}">
        <span class="group-badge" style="background:${cor}">${g.label}</span>
        <span class="group-count">${items.length} documento${items.length > 1 ? 's' : ''}</span>
      </div>
      <div class="doc-list">${links}</div>
    </div>`;
  }

  const bodyContent = `
    <div class="index-hero">
      <h1>📋 Documentação CreditVision</h1>
      <p>Épico · Features · User Stories · BDD · Massa de Dados · Evidências · Engenharia Reversa As-Is</p>
      <div class="stats-bar">
        <div class="stat"><div class="stat-n">${docs.length}</div><div class="stat-lb">Documentos</div></div>
        <div class="stat"><div class="stat-n">${ARCHITECTURE_ITEMS.length}</div><div class="stat-lb">Artefatos As-Is</div></div>
        <div class="stat"><div class="stat-n">3</div><div class="stat-lb">Features</div></div>
        <div class="stat"><div class="stat-n">22</div><div class="stat-lb">Cenários BDD</div></div>
        <div class="stat"><div class="stat-n">MVP</div><div class="stat-lb">Release 1.0</div></div>
      </div>
    </div>
    ${groups}
    <div class="group" id="visualizador-dependencias">
      <div class="group-header" style="border-left-color:#374151">
        <span class="group-badge" style="background:#374151">REFERÊNCIA VISUAL</span>
        <span class="group-count">Análise de dependências</span>
      </div>
      <div class="cv-card doc-figure">
        <p class="section-title">🔗 Visualizador de Dependências</p>
        <img src="assets/visualizador-dependencias-as400.png" alt="Visualizador de Dependências — impacto do programa e grafo de dependências" loading="lazy">
        <figcaption>Exemplo de análise de impacto (programa CBPRMLC): painel de objetos impactados, tabelas, arquivos e grafo de dependências entre componentes legacy.</figcaption>
      </div>
    </div>
    ${archIndexGroup()}`;

  return buildHtml({
    filename: 'index.html',
    pageTitle: 'Índice de Documentação',
    tipo: 'DOCUMENTAÇÃO',
    badge: 'badge-info',
    bodyContent,
    isIndex: true,
  });
}

// ── Main ──────────────────────────────────────────────────────────────────────
console.log('\n🚀 CreditVision — Conversor de Documentos\n');
syncAssets();
fs.mkdirSync(OUT_DIR, { recursive: true });

const docs = [];

// Pasta raiz
for (const f of fs.readdirSync(DOCS_DIR)) {
  const src = path.join(DOCS_DIR, f);
  if (!fs.statSync(src).isFile()) continue;
  if (f.endsWith('.md')) {
    const out  = path.join(OUT_DIR, f.replace('.md',  '.html'));
    docs.push(processMd(src, out, f.replace('.md', '.html')));
    console.log(`  ✅ ${f}`);
  } else if (f.endsWith('.sql')) {
    const out  = path.join(OUT_DIR, f.replace('.sql', '.html'));
    docs.push(processSql(src, out, f.replace('.sql', '.html')));
    console.log(`  ✅ ${f}`);
  }
}

// Subpasta Evidências
const evidDir = path.join(DOCS_DIR, 'Evidências - testes');
if (fs.existsSync(evidDir)) {
  for (const f of fs.readdirSync(evidDir)) {
    if (!f.endsWith('.md')) continue;
    const src = path.join(evidDir, f);
    const out = path.join(OUT_DIR, f.replace('.md', '.html'));
    const fn = f.replace('.md', '.html');
    const info = f.startsWith('EVIDENCIAS_')
      ? processEvidencias(src, out, fn)
      : processMd(src, out, fn);
    docs.push(info);
    console.log(`  ✅ Evidências/${f}`);
  }
}

// Popula ALL_DOCS para o nav
ALL_DOCS = docs;

// Regera todos com nav completo
console.log('\n  🔄 Regerando com sidebar completo...');
for (const f of fs.readdirSync(DOCS_DIR)) {
  const src = path.join(DOCS_DIR, f);
  if (!fs.statSync(src).isFile()) continue;
  if (f.endsWith('.md')) {
    const out = path.join(OUT_DIR, f.replace('.md', '.html'));
    processMd(src, out, f.replace('.md', '.html'));
  } else if (f.endsWith('.sql')) {
    const out = path.join(OUT_DIR, f.replace('.sql', '.html'));
    processSql(src, out, f.replace('.sql', '.html'));
  }
}
const evidDir2 = path.join(DOCS_DIR, 'Evidências - testes');
if (fs.existsSync(evidDir2)) {
  for (const f of fs.readdirSync(evidDir2)) {
    if (!f.endsWith('.md')) continue;
    const src = path.join(evidDir2, f);
    const out = path.join(OUT_DIR, f.replace('.md', '.html'));
    const fn = f.replace('.md', '.html');
    if (f.startsWith('EVIDENCIAS_')) processEvidencias(src, out, fn);
    else processMd(src, out, fn);
  }
}

// Portal Playwright com identidade CreditVision
buildPlaywrightPortal(path.join(OUT_DIR, 'relatorio-playwright.html'));
console.log('  ✅ relatorio-playwright.html (portal Playwright)');

// Index
const indexHtml = buildIndex(docs);
fs.writeFileSync(path.join(OUT_DIR, 'index.html'), indexHtml, 'utf8');

console.log(`\n  📋 index.html criado com ${docs.length} documentos`);
console.log(`\n✨ Pronto! Abra: ${OUT_DIR}\\index.html\n`);
