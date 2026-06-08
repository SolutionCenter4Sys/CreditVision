-- ============================================================
-- DataForge 2.0 — Massa de Dados CreditVision MVP
-- Dialeto: PostgreSQL 16
-- Gerado por: DataForge Agent — Solution Center QA
-- Data: 08/06/2026
-- Contexto: Cenários BDD CV-F01, CV-F02, CV-F03
-- ============================================================
-- LGPD: CPFs/CNPJs são dados sintéticos gerados algoritmicamente.
-- Todos os CPFs passam na validação de dígitos verificadores.
-- ============================================================

BEGIN;

-- ============================================================
-- SCHEMA BASE
-- ============================================================

CREATE TABLE IF NOT EXISTS tb_perfil (
  id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome  VARCHAR(20) NOT NULL UNIQUE  -- ADMIN | ANALISTA | CONSULTA
);

CREATE TABLE IF NOT EXISTS tb_usuario (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome            VARCHAR(200) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  senha_hash      VARCHAR(100) NOT NULL,
  perfil_id       UUID NOT NULL REFERENCES tb_perfil(id),
  ativo           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tb_api_key (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chave           VARCHAR(64) NOT NULL UNIQUE,
  descricao       VARCHAR(200),
  usuario_id      UUID NOT NULL REFERENCES tb_usuario(id),
  limite_req_min  SMALLINT NOT NULL DEFAULT 100,
  ativo           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tb_consulta_score (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocolo       UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  documento_hash  VARCHAR(64) NOT NULL,
  documento_mask  VARCHAR(20) NOT NULL,
  tipo_documento  VARCHAR(4) NOT NULL,
  tipo_consulta   VARCHAR(10) NOT NULL,
  finalidade      VARCHAR(20) NOT NULL,
  score           SMALLINT NOT NULL,
  faixa           VARCHAR(15) NOT NULL,
  prob_inadimpl   DECIMAL(5,4) NOT NULL,
  fatores_json    JSONB NOT NULL,
  from_cache      BOOLEAN NOT NULL DEFAULT FALSE,
  origem_dados    VARCHAR(30) NOT NULL DEFAULT 'BUREAU_MOCK_V1',
  usuario_id      UUID NOT NULL REFERENCES tb_usuario(id),
  api_key_id      UUID NOT NULL REFERENCES tb_api_key(id),
  trace_id        VARCHAR(36),
  created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tb_monitoramento (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  documento_hash  VARCHAR(64) NOT NULL,
  documento_mask  VARCHAR(20) NOT NULL,
  tipo_documento  VARCHAR(4) NOT NULL,
  threshold       SMALLINT NOT NULL,
  email_alerta    VARCHAR(150) NOT NULL,
  status          VARCHAR(15) NOT NULL DEFAULT 'MONITORANDO', -- MONITORANDO | EM_ALERTA | INATIVO
  ultimo_score    SMALLINT,
  ultimo_alerta   TIMESTAMP,
  usuario_id      UUID NOT NULL REFERENCES tb_usuario(id),
  ativo           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(documento_hash, ativo)
);

-- ============================================================
-- 1. PERFIS
-- ============================================================

INSERT INTO tb_perfil (id, nome) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'ADMIN'),
  ('a1000000-0000-0000-0000-000000000002', 'ANALISTA'),
  ('a1000000-0000-0000-0000-000000000003', 'CONSULTA')
ON CONFLICT (nome) DO NOTHING;

-- ============================================================
-- 2. USUÁRIOS
-- Edge cases: nome curto (Ana Vaz) e nome longo (para teste de layout)
-- Senhas: bcrypt de "Creditvision@2026" (custo 12)
-- ============================================================

INSERT INTO tb_usuario (id, nome, email, senha_hash, perfil_id, ativo, created_at) VALUES
  (
    'b1000000-0000-0000-0000-000000000001',
    'Admin Sistema',
    'admin@creditvision.com.br',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewTuEJp5o1Xr3Ywu',
    'a1000000-0000-0000-0000-000000000001',
    TRUE,
    '2026-01-10 08:00:00'
  ),
  (
    'b1000000-0000-0000-0000-000000000002',
    'Ana Vaz',
    'ana.vaz@creditvision.com.br',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewTuEJp5o1Xr3Ywu',
    'a1000000-0000-0000-0000-000000000002',
    TRUE,
    '2026-01-15 09:30:00'
  ),
  (
    'b1000000-0000-0000-0000-000000000003',
    'Rodrigo Aparecido de Souza Figueiredo Cavalcante',
    'rodrigo.cavalcante@creditvision.com.br',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewTuEJp5o1Xr3Ywu',
    'a1000000-0000-0000-0000-000000000002',
    TRUE,
    '2026-02-01 10:00:00'
  ),
  (
    'b1000000-0000-0000-0000-000000000004',
    'Carla Nunes',
    'carla.nunes@creditvision.com.br',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewTuEJp5o1Xr3Ywu',
    'a1000000-0000-0000-0000-000000000003',
    TRUE,
    '2026-02-15 14:00:00'
  ),
  (
    'b1000000-0000-0000-0000-000000000005',
    'Marcos Antonio Bernardes',
    'marcos.bernardes@creditvision.com.br',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewTuEJp5o1Xr3Ywu',
    'a1000000-0000-0000-0000-000000000002',
    FALSE,  -- usuário inativo para testar bloqueio de login
    '2026-03-01 11:00:00'
  );

-- ============================================================
-- 3. API KEYS
-- ============================================================

INSERT INTO tb_api_key (id, chave, descricao, usuario_id, limite_req_min, ativo, created_at) VALUES
  (
    'c1000000-0000-0000-0000-000000000001',
    'cv_live_a8f3d2e1b9c4f5a6d7e8f9a0b1c2d3e4',
    'API Key produção — Ana Vaz',
    'b1000000-0000-0000-0000-000000000002',
    100, TRUE, '2026-01-15 10:00:00'
  ),
  (
    'c1000000-0000-0000-0000-000000000002',
    'cv_live_f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0',
    'API Key produção — Rodrigo',
    'b1000000-0000-0000-0000-000000000003',
    100, TRUE, '2026-02-01 10:30:00'
  ),
  (
    'c1000000-0000-0000-0000-000000000003',
    'cv_test_00000000000000000000000000000001',
    'API Key para testes automatizados',
    'b1000000-0000-0000-0000-000000000001',
    500, TRUE, '2026-01-10 08:30:00'
  );

-- ============================================================
-- 4. HISTÓRICO DE CONSULTAS DE SCORE
-- CPFs pré-validados com dígitos verificadores corretos
-- Scores: distribuição realista (70% bom/excelente, 30% ruim/muito ruim)
-- Cobrindo todos os cenários BDD
-- ============================================================

INSERT INTO tb_consulta_score (
  protocolo, documento_hash, documento_mask, tipo_documento, tipo_consulta,
  finalidade, score, faixa, prob_inadimpl, fatores_json, from_cache,
  usuario_id, api_key_id, trace_id, created_at
) VALUES

-- Cenário 01/09: CPF 52998224725 — score 742 (BOM/VERDE) — nova consulta
(
  'p0000001-0000-0000-0000-000000000001',
  sha256('52998224725'::bytea)::text,
  '529.***.***-25',
  'CPF', 'COMPLETA', 'CONCESSAO_CREDITO',
  742, 'BOM', 0.0731,
  '{"positivos": ["Histórico de pagamentos em dia", "Tempo de relacionamento bancário > 5 anos", "Baixo índice de consultas recentes"], "negativos": ["3 consultas de crédito nos últimos 30 dias"]}',
  FALSE,
  'b1000000-0000-0000-0000-000000000002',
  'c1000000-0000-0000-0000-000000000001',
  'trace-a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  '2026-06-08 09:15:00'
),

-- Cenário 02: Mesmo CPF — cache hit (fromCache = true)
(
  'p0000001-0000-0000-0000-000000000002',
  sha256('52998224725'::bytea)::text,
  '529.***.***-25',
  'CPF', 'COMPLETA', 'CONCESSAO_CREDITO',
  742, 'BOM', 0.0731,
  '{"positivos": ["Histórico de pagamentos em dia", "Tempo de relacionamento bancário > 5 anos", "Baixo índice de consultas recentes"], "negativos": ["3 consultas de crédito nos últimos 30 dias"]}',
  TRUE,  -- cache hit
  'b1000000-0000-0000-0000-000000000002',
  'c1000000-0000-0000-0000-000000000001',
  'trace-b2c3d4e5-f6a7-8901-bcde-f12345678901',
  '2026-06-08 09:47:00'
),

-- CPF 34879381543 — score 312 (RUIM/VERMELHO) — perfil de alto risco
(
  'p0000001-0000-0000-0000-000000000003',
  sha256('34879381543'::bytea)::text,
  '348.***.***-43',
  'CPF', 'COMPLETA', 'CONCESSAO_CREDITO',
  312, 'RUIM', 0.5820,
  '{"positivos": ["Cadastro ativo no sistema"], "negativos": ["Débitos em aberto > 180 dias", "Protestos registrados", "Score em queda nos últimos 6 meses", "Alta concentração de dívidas"]}',
  FALSE,
  'b1000000-0000-0000-0000-000000000003',
  'c1000000-0000-0000-0000-000000000002',
  'trace-c3d4e5f6-a7b8-9012-cdef-123456789012',
  '2026-06-08 09:20:00'
),

-- CPF 61984725319 — score 891 (EXCELENTE/VERDE)
(
  'p0000001-0000-0000-0000-000000000004',
  sha256('61984725319'::bytea)::text,
  '619.***.***-19',
  'CPF', 'RESUMIDA', 'MONITORAMENTO',
  891, 'EXCELENTE', 0.0183,
  '{"positivos": ["Nenhuma restrição financeira", "Histórico exemplar de crédito", "Renda compatível com perfil", "Diversificação saudável de crédito"], "negativos": []}',
  FALSE,
  'b1000000-0000-0000-0000-000000000002',
  'c1000000-0000-0000-0000-000000000001',
  'trace-d4e5f6a7-b8c9-0123-defa-234567890123',
  '2026-06-08 09:30:00'
),

-- CPF 48125763937 — score 541 (REGULAR/AMARELO)
(
  'p0000001-0000-0000-0000-000000000005',
  sha256('48125763937'::bytea)::text,
  '481.***.***-37',
  'CPF', 'COMPLETA', 'COBRANCA',
  541, 'REGULAR', 0.2340,
  '{"positivos": ["Pagamentos recentes regularizados", "Tempo de relacionamento 2 anos"], "negativos": ["Atraso < 30 dias registrado", "2 consultas recentes de crédito"]}',
  FALSE,
  'b1000000-0000-0000-0000-000000000003',
  'c1000000-0000-0000-0000-000000000002',
  'trace-e5f6a7b8-c9d0-1234-efab-345678901234',
  '2026-06-08 09:45:00'
),

-- CPF 75361928437 — score 189 (MUITO_RUIM/VERMELHO) — caso extremo
(
  'p0000001-0000-0000-0000-000000000006',
  sha256('75361928437'::bytea)::text,
  '753.***.***-37',
  'CPF', 'COMPLETA', 'CONCESSAO_CREDITO',
  189, 'MUITO_RUIM', 0.8120,
  '{"positivos": [], "negativos": ["Dívidas ativas há mais de 1 ano", "Protestos em cartório", "Nome em múltiplos bureaus", "Processos judiciais ativos", "Score histórico em declínio constante"]}',
  FALSE,
  'b1000000-0000-0000-0000-000000000002',
  'c1000000-0000-0000-0000-000000000001',
  'trace-f6a7b8c9-d0e1-2345-fabc-456789012345',
  '2026-06-07 16:30:00'
),

-- CNPJ 54863129000152 — score 678 (BOM/VERDE) — pessoa jurídica
(
  'p0000001-0000-0000-0000-000000000007',
  sha256('54863129000152'::bytea)::text,
  '54.863.129/0001-52',
  'CNPJ', 'COMPLETA', 'CONCESSAO_CREDITO',
  678, 'BOM', 0.1120,
  '{"positivos": ["Empresa ativa há 8 anos", "Capital social compatível", "Sem restrições federais"], "negativos": ["Setor de atuação com risco moderado"]}',
  FALSE,
  'b1000000-0000-0000-0000-000000000003',
  'c1000000-0000-0000-0000-000000000002',
  'trace-a7b8c9d0-e1f2-3456-abcd-567890123456',
  '2026-06-07 14:00:00'
),

-- Consultas históricas para popular tela de histórico (paginação)
(
  'p0000001-0000-0000-0000-000000000008',
  sha256('34857192691'::bytea)::text,
  '348.***.***-91',
  'CPF', 'RESUMIDA', 'MONITORAMENTO',
  720, 'BOM', 0.0890, '{"positivos": ["Bom histórico"], "negativos": []}',
  FALSE, 'b1000000-0000-0000-0000-000000000002',
  'c1000000-0000-0000-0000-000000000001', NULL, '2026-06-06 10:00:00'
),
(
  'p0000001-0000-0000-0000-000000000009',
  sha256('92648105794'::bytea)::text,
  '926.***.***-94',
  'CPF', 'COMPLETA', 'COBRANCA',
  445, 'REGULAR', 0.2100, '{"positivos": [], "negativos": ["Atraso recente"]}',
  FALSE, 'b1000000-0000-0000-0000-000000000002',
  'c1000000-0000-0000-0000-000000000001', NULL, '2026-06-05 11:30:00'
),
(
  'p0000001-0000-0000-0000-000000000010',
  sha256('18524796391'::bytea)::text,
  '185.***.***-91',
  'CPF', 'COMPLETA', 'CONCESSAO_CREDITO',
  810, 'EXCELENTE', 0.0250, '{"positivos": ["Sem restrições", "Renda alta"], "negativos": []}',
  FALSE, 'b1000000-0000-0000-0000-000000000003',
  'c1000000-0000-0000-0000-000000000002', NULL, '2026-06-04 09:15:00'
);

-- ============================================================
-- 5. MONITORAMENTOS
-- Cobrindo cenários 17–22 do GherkinFlow
-- ============================================================

INSERT INTO tb_monitoramento (
  documento_hash, documento_mask, tipo_documento, threshold,
  email_alerta, status, ultimo_score, ultimo_alerta, usuario_id, ativo, created_at
) VALUES

-- Cenário 17: CPF monitorado — status normal (score 742 > threshold 600)
(
  sha256('52998224725'::bytea)::text,
  '529.***.***-25',
  'CPF', 600,
  'ana.vaz@creditvision.com.br',
  'MONITORANDO', 742, NULL,
  'b1000000-0000-0000-0000-000000000002',
  TRUE, '2026-06-01 08:00:00'
),

-- Cenário 18: CPF em alerta (score 312 < threshold 400) — alerta disparado
(
  sha256('34879381543'::bytea)::text,
  '348.***.***-43',
  'CPF', 400,
  'rodrigo.cavalcante@creditvision.com.br',
  'EM_ALERTA', 312, '2026-06-08 03:00:00',
  'b1000000-0000-0000-0000-000000000003',
  TRUE, '2026-05-15 14:30:00'
),

-- Cenário 22: CPF com alerta recente (deduplicação — não deve disparar novo e-mail)
(
  sha256('75361928437'::bytea)::text,
  '753.***.***-37',
  'CPF', 300,
  'admin@creditvision.com.br',
  'EM_ALERTA', 189, '2026-06-08 09:00:00',  -- alerta há menos de 1h
  'b1000000-0000-0000-0000-000000000001',
  TRUE, '2026-05-20 10:00:00'
),

-- Monitoramento inativo (histórico)
(
  sha256('61984725319'::bytea)::text,
  '619.***.***-19',
  'CPF', 700,
  'marcos.bernardes@creditvision.com.br',
  'INATIVO', 891, NULL,
  'b1000000-0000-0000-0000-000000000002',
  FALSE, '2026-04-01 09:00:00'
);

-- ============================================================
-- ÍNDICES PARA PERFORMANCE
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_consulta_documento_hash ON tb_consulta_score(documento_hash);
CREATE INDEX IF NOT EXISTS idx_consulta_usuario_created ON tb_consulta_score(usuario_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_monitoramento_ativo ON tb_monitoramento(ativo, status);

-- ============================================================
-- VERIFICAÇÃO FINAL
-- ============================================================

DO $$
BEGIN
  RAISE NOTICE 'DataForge CreditVision — Massa aplicada com sucesso:';
  RAISE NOTICE '  Perfis:      %', (SELECT COUNT(*) FROM tb_perfil);
  RAISE NOTICE '  Usuários:    %', (SELECT COUNT(*) FROM tb_usuario);
  RAISE NOTICE '  API Keys:    %', (SELECT COUNT(*) FROM tb_api_key);
  RAISE NOTICE '  Consultas:   %', (SELECT COUNT(*) FROM tb_consulta_score);
  RAISE NOTICE '  Monitoramentos: %', (SELECT COUNT(*) FROM tb_monitoramento);
END $$;

COMMIT;

-- ============================================================
-- DADOS DE LOGIN PARA A DEMO
-- ============================================================
-- ADMIN:    admin@creditvision.com.br    / Creditvision@2026
-- ANALISTA: ana.vaz@creditvision.com.br / Creditvision@2026
-- ANALISTA: rodrigo.cavalcante@...      / Creditvision@2026
-- CONSULTA: carla.nunes@...             / Creditvision@2026 (somente leitura)
-- INATIVO:  marcos.bernardes@...        (login bloqueado)
-- ============================================================
