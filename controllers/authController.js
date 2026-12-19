'use strict';

const { User, RevokedToken } = require('../models');

const {
    hashPassword,
    verifyPassword,
    validText
} = require('../services/security');

const { generateToken } = require('../services/jwt');

function publicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };
}

async function register(req, res, next) {
    try {
        const { name, email, password } = req.body || {};

        if (
            !validText(name, 80) ||
            typeof email !== 'string' ||
            !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
            email.length > 150 ||
            typeof password !== 'string' ||
            password.length < 8 ||
            password.length > 128
        ) {
            return res.status(400).json({
                error: 'Nombre, correo o contraseña inválidos.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existing = await User.findOne({
            where: { email: normalizedEmail }
        });

        if (existing) {
            return res.status(409).json({
                error: 'El correo ya está registrado.'
            });
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password_hash: hashPassword(password),
            role: 'usuario'
        });

        return res.status(201).json({
            message: 'Usuario creado',
            user: publicUser(user)
        });

    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                error: 'El correo ya está registrado.'
            });
        }

        next(error);
    }
}

async function login(req, res, next) {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            password.length > 128
        ) {
            return res.status(401).json({
                error: 'Credenciales incorrectas.'
            });
        }

        const user = await User.findOne({
            where: {
                email: email.trim().toLowerCase()
            }
        });

        if (!user || !verifyPassword(password, user.password_hash)) {
            return res.status(401).json({
                error: 'Credenciales incorrectas.'
            });
        }

        return res.status(200).json({
            token: generateToken(user),
            token_type: 'Bearer',
            expires_in: 3600,
            user: publicUser(user)
        });

    } catch (error) {
        next(error);
    }
}

function me(req, res) {
    return res.status(200).json({
        user: publicUser(req.user)
    });
}

async function logout(req, res, next) {
    try {
        await RevokedToken.findOrCreate({
            where: {
                jti: req.tokenPayload.jti
            },
            defaults: {
                exp: req.tokenPayload.exp
            }
        });

        return res.status(200).json({
            message: 'Sesión cerrada; token revocado.'
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    register,
    login,
    me,
    logout
};