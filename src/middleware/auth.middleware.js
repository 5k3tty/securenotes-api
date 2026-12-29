// Middleware de autenticação para proteger rotas da API de notas privadas.
const jwt = require('jsonwebtoken');

// Função middleware que verifica a presença e validade do token JWT no cabeçalho de autorização das requisições.
function authMiddleware(req, res, next) {
    try {
    
    if (!req.headers.authorization) {
        return res.status(401).json({
            error: 'Authorization header missing'
        });
    }

    const token = req.headers.authorization.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        console.log('Token verified successfully:', decoded);
        next(); 

    } catch (error) {
        return res.status(401).json({
            error: 'Invalid or expired token'
        });
    }

    } catch (error) {
        console.error('Error in authMiddleware:', error);
        return res.status(500).json({
            error: 'Internal server error'
        });
    }
}

module.exports = authMiddleware;