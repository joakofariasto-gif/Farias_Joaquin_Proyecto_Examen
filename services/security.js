'use strict';

const crypto = require('node:crypto');

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');

    const hash = crypto.scryptSync(
        password, salt, 64
    ).toString('hex');

    return salt + ':' + hash;
}

function verifyPassword(password, storedHash) {
    try {
        const [salt, hash] = storedHash.split(':');

        const calculated = crypto.scryptSync(
            password, salt, 64
        );

        const stored = Buffer.from(hash, 'hex');

        return calculated.length === stored.length &&
            crypto.timingSafeEqual(calculated, stored);

    } catch {
        return false;
    }
}

function validText(value, max) {
    return typeof value === 'string' &&
        value.trim().length > 0 &&
        value.trim().length <= max &&
        !/[<>]/.test(value);
}

module.exports = {
    hashPassword,
    verifyPassword,
    validText
};