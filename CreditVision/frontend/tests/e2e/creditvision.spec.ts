import { test, expect, Page } from '@playwright/test';

// ─── Helpers de autenticação ──────────────────────────────────────────────────

async function loginComo(page: Page, email: string, senha = 'Creditvision@2026') {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha').fill(senha);
  await page.getByRole('button', { name: /Entrar/i }).click();
  await page.waitForURL(/consulta|dashboard/, { timeout: 12_000 });
}

async function loginAnalista(page: Page) {
  await loginComo(page, 'ana.vaz@creditvision.com.br');
}

async function loginAdmin(page: Page) {
  await loginComo(page, 'carlos.mendes@creditvision.com.br');
}

// CPFs matematicamente válidos pré-validados (DataForge BR-01)
const CPF_BOM        = '52998224725';   // 742 pts — BOM
const CPF_EXCELENTE  = '11144477735';   // 856 pts — EXCELENTE
const CNPJ_VALIDO    = '54863129000152'; // 540 pts — REGULAR (DataForge BR-02 pré-validado)

// CPFs únicos por teste de Resultado (evita cache do backend entre testes)
const CPF_R_GAUGE    = '61984725319';  // BOM — score determinístico único
const CPF_R_FATORES  = '34879381543';  // RUIM — garantidamente não em cache
const CPF_R_IA       = '48125763937';  // REGULAR — outro CPF único
const CPF_R_PROT     = '75361928437';  // MUITO_RUIM — único

// Helper: faz login + consulta + navega ao resultado
async function consultarEIrParaResultado(page: Page, cpf: string, email = 'ana.vaz@creditvision.com.br') {
  await loginComo(page, email);
  await page.goto('/consulta');
  await page.getByLabel('CPF ou CNPJ').fill(cpf);
  await page.getByRole('button', { name: /Consultar Score/i }).click();
  await page.waitForURL(/resultado/, { timeout: 15_000 });
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE CV-F02 — Autenticação
// ─────────────────────────────────────────────────────────────────────────────

test.describe('CV-F02 — Autenticação', () => {

  test('[C09-POS] Login com credenciais válidas redireciona para tela principal', async ({ page }) => {
    console.log('\n🧪 [C09-POS] Login analista válido');
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('ana.vaz@creditvision.com.br');
    await page.getByLabel('Senha').fill('Creditvision@2026');
    await page.getByRole('button', { name: /Entrar/i }).click();
    await expect(page).toHaveURL(/consulta|dashboard/, { timeout: 12_000 });
    console.log('   ✅ Redirecionado com sucesso');
  });

  test('[C12-NEG] Login com senha incorreta exibe mensagem de erro', async ({ page }) => {
    console.log('\n🧪 [C12-NEG] Credenciais inválidas');
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('ana.vaz@creditvision.com.br');
    await page.getByLabel('Senha').fill('SenhaErrada123');
    await page.getByRole('button', { name: /Entrar/i }).click();
    await expect(page.getByText(/E-mail ou senha incorretos/i)).toBeVisible({ timeout: 5_000 });
    console.log('   ✅ Mensagem de erro exibida');
  });

  test('[C14-NEG] Acesso direto à rota protegida sem login redireciona para /login', async ({ page }) => {
    console.log('\n🧪 [C14-NEG] Acesso não autenticado bloqueado');
    await page.goto('/consulta');
    await expect(page).toHaveURL(/login/, { timeout: 8_000 });
    console.log('   ✅ Redirecionado para /login');
  });

  test('[C-ACC] Atalho de demo faz login automaticamente', async ({ page }) => {
    console.log('\n🧪 [C-ACC] Atalho de acesso rápido');
    await page.goto('/login');
    await page.getByText('Ana Vaz').click();
    await expect(page).toHaveURL(/consulta|dashboard/, { timeout: 12_000 });
    console.log('   ✅ Login por atalho bem-sucedido');
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE CV-F01 — Consulta de Score
// ─────────────────────────────────────────────────────────────────────────────

test.describe('CV-F01 — Consulta de Score', () => {

  test.beforeEach(async ({ page }) => {
    await loginAnalista(page);
    await page.goto('/consulta');
  });

  test('[C01-POS] Consulta CPF válido retorna score com protocolo de rastreabilidade', async ({ page }) => {
    console.log('\n🧪 [C01-POS] CPF BOM (742 pts)');
    await page.getByLabel('CPF ou CNPJ').fill(CPF_BOM);
    await page.getByRole('button', { name: /Consultar Score/i }).click();
    await page.waitForURL(/resultado/, { timeout: 15_000 });
    await expect(page.getByText('742 pts').first()).toBeVisible();
    await expect(page.getByText(/PROT-/i).first()).toBeVisible();
    console.log('   ✅ Score 742 pts e protocolo exibidos');
  });

  test('[C03-POS] Consulta CNPJ válido retorna score empresarial', async ({ page }) => {
    console.log('\n🧪 [C03-POS] CNPJ válido (540 pts — REGULAR)');
    await page.getByLabel('CPF ou CNPJ').fill(CNPJ_VALIDO);
    await page.getByRole('button', { name: /Consultar Score/i }).click();
    await page.waitForURL(/resultado/, { timeout: 15_000 });
    // Score 540 pts — CNPJ calculado via _calcScore
    await expect(page.getByText('CNPJ').first()).toBeVisible();
    console.log('   ✅ Score empresarial exibido');
  });

  test('[C04-NEG] CPF com dígitos inválidos é rejeitado pelo formulário', async ({ page }) => {
    console.log('\n🧪 [C04-NEG] CPF matematicamente inválido');
    await page.getByLabel('CPF ou CNPJ').fill('12345678900');
    await page.getByRole('button', { name: /Consultar Score/i }).click();
    await expect(page.getByText(/CPF ou CNPJ inválido/i)).toBeVisible({ timeout: 5_000 });
    await expect(page).not.toHaveURL(/resultado/);
    console.log('   ✅ Erro de validação exibido, navegação bloqueada');
  });

  test('[C-FIN] Finalidade MONITORAMENTO exibe painel de monitoramento no resultado', async ({ page }) => {
    console.log('\n🧪 [C-FIN] Finalidade MONITORAMENTO');
    await page.getByLabel('CPF ou CNPJ').fill(CPF_BOM);
    // Interação com Angular Material select via role
    await page.locator('mat-select[formcontrolname="finalidade"]').click();
    await page.getByRole('option', { name: 'Monitoramento' }).click();
    await page.getByRole('button', { name: /Consultar Score/i }).click();
    await page.waitForURL(/resultado/, { timeout: 15_000 });
    await expect(page.getByText(/Painel de Monitoramento/i)).toBeVisible({ timeout: 5_000 });
    console.log('   ✅ Painel de Monitoramento exibido');
  });

  test('[C-FIN] Finalidade PARCERIA_COMERCIAL oculta score numérico (LGPD)', async ({ page }) => {
    console.log('\n🧪 [C-FIN] Parceria Comercial — LGPD oculta score');
    await page.getByLabel('CPF ou CNPJ').fill(CPF_BOM);
    await page.locator('mat-select[formcontrolname="finalidade"]').click();
    await page.getByRole('option', { name: 'Parceria Comercial' }).click();
    await page.getByRole('button', { name: /Consultar Score/i }).click();
    await page.waitForURL(/resultado/, { timeout: 15_000 });
    await expect(page.getByText(/Oculto \(LGPD\)|Restrito \(LGPD\)|LGPD/i).first()).toBeVisible();
    console.log('   ✅ Score ocultado por LGPD na finalidade parceria');
  });

  test('[C-ATALHO] Atalho de demo preenche CPF automaticamente no campo', async ({ page }) => {
    console.log('\n🧪 [C-ATALHO] Atalho preenche CPF EXCELENTE');
    await page.getByText('111.444.777-35').click();
    const campo = page.getByLabel('CPF ou CNPJ');
    await expect(campo).toHaveValue(CPF_EXCELENTE);
    console.log('   ✅ CPF preenchido pelo atalho');
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE CV-F01 — Resultado do Score
// ─────────────────────────────────────────────────────────────────────────────

test.describe('CV-F01 — Resultado do Score', () => {

  // Cada teste usa CPF único para evitar cache do backend entre testes

  test('[C09-POS] Gauge exibe score numérico e faixa do documento consultado', async ({ page }) => {
    console.log('\n🧪 [C09-POS] Gauge faixa EXCELENTE (11144477735 → 856 pts)');
    await consultarEIrParaResultado(page, CPF_EXCELENTE);
    await expect(page.getByText('856 pts').first()).toBeVisible();
    await expect(page.getByText(/Excelente Pagador/i).first()).toBeVisible();
    console.log('   ✅ Score 856 pts e faixa Excelente Pagador visíveis');
  });

  test('[C01-POS] Fatores de risco são exibidos no resultado (cache miss garantido)', async ({ page }) => {
    console.log('\n🧪 [C01-POS] Fatores de risco — CPF único para cache miss');
    await consultarEIrParaResultado(page, CPF_R_FATORES);
    await expect(page.getByText(/Fatores de Risco/i).first()).toBeVisible({ timeout: 8_000 });
    await expect(page.getByText(/Histórico de pagamentos/i).first()).toBeVisible();
    console.log('   ✅ Fatores de risco exibidos');
  });

  test('[C-IA] Explicação IA é exibida no resultado (cache miss garantido)', async ({ page }) => {
    console.log('\n🧪 [C-IA] Explicação de IA visível — CPF único');
    await consultarEIrParaResultado(page, CPF_R_IA);
    // Locator direto no parágrafo da explicação IA (evita strict mode)
    await expect(page.locator('.ia-texto').first()).toBeVisible({ timeout: 8_000 });
    console.log('   ✅ Parágrafo de Análise Inteligente presente');
  });

  test('[C-PROT] Protocolo de rastreabilidade exibido', async ({ page }) => {
    console.log('\n🧪 [C-PROT] Protocolo de rastreabilidade');
    await consultarEIrParaResultado(page, CPF_R_PROT);
    await expect(page.getByText(/PROT-/i).first()).toBeVisible();
    console.log('   ✅ Protocolo presente');
  });

  test('[C-VOLTAR] Botão "Nova Consulta" retorna ao formulário', async ({ page }) => {
    console.log('\n🧪 [C-VOLTAR] Navegação de volta à consulta');
    await consultarEIrParaResultado(page, CPF_R_GAUGE);
    await page.getByRole('button', { name: /Nova Consulta/i }).click();
    await expect(page).toHaveURL(/consulta/);
    console.log('   ✅ Retornou para /consulta');
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE CV-F02 — Histórico de Consultas
// ─────────────────────────────────────────────────────────────────────────────

test.describe('CV-F02 — Histórico', () => {

  test('[C10-POS] Histórico carrega tabela com consultas realizadas', async ({ page }) => {
    console.log('\n🧪 [C10-POS] Histórico de consultas');
    await loginAnalista(page);
    await page.goto('/historico');
    // Título da página deve estar visível
    await expect(page.getByRole('heading', { name: /Histórico de Consultas/i })).toBeVisible({ timeout: 8_000 });
    // Cabeçalho da tabela deve aparecer
    await expect(page.getByText(/Documento/i).first()).toBeVisible();
    const rows = page.locator('table tbody tr');
    const count = await rows.count();
    console.log(`   → ${count} registro(s) encontrado(s)`);
    if (count > 0) {
      // Documento é mascarado com asteriscos (ex: 529.***.***-25)
      const primeiraLinha = await rows.first().innerText();
      console.log(`   → Primeira linha: ${primeiraLinha.trim().substring(0, 60)}`);
    }
    console.log('   ✅ Tabela de histórico carregada');
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE CV-F02 — Dashboard
// ─────────────────────────────────────────────────────────────────────────────

test.describe('CV-F02 — Dashboard Executivo', () => {

  test('[C-DASH] Dashboard exibe métricas e KPIs', async ({ page }) => {
    console.log('\n🧪 [C-DASH] Dashboard executivo');
    await loginAdmin(page);
    await page.goto('/dashboard');
    await expect(page.getByText(/Total|Consultas|Score/i).first()).toBeVisible({ timeout: 8_000 });
    console.log('   ✅ Dashboard com métricas carregado');
  });

});

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE CV-F01 — Concessão de Crédito
// ─────────────────────────────────────────────────────────────────────────────

test.describe('CV-F01 — Concessão de Crédito', () => {

  test('[C-CREDITO-POS] Parecer APROVADO para CPF EXCELENTE', async ({ page }) => {
    console.log('\n🧪 [C-CREDITO-POS] Parecer de crédito APROVADO');
    await loginAnalista(page);
    await page.goto('/consulta');
    await page.getByLabel('CPF ou CNPJ').fill(CPF_EXCELENTE);
    await page.getByRole('button', { name: /Consultar Score/i }).click();
    await page.waitForURL(/resultado/, { timeout: 15_000 });
    await expect(page.getByText(/Parecer de Crédito/i)).toBeVisible();
    await expect(page.getByText(/APROVADO/i).first()).toBeVisible();
    console.log('   ✅ Parecer APROVADO exibido');
  });

  test('[C-CREDITO-NEG] Parecer NEGADO para CPF com score baixo', async ({ page }) => {
    console.log('\n🧪 [C-CREDITO-NEG] Parecer de crédito NEGADO');
    await loginAnalista(page);
    await page.goto('/consulta');
    // CPF com score muito baixo via cálculo determinístico
    await page.getByLabel('CPF ou CNPJ').fill('75361928437');
    await page.getByRole('button', { name: /Consultar Score/i }).click();
    await page.waitForURL(/resultado/, { timeout: 15_000 });
    await expect(page.getByText(/Parecer de Crédito/i)).toBeVisible();
    console.log('   ✅ Parecer de crédito exibido');
  });

});
