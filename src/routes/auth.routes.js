// Constantes de segurança e autenticação para a API de notas privadas.
// Este arquivo contém as rotas de registro e login, utilizando bcrypt para hashing de senhas e SQLite para armazenamento de usuários. 
// As variáveis de ambiente são utilizadas para armazenar segredos e configurações sensíveis, garantindo que não sejam expostas no código-fonte.
const jwt = require('jsonwebtoken');
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/database');

// Rota de registro de usuário
router.post('/register', async (req, res) => {
    try {
    const data = req.body;

    // Validação do corpo da requisição
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return res.status(400).json({
            error: 'Invalid request body'
        });
    }
    // Validação de campos obrigatórios
    const { username, password } = data;

    // Validação de campos obrigatórios e regras de segurança
    if (
        typeof username !== 'string' ||
        typeof password !== 'string' ||
        !username.trim() ||
        !password
    ) {
        return res.status(400).json({
            error: 'Username and password are required'
        });
    }

    if (username === password) {
        return res.status(400).json({
            error: 'Username and password cannot be the same'
        });
    }
    // Verificação se o usuário já existe no banco de dados
    const existingUser = db.prepare(
    'SELECT id FROM users WHERE username = ?'
    ).get(username);
    if (existingUser) {
        return res.status(409).json({
            error: 'Username already exists'
        });
    }
    // Hashing da senha antes de armazenar no banco de dados
    const hashedPassword = await bcrypt.hash(password, 12);
    db.prepare(
    'INSERT INTO users (username, password) VALUES (?, ?)'
    ).run(username, hashedPassword);
    
    console.log('Registration validation successful:', username);

    // Retorno de sucesso após registro do usuário
    return res.status(201).json({
        message: 'User registered successfully'
    });
    // Retorno de erro em caso de falha no registro do usuário
    } catch (error) {
    console.error('Registration error:', error);

    return res.status(500).json({
        error: 'Internal server error'
    });
}
    
});

// Rota de login de usuário
router.post('/login', async (req, res) => {
    try {

    const data = req.body;
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
            return res.status(400).json({
        error: 'Invalid request body'
        });
    }

    const { username, password } = data;
    
        if (
        typeof username !== 'string' ||
        typeof password !== 'string' ||
        !username.trim() ||
        !password
    ) {
        return res.status(400).json({
            error: 'Username and password are required'
        });
    }   
    // Verificação se o usuário existe no banco de dados
    const existingUser = db.prepare(
    'SELECT id FROM users WHERE username = ?'
    ).get(username);
    if (!existingUser) {
        return res.status(401).json({
            error: 'Invalid username or password'
        });
    }
    // Recuperação do usuário do banco de dados para validação da senha
    const user = db.prepare(
    'SELECT id, username, password FROM users WHERE username = ?'
    ).get(username);

    // Validação da senha utilizando bcrypt para comparar a senha fornecida com o hash armazenado no banco de dados
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
        return res.status(401).json({
            error: 'Invalid username or password'
        });
    }

    const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    console.log('Login successful:', username);

    return res.status(200).json({
        message: 'User logged in successfully',
        token: token
    });

    // Retorno de erro em caso de falha no login do usuário
    } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
        error: 'Internal server error'
    });
}
    })

// Exportação do router para ser utilizado em outros módulos da aplicação
module.exports = router;
