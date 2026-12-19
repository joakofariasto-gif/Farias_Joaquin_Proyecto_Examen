'use strict';

const express = require('express');
const taskController = require('../controllers/taskController');

const {
    authenticate,
    authorize
} = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.use(authorize('usuario', 'administrador'));

router.get('/', taskController.list);

router.post('/', taskController.create);

router.get('/:id', taskController.get);

router.put('/:id', taskController.update);

router.patch('/:id', taskController.update);

router.delete('/:id', taskController.remove);

module.exports = router;