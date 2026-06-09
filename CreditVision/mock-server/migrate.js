/**
 * Script de migração: cria o schema e seed data no PostgreSQL.
 * Execute: node migrate.js
 */
const { pool } = require('./db');

const SCHEMA = `
-- Perfis
CREATE TABLE IF NOT EXISTS tb_perfil (
  id        SERIAL PRIMARY KEY,
  nome      VARCHAR(50) UNIQUE NOT NULL
);

-- Usuários
CREATE TABLE IF NOT EXISTS tb_usuario (
  id            SERIAL PRIMARY KEY,
  nome          VARCHAR(120) NOT NULL,
  email         VARCHAR(120) UNIQUE NOT NULL,
  senha_hash    VARCHAR(255) NOT NULL,
  perfil        VARCHAR(50)  NOT NULL DEFAULT 'ANALISTA',
  ativo         BOOLEAN      NOT NULL DEFAULT true,
  criado_em     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Consultas de score
CREATE TABLE IF NOT EXISTS tb_consulta_score (
  id              SERIAL PRIMARY KEY,
  documento_hash  VARCHAR(64)  NOT NULL,
  documento_mask  VARCHAR(20)  NOT NULL,
  tipo_documento  VARCHAR(4)   NOT NULL,
  score           INTEGER,
  faixa           VARCHAR(20),
  finalidade      VARCHAR(30)  NOT NULL,
  fatores_risco   JSONB        NOT NULL DEFAULT '[]',
  explicacao_ia   TEXT,
  usuario_id      INTEGER      REFERENCES tb_usuario(id),
  consultado_em   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Monitoramentos
CREATE TABLE IF NOT EXISTS tb_monitoramento (
  id              SERIAL PRIMARY KEY,
  documento_mask  VARCHAR(20)  NOT NULL,
  documento_hash  VARCHAR(64)  NOT NULL,
  usuario_id      INTEGER      REFERENCES tb_usuario(id),
  score_alerta    INTEGER      NOT NULL DEFAULT 500,
  ativo           BOOLEAN      NOT NULL DEFAULT true,
  criado_em       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_consulta_usuario ON tb_consulta_score(usuario_id);
CREATE INDEX IF NOT EXISTS idx_consulta_doc     ON tb_consulta_score(documento_hash);
CREATE INDEX IF NOT EXISTS idx_consulta_faixa   ON tb_consulta_score(faixa);
CREATE INDEX IF NOT EXISTS idx_monit_usuario    ON tb_monitoramento(usuario_id);
`;

const SEED = `
-- Perfis
INSERT INTO tb_perfil (nome) VALUES ('ADMIN'),('ANALISTA'),('CONSULTA')
ON CONFLICT DO NOTHING;

-- Usuários demo (senha: Creditvision@2026)
-- Hash bcrypt gerado externamente; aqui usamos placeholder que o server valida localmente
INSERT INTO tb_usuario (nome, email, senha_hash, perfil, ativo) VALUES
  ('Ana Vaz',          'ana.vaz@creditvision.com.br',          '$demo$',  'ANALISTA', true),
  ('Carlos Mendes',    'carlos.mendes@creditvision.com.br',    '$demo$',  'ADMIN',    true),
  ('Pedro Lima',       'pedro.lima@creditvision.com.br',       '$demo$',  'CONSULTA', true),
  ('Marcos Bernardes', 'marcos.bernardes@creditvision.com.br', '$demo$',  'ANALISTA', false)
ON CONFLICT (email) DO NOTHING;

-- Histórico de consultas de exemplo
INSERT INTO tb_consulta_score
  (documento_hash, documento_mask, tipo_documento, score, faixa, finalidade, fatores_risco, explicacao_ia, usuario_id, consultado_em)
VALUES
  ('abc1', '529.***.***-25', 'CPF', 742, 'BOM',       'CONCESSAO_CREDITO', '[]', 'Score 742 pts — perfil de baixo risco moderado.', 1, NOW() - INTERVAL '1 hour'),
  ('abc2', '111.***.***-35', 'CPF', 856, 'EXCELENTE', 'ANALISE_RISCO',     '[]', 'Score 856 pts — excelente histórico de crédito.', 1, NOW() - INTERVAL '2 hours'),
  ('abc3', '011.***.***-90', 'CPF', 512, 'REGULAR',   'MONITORAMENTO',     '[]', 'Score 512 pts — atenção ao nível de endividamento.', 2, NOW() - INTERVAL '5 hours'),
  ('abc4', '987.***.***-00', 'CPF', 380, 'MUITO_RUIM','CONCESSAO_CREDITO', '[]', 'Score 380 pts — alto risco. Crédito não recomendado.', 2, NOW() - INTERVAL '8 hours'),
  ('abc5', '332.***.***-04', 'CNPJ',620, 'REGULAR',   'PARCERIA_COMERCIAL','[]', 'Parceria com ressalvas. Indicadores moderados.', 1, NOW() - INTERVAL '1 day')
ON CONFLICT DO NOTHING;
`;

async function run() {
  const client = await require('./db').pool.connect();
  try {
    console.log('[migrate] Conectado ao PostgreSQL.');
    console.log('[migrate] Criando schema...');
    await client.query(SCHEMA);
    console.log('[migrate] Schema criado.');
    console.log('[migrate] Inserindo seed data...');
    await client.query(SEED);
    console.log('[migrate] Seed concluído.');
    console.log('[migrate] Migrações aplicadas com sucesso!');
  } catch (err) {
    console.error('[migrate] ERRO:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
