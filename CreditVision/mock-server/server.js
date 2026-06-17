/**
 * CreditVision — Mock Backend Server
 * Simula todos os endpoints do Spring Boot sem precisar de Java/Docker.
 * Roda em http://localhost:8080
 */

const express = require('express');
const cors    = require('cors');
const app     = express();
const db      = require('./db');

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// Flag de saúde do banco
let dbOk = false;

// Testa conexão ao iniciar
db.pool.connect()
  .then(client => { client.release(); dbOk = true; console.log(`[DB] SQLite conectado com sucesso → ${db.DB_PATH}`); })
  .catch(err  => { console.warn(`[DB] SQLite indisponível: ${err.message}. Usando modo in-memory.`); });

// ─────────────────────────────────────────────
// DADOS DE MOCK
// ─────────────────────────────────────────────

const USUARIOS = {
  'ana.vaz@creditvision.com.br':       { id: 'b1000000-0002', nome: 'Ana Vaz',      perfil: 'ANALISTA', ativo: true },
  'carlos.mendes@creditvision.com.br': { id: 'b1000000-0001', nome: 'Carlos Mendes',perfil: 'ADMIN',    ativo: true },
  'pedro.lima@creditvision.com.br':    { id: 'b1000000-0003', nome: 'Pedro Lima',   perfil: 'CONSULTA', ativo: true },
  'marcos.bernardes@creditvision.com.br': { id: 'b1000000-0004', nome: 'Marcos Bernardes', perfil: 'ANALISTA', ativo: false },
};

const SENHA_VALIDA = 'Creditvision@2026';

// CPFs roteirizados (sem máscara)
const SCORES_FIXOS = {
  '52998224725':  { score: 742, faixa: 'BOM'       },
  '11144477735':  { score: 856, faixa: 'EXCELENTE'  },
  '01193467890':  { score: 512, faixa: 'REGULAR'    },
  '98765432100':  { score: 380, faixa: 'MUITO_RUIM' },
  '33200574000104': { score: 620, faixa: 'REGULAR'  },
  '45543915000187': { score: 780, faixa: 'BOM'      },
};

const FAIXA_CONFIG = {
  EXCELENTE:  { corFaixa: 'VERDE_ESCURO', recomendacao: 'Crédito aprovado sem restrições.' },
  BOM:        { corFaixa: 'VERDE',        recomendacao: 'Risco baixo. Crédito recomendado com análise padrão.' },
  REGULAR:    { corFaixa: 'AMARELO',      recomendacao: 'Risco moderado. Solicite garantias ou documentação complementar.' },
  RUIM:       { corFaixa: 'LARANJA',      recomendacao: 'Risco alto. Crédito não recomendado para valores elevados.' },
  MUITO_RUIM: { corFaixa: 'VERMELHO',     recomendacao: 'Crédito negado. Documento com restrições significativas.' },
};

// Histórico em memória
const historico = [
  { protocolo:'PROT-DEMO-001', documentoMask:'529.***.***-25', tipoDocumento:'CPF', score:742, faixa:'BOM',       fromCache:false, finalidade:'CONCESSAO_CREDITO', dataConsulta: new Date(Date.now()-2*3600*1000).toISOString() },
  { protocolo:'PROT-DEMO-002', documentoMask:'111.***.***-98', tipoDocumento:'CPF', score:856, faixa:'EXCELENTE', fromCache:false, finalidade:'CONCESSAO_CREDITO', dataConsulta: new Date(Date.now()-4*3600*1000).toISOString() },
  { protocolo:'PROT-DEMO-003', documentoMask:'019.***.***-72', tipoDocumento:'CPF', score:512, faixa:'REGULAR',   fromCache:false, finalidade:'MONITORAMENTO',     dataConsulta: new Date(Date.now()-24*3600*1000).toISOString() },
  { protocolo:'PROT-DEMO-004', documentoMask:'987.***.***-00', tipoDocumento:'CPF', score:380, faixa:'MUITO_RUIM',fromCache:false, finalidade:'ANALISE_RISCO',     dataConsulta: new Date(Date.now()-48*3600*1000).toISOString() },
];

// Cache em memória
const cache = {};

// ─────────────────────────────────────────────
// FUNÇÕES AUXILIARES
// ─────────────────────────────────────────────

function mascarar(doc) {
  const d = doc.replace(/\D/g, '');
  if (d.length === 11) return `${d.slice(0,3)}.***.***-${d.slice(9)}`;
  if (d.length === 14) return `${d.slice(0,2)}.***.***/****-${d.slice(12)}`;
  return '***';
}

function calcularScore(doc) {
  const soma = doc.split('').reduce((acc, c) => acc + (isNaN(c) ? 0 : +c), 0);
  const tabela = [850, 760, 690, 620, 540, 450, 350];
  return tabela[soma % 7];
}

function fromScore(score) {
  if (score > 800) return 'EXCELENTE';
  if (score > 700) return 'BOM';
  if (score > 500) return 'REGULAR';
  if (score > 400) return 'RUIM';
  return 'MUITO_RUIM';
}

function gerarFatores(score) {
  return [
    { nome: 'Histórico de pagamentos',   impacto: score >= 700 ? 'ALTO' : score >= 500 ? 'MÉDIO' : 'BAIXO', peso: 35 },
    { nome: 'Nível de endividamento',    impacto: score >= 700 ? 'BAIXO': score >= 500 ? 'MÉDIO' : 'ALTO',  peso: 30 },
    { nome: 'Consultas recentes ao CPF', impacto: score >= 600 ? 'BAIXO': 'ALTO',                           peso: 15 },
    { nome: 'Tempo de relacionamento',   impacto: score >= 750 ? 'ALTO' : 'MÉDIO',                          peso: 20 },
  ];
}

// ─────────────────────────────────────────────
// ENRIQUECIMENTO POR FINALIDADE
// ─────────────────────────────────────────────

function enriquecerConcessao(resultado, score) {
  const limite = score >= 800 ? 50000 : score >= 700 ? 25000 : score >= 500 ? 8000 : score >= 400 ? 2000 : 0;
  const prazo  = score >= 800 ? 60 : score >= 700 ? 48 : score >= 500 ? 24 : score >= 400 ? 12 : 0;
  const taxa   = score >= 800 ? 1.2 : score >= 700 ? 1.8 : score >= 500 ? 3.5 : score >= 400 ? 6.9 : null;
  resultado.credito = {
    limiteAprovado:   limite,
    prazoMaximoMeses: prazo,
    taxaMensalSugerida: taxa,
    condicao: limite === 0 ? 'NEGADO' : score >= 700 ? 'APROVADO' : 'CONDICIONAL',
  };
}

function enriquecerMonitoramento(resultado, score, doc) {
  // Simula variação de score em relação a uma "consulta anterior"
  const seed       = doc.split('').reduce((a, c) => a + (+c || 0), 0);
  const delta      = (seed % 5 === 0) ? -45 : (seed % 3 === 0) ? +28 : (seed % 2 === 0) ? -12 : +7;
  const scoreAntes = Math.max(0, Math.min(1000, score - delta));
  resultado.monitoramento = {
    scoreAtual:    score,
    scoreAnterior: scoreAntes,
    variacao:      delta,
    tendencia:     delta > 0 ? 'MELHORA' : delta < 0 ? 'PIORA' : 'ESTAVEL',
    alertas: delta < -30 ? [
      { tipo: 'QUEDA_ACENTUADA', descricao: `Score caiu ${Math.abs(delta)} pontos desde a última verificação.`, severidade: 'ALTA' },
    ] : delta < 0 ? [
      { tipo: 'QUEDA_LEVE', descricao: `Pequena redução de ${Math.abs(delta)} pontos. Monitorar.`, severidade: 'MEDIA' },
    ] : [
      { tipo: 'EVOLUCAO_POSITIVA', descricao: `Score melhorou ${delta} pontos. Perfil em recuperação.`, severidade: 'INFO' },
    ],
    proximaVerificacao: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
  };
  // Monitoramento não expõe fatores individuais detalhados
  resultado.fatoresRisco = resultado.fatoresRisco.slice(0, 2);
}

function enriquecerParceriaComercial(resultado, score) {
  // Por LGPD, parceria comercial oculta o score exato — exibe apenas faixa e nível de risco
  resultado.lgpd = {
    scoreExibido: false,
    nota: 'Conforme LGPD Art. 12, o score numérico exato não é compartilhado para finalidade de parceria comercial.',
    nivelRisco: score >= 700 ? 'BAIXO' : score >= 500 ? 'MÉDIO' : 'ALTO',
    apto: score >= 600,
    parecerComercial: score >= 700
      ? 'Empresa/pessoa apta para estabelecer parceria comercial.'
      : score >= 500
      ? 'Parceria viável com cláusulas de garantia e revisão semestral.'
      : 'Parceria não recomendada no momento.',
  };
  // Mascara o score numérico (frontend vai verificar lgpd.scoreExibido)
  resultado.score     = null;
  // Reduz fatores (LGPD)
  resultado.fatoresRisco = [
    { nome: 'Capacidade de pagamento', impacto: score >= 700 ? 'ALTO' : 'BAIXO', peso: 60 },
    { nome: 'Regularidade fiscal',     impacto: score >= 600 ? 'ALTO' : 'BAIXO', peso: 40 },
  ];
}

function enriquecerAnaliseRisco(resultado, score, doc) {
  const seed = doc.split('').reduce((a, c) => a + (+c || 0), 0);
  resultado.analiseRisco = {
    protestos: score < 600 ? [
      { valor: ((seed * 137) % 9000 + 1000).toFixed(2), cartorio: 'Cartório de Protestos de SP', data: '2024-08-10' },
      ...(score < 450 ? [{ valor: ((seed * 91) % 5000 + 500).toFixed(2), cartorio: '1º Ofício de Notas - RJ', data: '2023-11-22' }] : []),
    ] : [],
    acoesJudiciais: {
      total:    score < 500 ? (seed % 4) + 1 : 0,
      ativas:   score < 450 ? (seed % 3) + 1 : 0,
      tipo:     score < 500 ? 'Execução de Título Extrajudicial' : null,
    },
    restricoesBancarias: score < 550 ? [
      { banco: 'Banco XYZ', tipo: 'Cheque sem Fundo', data: '2025-01-15' },
    ] : [],
    scorePonderado: Math.max(0, score - (score < 600 ? 40 : 0)),
    nivelRiscoGlobal: score >= 700 ? 'BAIXO' : score >= 500 ? 'MÉDIO' : score >= 350 ? 'ALTO' : 'CRÍTICO',
  };
  // Análise de risco expõe 6 fatores detalhados
  resultado.fatoresRisco = [
    { nome: 'Histórico de pagamentos',   impacto: score >= 700 ? 'ALTO' : score >= 500 ? 'MÉDIO' : 'BAIXO', peso: 30 },
    { nome: 'Nível de endividamento',    impacto: score >= 700 ? 'BAIXO': score >= 500 ? 'MÉDIO' : 'ALTO',  peso: 25 },
    { nome: 'Protestos e pendências',    impacto: score >= 600 ? 'BAIXO': score >= 450 ? 'MÉDIO' : 'ALTO',  peso: 20 },
    { nome: 'Ações judiciais ativas',    impacto: score >= 650 ? 'BAIXO': score >= 500 ? 'MÉDIO' : 'ALTO',  peso: 15 },
    { nome: 'Consultas recentes',        impacto: score >= 600 ? 'BAIXO': 'ALTO',                           peso: 6  },
    { nome: 'Tempo de relacionamento',   impacto: score >= 750 ? 'ALTO' : 'MÉDIO',                          peso: 4  },
  ];
}

function gerarExplicacaoIA(score, faixa, finalidade, fatores) {
  const nome = faixa === 'EXCELENTE' ? 'excelente' : faixa === 'BOM' ? 'bom' : faixa === 'REGULAR' ? 'regular' : faixa === 'RUIM' ? 'ruim' : 'muito ruim';
  const fatorPrincipal = fatores.sort((a, b) => b.peso - a.peso)[0];
  const fatorPositivo  = fatores.find(f => f.impacto === 'ALTO' && f.nome.includes('pagamento'));
  const fatorNegativo  = fatores.find(f => f.impacto === 'ALTO' && f.nome.includes('endividamento'));

  const contextos = {
    CONCESSAO_CREDITO: score >= 700
      ? `O perfil de crédito apresenta score ${score} pontos, classificado como ${nome}. ${fatorPositivo ? 'O histórico de pagamentos é o principal indicador positivo, demonstrando consistência financeira. ' : ''}A análise aponta baixo risco de inadimplência, tornando este cliente elegível para linhas de crédito sem restrições. Recomenda-se aprovação com condições padrão de mercado.`
      : score >= 500
      ? `Score de ${score} pontos indica perfil ${nome}, com capacidade de crédito moderada. ${fatorNegativo ? 'O nível de endividamento atual merece atenção. ' : ''}Sugere-se aprovação condicional com garantias adicionais, limite reduzido e acompanhamento trimestral do perfil.`
      : `Score de ${score} pontos classifica este perfil como ${nome}. Foram identificados indicadores de risco elevado que comprometem a capacidade de pagamento. A concessão de crédito não é recomendada no momento. Reavaliação indicada após 6 meses com regularização das pendências.`,

    MONITORAMENTO: score >= 700
      ? `Monitoramento contínuo confirma estabilidade do perfil. Score de ${score} pontos mantém-se na faixa ${nome} sem oscilações significativas. Nenhuma intervenção necessária. Próxima revisão recomendada em 30 dias.`
      : score >= 500
      ? `Atenção: o perfil apresenta variação de score que requer acompanhamento. Com ${score} pontos na faixa ${nome}, recomenda-se intensificar a frequência de monitoramento para quinzenal e acionar o cliente em caso de nova queda.`
      : `Alerta crítico: score ${score} na faixa ${nome} indica deterioração significativa do perfil. Ação imediata recomendada — contato com o cliente para renegociação ou cobrança preventiva.`,

    PARCERIA_COMERCIAL: score >= 700
      ? `Perfil avaliado como apto para parceria comercial. Os indicadores financeiros demonstram solidez e confiabilidade, com histórico consistente de comprometimento contratual. Parceria recomendada sem cláusulas restritivas.`
      : score >= 500
      ? `Perfil com aptidão moderada para parceria. Recomenda-se estabelecer cláusulas de revisão semestral, garantias contratuais e limites de exposição financeira. Parcerias de baixo valor podem ser estabelecidas imediatamente.`
      : `Perfil inapto para parceria comercial no momento. Os indicadores financeiros apresentam instabilidade que representa risco ao negócio. Reavaliar após regularização das pendências identificadas.`,

    ANALISE_RISCO: score >= 700
      ? `Análise de risco aponta perfil de baixo risco global. Score ${score} pts na faixa ${nome}, sem protestos, ações judiciais ou restrições bancárias identificadas. Exposição segura dentro dos limites operacionais padrão.`
      : score >= 500
      ? `Risco moderado identificado. Score ${score} pts com ${fatorPrincipal.nome.toLowerCase()} como fator crítico (peso ${fatorPrincipal.peso}%). Recomenda-se limitar exposição e solicitar garantias reais antes de qualquer operação de valor relevante.`
      : `Risco elevado/crítico. Score ${score} pts com múltiplos indicadores negativos. Identificados protestos e/ou restrições que comprometem a capacidade financeira. Operação não recomendada sem garantias robustas e análise jurídica prévia.`,
  };

  return contextos[finalidade] || contextos['CONCESSAO_CREDITO'];
}

function aplicarFinalidade(resultado, finalidade, score, doc) {
  switch (finalidade) {
    case 'CONCESSAO_CREDITO':    enriquecerConcessao(resultado, score);              break;
    case 'MONITORAMENTO':        enriquecerMonitoramento(resultado, score, doc);     break;
    case 'PARCERIA_COMERCIAL':   enriquecerParceriaComercial(resultado, score);      break;
    case 'ANALISE_RISCO':        enriquecerAnaliseRisco(resultado, score, doc);      break;
    default:                     enriquecerConcessao(resultado, score);              break;
  }
}

// Token fake (apenas para o frontend verificar que está logado)
function gerarToken(email) {
  const payload = Buffer.from(JSON.stringify({ sub: email, exp: Date.now() + 28800000 })).toString('base64');
  return `cv.${payload}.mock_signature`;
}

// Middleware de autenticação simples
function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token || !token.startsWith('cv.')) {
    return res.status(401).json({ status: 401, message: 'Token JWT ausente ou inválido' });
  }
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    req.userEmail = payload.sub;
    req.usuario   = USUARIOS[payload.sub];
    if (!req.usuario) return res.status(401).json({ status: 401, message: 'Usuário não encontrado' });
    next();
  } catch {
    return res.status(401).json({ status: 401, message: 'Token inválido' });
  }
}

// ─────────────────────────────────────────────
// ENDPOINTS
// ─────────────────────────────────────────────

// Health
app.get('/actuator/health', (req, res) => {
  res.json({ status: 'UP' });
});

// POST /api/v1/auth/login
app.post('/api/v1/auth/login', (req, res) => {
  const { email, senha } = req.body;
  const usuario = USUARIOS[email];

  if (!usuario) {
    return res.status(401).json({ status: 401, message: 'E-mail ou senha incorretos' });
  }
  if (!usuario.ativo) {
    return res.status(403).json({ status: 403, message: 'Usuário inativo. Entre em contato com o administrador.' });
  }
  if (senha !== SENHA_VALIDA) {
    return res.status(401).json({ status: 401, message: 'E-mail ou senha incorretos' });
  }

  res.json({
    accessToken: gerarToken(email),
    tokenType:   'Bearer',
    expiresIn:   28800,
    usuario: { id: usuario.id, nome: usuario.nome, email, perfil: usuario.perfil }
  });
});

// GET /api/v1/auth/me
app.get('/api/v1/auth/me', auth, (req, res) => {
  const u = req.usuario;
  res.json({ id: u.id, nome: u.nome, email: req.userEmail, perfil: u.perfil });
});

// POST /api/v1/credito/score
app.post('/api/v1/credito/score', auth, async (req, res) => {
  const { documento, finalidade } = req.body;
  const doc = (documento || '').replace(/\D/g, '');

  if (!doc || (doc.length !== 11 && doc.length !== 14)) {
    return res.status(400).json({ status: 400, message: 'Documento deve ter 11 (CPF) ou 14 (CNPJ) dígitos' });
  }

  const fromCache = !!cache[doc];
  if (!fromCache) cache[doc] = true;

  const fixed = SCORES_FIXOS[doc];
  let score = fixed ? fixed.score : calcularScore(doc);
  let faixa = fixed ? fixed.faixa : fromScore(score);
  const cfg       = FAIXA_CONFIG[faixa];
  const protocolo = `PROT-${Date.now()}`;
  const mask      = mascarar(doc);
  const fin       = finalidade || 'CONCESSAO_CREDITO';
  const tipo      = doc.length === 11 ? 'CPF' : 'CNPJ';

  const resultado = {
    protocolo,
    documentoMask:  mask,
    tipoDocumento:  tipo,
    score,
    faixa,
    corFaixa:       cfg.corFaixa,
    recomendacao:   cfg.recomendacao,
    fatoresRisco:   gerarFatores(score),
    fromCache,
    finalidade:     fin,
    dataConsulta:   new Date().toISOString(),
  };

  aplicarFinalidade(resultado, fin, score, doc);
  resultado.explicacaoIA = gerarExplicacaoIA(score, faixa, fin, [...resultado.fatoresRisco]);

  // ── Persiste no PostgreSQL (se disponível) ──
  if (dbOk) {
    try {
      // Resolve o usuario_id pelo email
      const uRes = await db.query('SELECT id FROM tb_usuario WHERE email = $1', [req.userEmail]);
      const uid  = uRes.rows[0]?.id || null;

      const docHash = require('crypto').createHash('sha256').update(doc).digest('hex');

      await db.query(
        `INSERT INTO tb_consulta_score
          (documento_hash, documento_mask, tipo_documento, score, faixa, finalidade,
           fatores_risco, explicacao_ia, usuario_id, consultado_em)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())`,
        [docHash, mask, tipo, resultado.score, faixa, fin,
         JSON.stringify(resultado.fatoresRisco), resultado.explicacaoIA, uid]
      );
      console.log(`[SCORE][DB] ${mask} → ${resultado.score ?? 'null'} pts (${faixa}) gravado no SQLite`);
    } catch (err) {
      console.warn('[SCORE][DB] Falha ao persistir:', err.message);
    }
  }

  // Adiciona ao histórico em memória (fallback / complemento)
  historico.unshift({
    protocolo, documentoMask: mask, tipoDocumento: tipo,
    score: resultado.score, faixa, fromCache, finalidade: fin,
    dataConsulta: resultado.dataConsulta,
  });

  console.log(`[SCORE] ${mask} → ${resultado.score ?? '(oculto/LGPD)'} pts (${faixa}) [${fin}]`);
  res.json(resultado);
});

// GET /api/v1/credito/historico
app.get('/api/v1/credito/historico', auth, async (req, res) => {
  let { page = 0, size = 20, tipoDocumento, faixa } = req.query;
  page = parseInt(page); size = parseInt(size);

  // ── Lê do PostgreSQL (se disponível) ──
  if (dbOk) {
    try {
      const conditions = [];
      const params     = [];
      let   idx        = 1;

      if (tipoDocumento) { conditions.push(`tipo_documento = $${idx++}`); params.push(tipoDocumento); }
      if (faixa)         { conditions.push(`faixa = $${idx++}`);           params.push(faixa); }

      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

      const countRes = await db.query(`SELECT COUNT(*) AS count FROM tb_consulta_score ${where}`, params);
      const total    = parseInt(countRes.rows[0].count);

      params.push(size, page * size);
      const dataRes = await db.query(
        `SELECT documento_mask AS "documentoMask",
                tipo_documento AS "tipoDocumento",
                score,
                faixa,
                finalidade,
                consultado_em  AS "dataConsulta"
         FROM tb_consulta_score ${where}
         ORDER BY consultado_em DESC
         LIMIT $${idx++} OFFSET $${idx++}`,
        params
      );

      return res.json({
        content: dataRes.rows,
        pageable: { pageNumber: page, pageSize: size, totalElements: total, totalPages: Math.ceil(total / size) },
      });
    } catch (err) {
      console.warn('[HISTORICO][DB] Falha ao ler, usando memória:', err.message);
    }
  }

  // Fallback in-memory
  let filtrado = [...historico];
  if (tipoDocumento) filtrado = filtrado.filter(h => h.tipoDocumento === tipoDocumento);
  if (faixa)         filtrado = filtrado.filter(h => h.faixa === faixa);

  const total   = filtrado.length;
  const content = filtrado.slice(page * size, page * size + size);

  res.json({
    content,
    pageable: { pageNumber: page, pageSize: size, totalElements: total, totalPages: Math.ceil(total / size) },
  });
});

// ─────────────────────────────────────────────
// START
// ─────────────────────────────────────────────

const PORT = 8080;
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   CreditVision — Backend (Node + Express)    ║');
  console.log(`║   http://localhost:${PORT}                       ║`);
  console.log('╚══════════════════════════════════════════════╝');
  console.log('');
  console.log('Banco de dados: SQLite (mock-server/data/creditvision.db)');
  console.log('Usuários disponíveis:');
  console.log('  ana.vaz@creditvision.com.br → ANALISTA');
  console.log('  carlos.mendes@creditvision.com.br → ADMIN');
  console.log('  Senha: Creditvision@2026');
  console.log('');
});
