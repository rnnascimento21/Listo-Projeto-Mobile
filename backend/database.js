const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./checklist.db", (err) => {
  if (err) {
    console.error("Erro ao conectar ao banco:", err.message);
  } else {
    console.log("Banco de dados conectado!");
  }
});

// Cria as tabelas na ordem (serialize), já que umas referenciam as outras.
db.serialize(() => {
  db.run("PRAGMA foreign_keys = ON");

  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      senha TEXT NOT NULL
    )
  `);

  // Uma linha por login: o token fica salvo no celular para lembrar o login.
  db.run(`
    CREATE TABLE IF NOT EXISTS sessoes (
      token TEXT PRIMARY KEY,
      usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      criado_em TEXT NOT NULL
    )
  `);

  // Pastas. "codigo" é o código único usado para convidar outras pessoas.
  db.run(`
    CREATE TABLE IF NOT EXISTS listas (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      icone TEXT NOT NULL,
      codigo TEXT NOT NULL UNIQUE,
      dono_id INTEGER NOT NULL REFERENCES usuarios(id),
      criado_em TEXT NOT NULL
    )
  `);

  // Quem participa de cada pasta (o dono entra como "Administrador").
  db.run(`
    CREATE TABLE IF NOT EXISTS membros (
      lista_id TEXT NOT NULL REFERENCES listas(id) ON DELETE CASCADE,
      usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
      papel TEXT NOT NULL,
      entrou_em TEXT NOT NULL,
      PRIMARY KEY (lista_id, usuario_id)
    )
  `);

  // Itens. Guarda quem adicionou e quem concluiu, para o histórico e os membros.
  db.run(
    `
    CREATE TABLE IF NOT EXISTS itens (
      id TEXT PRIMARY KEY,
      lista_id TEXT NOT NULL REFERENCES listas(id) ON DELETE CASCADE,
      nome TEXT NOT NULL,
      valor REAL NOT NULL DEFAULT 0,
      foto TEXT NOT NULL DEFAULT '',
      data TEXT,
      concluido INTEGER NOT NULL DEFAULT 0,
      criado_por INTEGER REFERENCES usuarios(id),
      criado_em TEXT NOT NULL,
      concluido_por INTEGER REFERENCES usuarios(id),
      concluido_em TEXT
    )
  `,
    (err) => {
      if (err) {
        console.error("Erro ao criar tabelas:", err.message);
      } else {
        console.log("Tabelas prontas!");
      }
    }
  );
});

// Versões com Promise de db.run/get/all, para usar com async/await nas rotas.
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, linha) => (err ? reject(err) : resolve(linha)));
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, linhas) => (err ? reject(err) : resolve(linhas)));
  });
}

module.exports = { db, run, get, all };
