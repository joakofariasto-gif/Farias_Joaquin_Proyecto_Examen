'use strict';

const crypto = require('node:crypto');
const { User, RevokedToken } = require('../models');

const SECRET = process.env.JWT_SECRET;

const b64 = value =>
    Buffer.from(JSON.stringify(value)).toString('base64url');

function generateToken(user) {
    const now = Math.floor(Date.now() / 1000);

    const header = {
        alg: 'HS256',
        typ: 'JWT'
    };

    const payload = {
        sub: user.id,
        role: user.role,
        jti: crypto.randomUUID(),
        iat: now,
        exp: now + 3600
    };

    const body = `${b64(header)}.${b64(payload)}`;

    const signature = crypto
        .createHmac('sha256', SECRET)
        .update(body)
        .digest('base64url');

    return `${body}.${signature}`;
}

async function verifyToken(token) {
    try {
        const parts = token.split('.');

        if (parts.length !== 3) return null;

        const signature = crypto
            .createHmac('sha256', SECRET)
            .update(parts[0] + '.' + parts[1])
            .digest();

        const received = Buffer.from(parts[2], 'base64url');

        if (signature.length !== received.length ||
            !crypto.timingSafeEqual(signature, received)) {
            return null;
        }

        const header = JSON.parse(
            Buffer.from(parts[0], 'base64url')
        );

        if (header.alg !== 'HS256') return null;

        const payload = JSON.parse(
            Buffer.from(parts[1], 'base64url')
        );

        if (!Number.isInteger(payload.exp) ||
            payload.exp <= Date.now() / 1000 ||
            !payload.jti) {
            return null;
        }

        const revoked = await RevokedToken.findByPk(
            payload.jti
        );

        if (revoked) return null;

        const user = await User.findByPk(payload.sub, {
            attributes: ['id', 'name', 'email', 'role']
        });

        return user ? { user, payload } : null;

    } catch {
        return null;
    }
}

module.exports = {
    generateToken,
    verifyToken
};