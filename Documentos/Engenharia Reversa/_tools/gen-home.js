'use strict';
const fs = require('fs');
const path = require('path');
const { buildShell, NAV_ITEMS } = require('./theme');

const OUT = path.join(__dirname, '..', 'architecture');

const artifacts = NAV_ITEMS.filter(a => a.file !== 'Home.html');

const links = artifacts.map(a => `
      <a class="doc-link" href="${a.file}" data-preview="${a.file}">
        <div class="doc-link-icon">${a.icon}</div>
        <div class="doc-link-text">
          <span class="doc-link-title">${a.label}</span>
          <span class="doc-link-meta">${a.desc}</span>
        </div>
        <div class="doc-link-badge"><span class="badge badge-arch">AS-IS / C4</span></div>
      </a>`).join('');

const previewOpts = artifacts.map(a => `<option value="${a.file}">${a.label}</option>`).join('');

const body = `
<div class="index-hero">
  <h1>📐 Engenharia Reversa — CreditVision As-Is</h1>
  <p>Documentação arquitetural gerada por engenharia reversa do código-fonte. C4 Model L1–L4, ER, fluxos, infraestrutura e ADRs.</p>
  <div class="stats-bar">
    <div class="stat"><div class="stat-n">6</div><div class="stat-lb">Módulos</div></div>
    <div class="stat"><div class="stat-n">4</div><div class="stat-lb">Entidades</div></div>
    <div class="stat"><div class="stat-n">5</div><div class="stat-lb">Telas</div></div>
    <div class="stat"><div class="stat-n">3</div><div class="stat-lb">ADRs</div></div>
    <div class="stat"><div class="stat-n">${artifacts.length + 1}</div><div class="stat-lb">Artefatos</div></div>
  </div>
</div>
<div class="group">
  <div class="group-header"><span class="group-badge">ARTEFATOS AS-IS</span><span class="group-count">${artifacts.length} documentos</span></div>
  <div class="doc-list">${links}</div>
</div>
<div class="cv-card" style="margin-top:8px">
  <p class="section-title">👁 Preview Interativo</p>
  <div class="preview-box">
    <div class="preview-toolbar"><label style="color:var(--cv-text-muted);font-size:13px">Diagrama:</label>
      <select id="previewSel">${previewOpts}</select>
    </div>
    <iframe id="previewFrame" src="${artifacts[0].file}" title="Preview"></iframe>
  </div>
</div>
<div class="cv-card doc-figure" style="margin-top:8px">
  <p class="section-title">🔗 Visualizador de Dependências</p>
  <img src="../../HTML/assets/visualizador-dependencias-as400.png" alt="Visualizador de Dependências" loading="lazy">
  <figcaption>Referência visual — análise de impacto e grafo de dependências entre programas, tabelas e arquivos legacy.</figcaption>
</div>
<script>
const sel=document.getElementById('previewSel'),frame=document.getElementById('previewFrame');
sel.addEventListener('change',()=>frame.src=sel.value);
document.querySelectorAll('.doc-link[data-preview]').forEach(c=>c.addEventListener('click',()=>{sel.value=c.dataset.preview}));
</script>`;

const html = buildShell({
  pageTitle: 'Hub Engenharia Reversa',
  activeFile: 'Home.html',
  depth: 0,
  bodyContent: body,
});

fs.writeFileSync(path.join(OUT, 'Home.html'), html, 'utf8');
console.log('✓ Home.html gerado');
