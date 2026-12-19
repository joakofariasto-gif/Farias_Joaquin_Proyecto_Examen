'use strict';

const { Task } = require('../models');
const { validText } = require('../services/security');
const { analyzeTask } = require('../ai');

async function list(req, res, next) {
    try {
        const where = req.user.role === 'administrador'
            ? {}
            : { user_id: req.user.id };

        const tasks = await Task.findAll({
            where,
            order: [['id', 'ASC']]
        });

        return res.status(200).json({ tasks });

    } catch (error) {
        next(error);
    }
}

async function create(req, res, next) {
    try {
        const { title, description = '' } = req.body || {};

        if (
            !validText(title, 120) ||
            typeof description !== 'string' ||
            description.length > 1000 ||
            /[<>]/.test(description)
        ) {
            return res.status(400).json({
                error: 'Título o descripción inválidos.'
            });
        }

        let analysis = {
            categoria: null,
            prioridad: null,
            recomendacion: null
        };

        let aiStatus = 'disponible';

        try {
            analysis = await analyzeTask(
                title.trim(),
                description
            );
        } catch {
            aiStatus = 'no_disponible';
            console.warn('No fue posible analizar la tarea con IA.');
        }

        const task = await Task.create({
            title: title.trim(),
            description,
            user_id: req.user.id,
            categoria: analysis.categoria,
            prioridad: analysis.prioridad,
            recomendacion: analysis.recomendacion
        });

        return res.status(201).json({
            message: 'Tarea creada',
            id: task.id,
            estado_ia: aiStatus,
            analisis: analysis
        });

    } catch (error) {
        next(error);
    }
}

async function findAuthorizedTask(req, res) {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({
            error: 'Identificador inválido.'
        });
        return null;
    }

    const task = await Task.findByPk(id);

    if (!task) {
        res.status(404).json({
            error: 'Tarea no encontrada.'
        });
        return null;
    }

    if (
        task.user_id !== req.user.id &&
        req.user.role !== 'administrador'
    ) {
        res.status(403).json({
            error: 'No tienes permisos sobre esta tarea.'
        });
        return null;
    }

    return task;
}

async function get(req, res, next) {
    try {
        const task = await findAuthorizedTask(req, res);

        if (!task) return;

        return res.status(200).json({ task });

    } catch (error) {
        next(error);
    }
}

async function update(req, res, next) {
    try {
        const task = await findAuthorizedTask(req, res);

        if (!task) return;

        const { title, description, completed } = req.body || {};

        if (
            (title !== undefined && !validText(title, 120)) ||
            (description !== undefined &&
                (typeof description !== 'string' ||
                 description.length > 1000 ||
                 /[<>]/.test(description))) ||
            (completed !== undefined &&
                typeof completed !== 'boolean')
        ) {
            return res.status(400).json({
                error: 'Datos inválidos.'
            });
        }

        await task.update({
            title: title === undefined
                ? task.title : title.trim(),
            description: description === undefined
                ? task.description : description,
            completed: completed === undefined
                ? task.completed : completed
        });

        return res.status(200).json({
            message: 'Tarea actualizada'
        });

    } catch (error) {
        next(error);
    }
}

async function remove(req, res, next) {
    try {
        const task = await findAuthorizedTask(req, res);

        if (!task) return;

        await task.destroy();

        return res.status(200).json({
            message: 'Tarea eliminada'
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    list,
    create,
    get,
    update,
    remove
};