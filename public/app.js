'use strict';

let token = null;

const $ = id => document.getElementById(id);

function showMessage(message, error = false) {
    $('message').textContent = message;
    $('message').className = error ? 'error' : 'success';
}

async function api(url, method = 'GET', data) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        method,
        headers,
        body: data === undefined
            ? undefined
            : JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || 'Error de conexión.');
    }

    return result;
}

$('register-form').addEventListener('submit', async e => {
    e.preventDefault();

    try {
        await api('/auth/register', 'POST', {
            name: $('register-name').value,
            email: $('register-email').value,
            password: $('register-password').value
        });

        $('register-form').reset();

        showMessage('Cuenta creada. Ahora inicia sesión.');
    } catch (error) {
        showMessage(error.message, true);
    }
});

$('login-form').addEventListener('submit', async e => {
    e.preventDefault();

    try {
        const result = await api('/auth/login', 'POST', {
            email: $('login-email').value,
            password: $('login-password').value
        });

        token = result.token;

        $('auth-section').hidden = true;
        $('dashboard').hidden = false;
        $('welcome').textContent = `Hola, ${result.user.name}`;

        $('login-form').reset();

        await loadTasks();

        showMessage('Sesión iniciada correctamente.');
    } catch (error) {
        showMessage(error.message, true);
    }
});

$('logout-button').addEventListener('click', async () => {
    try {
        await api('/auth/logout', 'POST');
        showMessage('Sesión cerrada correctamente.');
    } catch {
        showMessage('Sesión local cerrada.', true);
    } finally {
        token = null;

        $('dashboard').hidden = true;
        $('auth-section').hidden = false;
        $('tasks-list').replaceChildren();
    }
});

$('task-form').addEventListener('submit', async e => {
    e.preventDefault();

    const button = e.target.querySelector('button');

    button.disabled = true;
    button.textContent = 'Analizando con IA...';

    try {
        const result = await api('/tasks', 'POST', {
            title: $('task-title').value,
            description: $('task-description').value
        });

        $('task-form').reset();

        await loadTasks();

        if (result.estado_ia === 'disponible') {
            showMessage('Tarea creada y analizada con IA.');
        } else {
            showMessage(
                'Tarea guardada. El servicio de IA no está disponible.',
                true
            );
        }
    } catch (error) {
        showMessage(error.message, true);
    } finally {
        button.disabled = false;
        button.textContent = 'Crear tarea con IA';
    }
});

function addText(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.appendChild(element);
    return element;
}

async function loadTasks() {
    const result = await api('/tasks');
    const container = $('tasks-list');

    container.replaceChildren();

    if (result.tasks.length === 0) {
        addText(container, 'p', 'No hay tareas registradas.');
        return;
    }

    for (const task of result.tasks) {
        const card = document.createElement('article');

        card.className = task.completed
            ? 'task completed'
            : 'task';

        addText(card, 'h3', task.title);
        addText(card, 'p', task.description || 'Sin descripción');

        addText(
            card,
            'p',
            task.completed
                ? 'Estado: Completada'
                : 'Estado: Pendiente'
        );

        const analysis = document.createElement('div');
        analysis.className = 'ai-result';

        addText(analysis, 'h4', 'Análisis de inteligencia artificial');

        addText(
            analysis,
            'p',
            `Categoría: ${task.categoria || 'Sin clasificación'}`
        );

        addText(
            analysis,
            'p',
            `Prioridad: ${task.prioridad || 'No disponible'}`
        );

        addText(
            analysis,
            'p',
            `Recomendación: ${task.recomendacion || 'No disponible'}`
        );

        card.appendChild(analysis);

        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const complete = addText(
            actions,
            'button',
            task.completed ? 'Marcar pendiente' : 'Completar'
        );

        complete.addEventListener('click', async () => {
            try {
                await api(`/tasks/${task.id}`, 'PUT', {
                    completed: !task.completed
                });

                await loadTasks();
                showMessage('Tarea actualizada.');
            } catch (error) {
                showMessage(error.message, true);
            }
        });

        const remove = addText(actions, 'button', 'Eliminar');
        remove.className = 'delete-button';

        remove.addEventListener('click', async () => {
            if (!confirm('¿Deseas eliminar esta tarea?')) {
                return;
            }

            try {
                await api(`/tasks/${task.id}`, 'DELETE');
                await loadTasks();
                showMessage('Tarea eliminada.');
            } catch (error) {
                showMessage(error.message, true);
            }
        });

        card.appendChild(actions);
        container.appendChild(card);
    }
}