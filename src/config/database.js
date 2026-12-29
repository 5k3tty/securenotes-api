// Configuração do banco de dados SQLite usando better-sqlite3
const Database = require('better-sqlite3');
const path = require('path');

// Caminho para o arquivo do banco de dados SQLite
const dbPath = path.join(__dirname, '../../securenotes.db');
// Criação da instância do banco de dados
const db = new Database(dbPath);

// Ativação do suporte a chaves estrangeiras no SQLite
db.pragma('foreign_keys = ON');

// Criação das tabelas "users" e "notes" caso não existam
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL
    ); 

    CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );
`);

// Exportação da instância do database para uso em outros módulos
module.exports = db;