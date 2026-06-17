/**
 * Camada de banco de dados — SQLite (arquivo local na pasta do projeto).
 *
 * Usa o módulo nativo `node:sqlite` (Node 22+), sem dependências externas
 * nem necessidade de Docker/PostgreSQL instalado.
 *
 * O arquivo do banco fica em: mock-server/data/creditvision.db
 *
 * Mantém a mesma interface usada pelo server.js (`pool.connect()` e
 * `query(text, params)` retornando `{ rows, rowCount }`), traduzindo a
 * sintaxe estilo PostgreSQL ($1, NOW()) para o equivalente em SQLite.
 */
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs   = require('fs');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'creditvision.db');

const sqlite = new DatabaseSync(DB_PATH);
sqlite.exec('PRAGMA journal_mode = WAL;');
sqlite.exec('PRAGMA foreign_keys = ON;');

/**
 * Converte SQL no estilo PostgreSQL para SQLite:
 *  - placeholders posicionais $1, $2 → ?
 *  - NOW() → datetime('now')
 */
function translate(text) {
  return text
    .replace(/\$\d+/g, '?')
    .replace(/NOW\(\)/gi, "datetime('now')");
}

async function query(text, params = []) {
  const sql  = translate(text);
  const stmt = sqlite.prepare(sql);
  const args = params || [];
  const isSelect = /^\s*(SELECT|WITH|PRAGMA)/i.test(sql);

  if (isSelect) {
    const rows = stmt.all(...args);
    return { rows, rowCount: rows.length };
  }

  const info = stmt.run(...args);
  return { rows: [], rowCount: info.changes, lastInsertRowid: info.lastInsertRowid };
}

/** Executa um bloco com múltiplas instruções (schema/seed). */
function exec(sql) {
  sqlite.exec(sql);
}

// Shim compatível com a API de Pool do `pg` usada pelo server.js
const pool = {
  connect: async () => ({ release: () => {}, query }),
  query,
  end: async () => { sqlite.close(); },
};

module.exports = { pool, query, exec, db: sqlite, DB_PATH };
