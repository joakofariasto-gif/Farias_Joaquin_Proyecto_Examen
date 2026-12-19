'use strict';

require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const path = require('node:path');

const PORT = Number(process.env.PORT || 3000);
const SECRET = process.env.JWT_SECRET;

if (!SECRET || SECRET.length < 32) {
    console.error(
        'Configura JWT_SECRET con al menos 32 caracteres.'
    );
    process.exit(1);
}

const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

// Seguridad y configuración
app.use(helmet());

app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// Interfaz web
app.use(express.static(
    path.join(__dirname, 'public')
));

// Rutas de la API REST
app.use('/auth', authRoutes);
app.use('/tasks', taskRoutes);

// Estado de la API
app.get('/api', (req, res) => {
    res.status(200).json({
        message: 'TaskManager AI API activa',
        architecture: 'MVC',
        orm: 'Sequelize',
        database: 'SQLite'
    });
});

// Rutas inexistentes
app.use((req, res) => {
    res.status(404).json({
        error: 'Ruta no encontrada.'
    });
});

// Manejo centralizado de errores
app.use((err, req, res, next) => {

    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            error: 'Solicitud demasiado grande.'
        });
    }

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            error: 'JSON inválido.'
        });
    }

    if (err.name === 'SequelizeValidationError') {
        return res.status(400).json({
            error: 'Datos inválidos.'
        });
    }

    console.error(err.message);

    return res.status(500).json({
        error: 'Error interno del servidor.'
    });
});

// Inicialización de la aplicación
async function startServer() {
    try {
        await sequelize.authenticate();

        console.log('Conexion ORM exitosa');

        await sequelize.sync();

        console.log('Modelos sincronizados');

        app.listen(PORT, () => {
            console.log(
                `TaskManager AI en http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error(
            'Error al iniciar el servidor:',
            error.message
        );

        process.exit(1);
    }
}

startServer();