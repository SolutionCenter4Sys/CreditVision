-- CreditVision — Schema inicial
-- Flyway V1

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE tb_perfil (
    id     SMALLINT PRIMARY KEY,
    nome   VARCHAR(15) NOT NULL UNIQUE
);

CREATE TABLE tb_usuario (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    senha_hash  VARCHAR(100) NOT NULL,
    perfil      VARCHAR(15)  NOT NULL DEFAULT 'ANALISTA',
    ativo       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE tb_consulta_score (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    protocolo       VARCHAR(50)  NOT NULL UNIQUE,
    documento_hash  VARCHAR(64)  NOT NULL,
    documento_mask  VARCHAR(25)  NOT NULL,
    tipo_documento  VARCHAR(4)   NOT NULL,
    score           SMALLINT     NOT NULL,
    faixa           VARCHAR(15)  NOT NULL,
    recomendacao    VARCHAR(500),
    from_cache      BOOLEAN      NOT NULL DEFAULT FALSE,
    finalidade      VARCHAR(30)  NOT NULL,
    observacao      VARCHAR(500),
    usuario_id      UUID         NOT NULL REFERENCES tb_usuario(id),
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE tb_monitoramento (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    documento_hash  VARCHAR(64)  NOT NULL,
    documento_mask  VARCHAR(25)  NOT NULL,
    tipo_documento  VARCHAR(4)   NOT NULL,
    threshold       SMALLINT     NOT NULL CHECK (threshold BETWEEN 300 AND 900),
    email_alerta    VARCHAR(150) NOT NULL,
    status          VARCHAR(15)  NOT NULL DEFAULT 'MONITORANDO',
    ultimo_score    SMALLINT,
    ultimo_alerta   TIMESTAMP,
    usuario_id      UUID         NOT NULL REFERENCES tb_usuario(id),
    ativo           BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
    UNIQUE(documento_hash, ativo)
);

CREATE INDEX idx_consulta_usuario  ON tb_consulta_score(usuario_id, created_at DESC);
CREATE INDEX idx_consulta_hash     ON tb_consulta_score(documento_hash);
CREATE INDEX idx_monit_usuario     ON tb_monitoramento(usuario_id, ativo);
