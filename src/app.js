// Constantes de configuração do servidor Express e rotas de autenticação para a API SecureNotes.
require('dotenv').config();
const express = require('express');
const app = express();
const port = 3000;

// Middleware para parsear JSON no body das requisições
app.use(express.json());

// Importação do middleware de autenticação para proteger rotas da API
const authMiddleware = require('./middleware/auth.middleware');
// Importação das rotas de autenticação (manuseadas pelo arquivo auth.routes.js)
const authRoutes = require('./routes/auth.routes');

// Config do banco de dados SQLite usando better-sqlite3
const db = require('./config/database');

console.log('Database connected!');

// Importação das rotas de notas (manuseadas pelo arquivo notes.routes.js)
const notesRoutes = require('./routes/notes.routes');

// Configuração das rotas de autenticação
app.use('/auth', authRoutes);

// Configuração do middleware para parsear JSON no corpo das requisições
app.use('/auth', authRoutes);
app.use('/notes', notesRoutes);

// Health Check Endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        service: 'SecureNotes API'
    });
});

// Verificação de porta 
app.listen(port, () => {
    console.log(`SecureNotes API running on http://localhost:${port}`);
});

app.get('/profile', authMiddleware, (req, res) => {
    res.status(200).json({
        message: 'Access granted to profile',
        user: req.user
    });
});