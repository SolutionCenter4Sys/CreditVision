/**
 * Script de migração: cria o schema e seed data no SQLite.
 * O banco é um arquivo local em mock-server/data/creditvision.db
 * Execute: node migrate.js
 */
const { exec, db, DB_PATH } = require('./db');

const SCHEMA = `
-- Perfis
CREATE TABLE IF NOT EXISTS tb_perfil (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  nome      TEXT UNIQUE NOT NULL
);

-- Usuários
CREATE TABLE IF NOT EXISTS tb_usuario (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nome          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  senha_hash    TEXT NOT NULL,
  perfil        TEXT NOT NULL DEFAULT 'ANALISTA',
  ativo         INTEGER NOT NULL DEFAULT 1,
  criado_em     TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Consultas de score
CREATE TABLE IF NOT EXISTS tb_consulta_score (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  documento_hash  TEXT NOT NULL,
  documento_mask  TEXT NOT NULL,
  tipo_documento  TEXT NOT NULL,
  score           INTEGER,
  faixa           TEXT,
  finalidade      TEXT NOT NULL,
  fatores_risco   TEXT NOT NULL DEFAULT '[]',
  explicacao_ia   TEXT,
  usuario_id      INTEGER REFERENCES tb_usuario(id),
  consultado_em   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Monitoramentos
CREATE TABLE IF NOT EXISTS tb_monitoramento (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  documento_mask  TEXT NOT NULL,
  documento_hash  TEXT NOT NULL,
  usuario_id      INTEGER REFERENCES tb_usuario(id),
  score_alerta    INTEGER NOT NULL DEFAULT 500,
  ativo           INTEGER NOT NULL DEFAULT 1,
  criado_em       TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_consulta_usuario ON tb_consulta_score(usuario_id);
CREATE INDEX IF NOT EXISTS idx_consulta_doc     ON tb_consulta_score(documento_hash);
CREATE INDEX IF NOT EXISTS idx_consulta_faixa   ON tb_consulta_score(faixa);
CREATE INDEX IF NOT EXISTS idx_monit_usuario    ON tb_monitoramento(usuario_id);
`;

const SEED = `
-- Perfis
INSERT OR IGNORE INTO tb_perfil (nome) VALUES ('ADMIN'),('ANALISTA'),('CONSULTA');

-- Usuários demo (senha: Creditvision@2026)
-- Hash bcrypt gerado externamente; aqui usamos placeholder que o server valida localmente
INSERT OR IGNORE INTO tb_usuario (nome, email, senha_hash, perfil, ativo) VALUES
  ('Ana Vaz',          'ana.vaz@creditvision.com.br',          '$demo$',  'ANALISTA', 1),
  ('Carlos Mendes',    'carlos.mendes@creditvision.com.br',    '$demo$',  'ADMIN',    1),
  ('Pedro Lima',       'pedro.lima@creditvision.com.br',       '$demo$',  'CONSULTA', 1),
  ('Marcos Bernardes', 'marcos.bernardes@creditvision.com.br', '$demo$',  'ANALISTA', 0);

-- Histórico de consultas de exemplo
INSERT INTO tb_consulta_score
  (documento_hash, documento_mask, tipo_documento, score, faixa, finalidade, fatores_risco, explicacao_ia, usuario_id, consultado_em)
SELECT * FROM (
  SELECT 'abc1' AS h, '529.***.***-25' AS m, 'CPF' AS t, 742 AS s, 'BOM' AS f, 'CONCESSAO_CREDITO' AS fin, '[]' AS fr, 'Score 742 pts — perfil de baixo risco moderado.' AS e, 1 AS u, datetime('now','-1 hour') AS d
  UNION ALL SELECT 'abc2','111.***.***-35','CPF',856,'EXCELENTE','ANALISE_RISCO','[]','Score 856 pts — excelente histórico de crédito.',1,datetime('now','-2 hours')
  UNION ALL SELECT 'abc3','011.***.***-90','CPF',512,'REGULAR','MONITORAMENTO','[]','Score 512 pts — atenção ao nível de endividamento.',2,datetime('now','-5 hours')
  UNION ALL SELECT 'abc4','987.***.***-00','CPF',380,'MUITO_RUIM','CONCESSAO_CREDITO','[]','Score 380 pts — alto risco. Crédito não recomendado.',2,datetime('now','-8 hours')
  UNION ALL SELECT 'abc5','332.***.***-04','CNPJ',620,'REGULAR','PARCERIA_COMERCIAL','[]','Parceria com ressalvas. Indicadores moderados.',1,datetime('now','-1 day')
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM tb_consulta_score WHERE documento_hash = seed.h);
`;

function run() {
  try {
    console.log(`[migrate] Banco SQLite: ${DB_PATH}`);
    console.log('[migrate] Criando schema...');
    exec(SCHEMA);
    console.log('[migrate] Schema criado.');
    console.log('[migrate] Inserindo seed data...');
    exec(SEED);
    console.log('[migrate] Seed concluído.');
    console.log('[migrate] Migrações aplicadas com sucesso!');
  } catch (err) {
    console.error('[migrate] ERRO:', err.message);
    process.exit(1);
  } finally {
    db.close();
  }
}

run();
