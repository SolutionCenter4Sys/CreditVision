'use strict';
const fs = require('fs');
const path = require('path');
const { page } = require('./theme');

const OUT = path.join(__dirname, '..', 'architecture', 'diagrams');
fs.mkdirSync(OUT, { recursive: true });

const stages = [
  { n: 1, nome: 'Descoberta', kpi: 'Lead time descoberta ↓', agente: 'Visionário' },
  { n: 2, nome: 'Exploração', kpi: 'Acurácia estimativa ↑', agente: 'Explorer' },
  { n: 3, nome: 'UX/UI', kpi: 'UX Score ↑', agente: 'Pixel' },
  { n: 4, nome: 'Arquitetura', kpi: 'Assertividade pós-review ↑', agente: 'Atlas' },
  { n: 5, nome: 'Refinamento', kpi: 'Cycle time DoR → Build ↓', agente: 'US Writers', loop: '← Etapa 12' },
  { n: 6, nome: 'Cenários & Massa', kpi: 'Cobertura cenários ↑', agente: 'Mosaico' },
  { n: 7, nome: 'Codificação', kpi: 'Lead time codificação ↓', agente: 'Kernel' },
  { n: 8, nome: 'Code Review', kpi: 'Achados self-healing ↑', agente: 'Argos' },
  { n: 9, nome: 'Testes & QA', kpi: 'Defect escape rate ↓', agente: 'Inspetor', warn: true },
  { n: 10, nome: 'Build & CI/CD', kpi: 'Lead time entrega ↓', agente: 'Catalisador' },
  { n: 11, nome: 'Homologação', kpi: 'Change Failure Rate ↓', agente: 'Apollo' },
  { n: 12, nome: 'Operação', kpi: 'Bugs funcionais que passam liso ↓', agente: 'Sherlock', warn: true, loop: '→ Etapa 5' },
];

const timeline = stages.map(s => {
  const border = s.warn ? 'border-color:var(--cv-header-bg);background:#FFF8F8' : 'border-color:var(--cv-border);background:#fff';
  const loop = s.loop ? `<div style="font-size:10px;color:var(--cv-accent-green);margin-top:6px;font-weight:700">${s.loop}</div>` : '';
  return `<div class="card" style="${border};padding:14px;min-width:140px;flex:1 1 140px">
    <div style="font-size:10px;font-weight:800;color:var(--cv-header-bg)">ETAPA ${s.n}</div>
    <div style="font-weight:700;font-size:12px;margin:4px 0">${s.nome}</div>
    <div style="font-size:10px;color:var(--cv-text-muted)">⬡ ${s.agente}</div>
    <div style="font-size:11px;margin-top:8px;padding-top:8px;border-top:1px solid var(--cv-border);font-weight:600">${s.kpi}</div>
    ${loop}
  </div>`;
}).join('');

const html = page('Leadtime Fluxo — Pipeline Solution Center', `
<div class="doc-title-card">
  <h1>Leadtime Fluxo — Pipeline Solution Center</h1>
  <div class="doc-meta"><span>⏱ Métricas de lead time por etapa</span><span>↺ Retroalimentação operação → refinamento</span></div>
</div>

<div class="cv-card">
  <p class="section-title">Pipeline executivo (12 etapas)</p>
  <p style="color:var(--cv-text-muted);font-size:13px;margin-bottom:16px">
    Cada etapa possui <strong>1 indicador principal</strong>. Etapas em destaque vermelho concentram risco de
    <strong>bugs funcionais que passam liso</strong> — defeitos que escapam da QA e só aparecem em operação ou homologação tardia.
  </p>
  <div style="display:flex;flex-wrap:wrap;gap:10px">${timeline}</div>
</div>

<div class="grid2">
  <div class="card" style="border-left:4px solid var(--cv-header-bg)">
    <h3>🚨 KPI — Bugs funcionais que passam liso</h3>
    <p>Indicador da <strong>Etapa 12 (Operação)</strong>. Mede defeitos funcionais não capturados nas etapas 9–11 que chegam ao usuário final ou ao monitoramento de negócio.</p>
    <p style="margin-top:8px"><span class="badge badge-alerta">Meta: ↓ reduzir</span> <span class="badge badge-info">Retroalimenta Etapa 5</span></p>
  </div>
  <div class="card" style="border-left:4px solid var(--cv-accent-green)">
    <h3>⏱ Lead times no fluxo</h3>
    <ul style="padding-left:18px;margin-top:8px;font-size:13px;color:var(--cv-text-muted)">
      <li>Etapa 1 — Lead time de descoberta</li>
      <li>Etapa 5 — Cycle time DoR → Build CI/CD</li>
      <li>Etapa 7 — Lead time de codificação</li>
      <li>Etapa 10 — Lead time de entrega (commit → build)</li>
    </ul>
  </div>
</div>

<div class="cv-card" style="border-left:4px solid var(--cv-header-bg)">
  <p class="section-title">📌 Caso CreditVision — bug que passou liso</p>
  <table>
    <tr><th>Item</th><th>Detalhe</th></tr>
    <tr><td>Cenário BDD</td><td><code>C-IA</code> — Explicação IA exibida no resultado</td></tr>
    <tr><td>Sintoma</td><td>Card "Análise Inteligente" vazio no frontend com backend Java real</td></tr>
    <tr><td>Causa-raiz</td><td><code>ScoreJpaAdapter.toModel()</code> descartava <code>explicacaoIA</code> ao persistir</td></tr>
    <tr><td>Etapa de escape</td><td>QA E2E (Etapa 9) — 18/19 passaram; bug só visível no cenário C-IA</td></tr>
    <tr><td>Correção</td><td><code>toModelEnriquecido()</code> preserva explicacaoIA e fatoresRisco</td></tr>
    <tr><td>Lição</td><td>Defect escape rate ↓ exige cobertura de persistência + round-trip DB, não só UI mock</td></tr>
  </table>
</div>

<div class="cv-card">
  <p class="section-title">↺ Loops de retroalimentação</p>
  <div class="grid3">
    <div class="card"><h3>Operação → Refinamento</h3><p>Etapa 12 retroalimenta Etapa 5 com causa-raiz e aprendizado (JIRA).</p></div>
    <div class="card"><h3>QA ↔ Codificação</h3><p>Etapas 7–9 em self-healing até cenários Gherkin verdes.</p></div>
    <div class="card"><h3>Homologação → Exploração</h3><p>Etapa 11 retroalimenta Etapa 2 (estimativas e priorização).</p></div>
  </div>
</div>`, {
  activeFile: 'diagrams/Leadtime_Fluxo.html',
  depth: 1,
});

fs.writeFileSync(path.join(OUT, 'Leadtime_Fluxo.html'), html, 'utf8');
console.log('✓ Leadtime_Fluxo.html gerado');
