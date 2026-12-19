'use strict';

const { verifyToken } = require('../services/jwt');

async function authenticate(req, res, next) {
    const header = req.headers.authorization || '';

    if (!header.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Autenticación requerida.'
        });
    }

    const auth = await verifyToken(header.slice(7));

    if (!auth) {
        return res.status(401).json({
            error: 'Token inválido o expirado.'
        });
    }

    req.user = auth.user;
    req.tokenPayload = auth.payload;

    next();
}

function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Autenticación requerida.'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Permisos insuficientes.'
            });
        }

        next();
    };
}

module.exports = {
    authenticate,
    authorize
};