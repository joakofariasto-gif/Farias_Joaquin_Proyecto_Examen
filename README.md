
# TaskManager AI

## Descripción

Aplicación web de gestión de tareas que integra inteligencia artificial mediante Google Gemini API. Permite registrar usuarios, iniciar sesión, crear, consultar, actualizar y eliminar tareas, además de generar automáticamente categorías, prioridades y recomendaciones.

Proyecto académico individual correspondiente al Examen Final de Framework de Desarrollo e Inteligencia Artificial.

Autor: Joaquín Farías Torres.
Institución: Universidad Mayor.

## Tecnologías utilizadas

- Node.js 22.13 o superior.
- Express.
- JavaScript.
- HTML5 y CSS3.
- Arquitectura MVC.
- Sequelize ORM.
- SQLite.
- Google Gemini API.
- JWT.
- Helmet.
- Dotenv.
- Git.

## Arquitectura del proyecto

La aplicación utiliza una arquitectura MVC con separación de responsabilidades.

- config/: configuración de la base de datos.
- models/: modelos y relaciones mediante Sequelize.
- controllers/: lógica de negocio.
- routes/: definición de endpoints REST.
- middleware/: autenticación y autorización.
- services/: servicios de seguridad y gestión de JWT.
- public/: interfaz web de usuario.
- ai.js: integración con Google Gemini API.
- server.js: configuración e inicialización del servidor.

## Instalación

1. Descargar o descomprimir el proyecto.
2. Abrir la carpeta en Visual Studio Code.
3. Abrir una terminal.
4. Instalar las dependencias:

    npm install

En Windows, si PowerShell restringe la ejecución de npm, utilizar:

    npm.cmd install

## Configuración de variables de entorno

Crear un archivo .env utilizando .env.example como referencia.

Configurar las siguientes variables:

- PORT: puerto del servidor.
- JWT_SECRET: clave secreta de al menos 32 caracteres.
- GEMINI_API_KEY: clave de acceso a Google Gemini API.
- GEMINI_MODEL: gemini-3.5-flash-lite.

La clave de Gemini puede obtenerse en:

https://aistudio.google.com/apikey

Para generar una clave JWT segura, ejecutar:

    node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

No compartir ni publicar credenciales reales.

## Base de datos y ORM

La aplicación utiliza SQLite mediante Sequelize ORM.

Los modelos principales son:

- User: almacenamiento de usuarios y roles.
- Task: almacenamiento de tareas y resultados de IA.
- RevokedToken: almacenamiento de tokens JWT revocados.

Existe una relación de uno a muchos entre usuarios y tareas.

El archivo taskmanager.sqlite y las tablas necesarias se crean automáticamente mediante Sequelize al iniciar el servidor.

## Ejecución

Ejecutar:

    node server.js

Abrir en el navegador:

    http://localhost:3000

Registrar un usuario e iniciar sesión para acceder a las funcionalidades.

## Endpoints de la API REST

| Método | Endpoint | Funcionalidad |
|---|---|---|
| GET | /api | Consultar estado de la API |
| POST | /auth/register | Registrar usuario |
| POST | /auth/login | Iniciar sesión |
| POST | /auth/logout | Cerrar sesión |
| GET | /auth/me | Consultar usuario autenticado |
| GET | /tasks | Listar tareas |
| POST | /tasks | Crear tarea con IA |
| GET | /tasks/:id | Consultar tarea |
| PUT | /tasks/:id | Actualizar tarea |
| PATCH | /tasks/:id | Actualizar parcialmente una tarea |
| DELETE | /tasks/:id | Eliminar tarea |

Los endpoints protegidos requieren autenticación mediante Bearer Token.

## Roles y autorización

- Usuario: puede gestionar exclusivamente sus propias tareas.
- Administrador: puede acceder y gestionar las tareas de todos los usuarios.

El registro público asigna automáticamente el rol usuario.

Los privilegios administrativos deben asignarse de manera controlada.

## Integración de inteligencia artificial

El módulo ai.js se comunica con Google Gemini API para analizar el título y la descripción de cada tarea.

El resultado contiene:

- Categoría.
- Prioridad.
- Recomendación.

Las respuestas se procesan en formato JSON y se validan antes de almacenarse en SQLite.

Se comprueban las categorías permitidas, los niveles de prioridad, el tipo de dato y la longitud de las recomendaciones.

Si el servicio de IA no está disponible, la tarea se guarda sin clasificación automática, manteniendo la funcionalidad principal.

## Seguridad

- Autenticación mediante JWT.
- Autorización basada en roles y propiedad de las tareas.
- Revocación de tokens al cerrar sesión.
- Contraseñas protegidas mediante scrypt.
- Acceso a datos mediante Sequelize ORM.
- Validación de entradas.
- Medidas de prevención frente a SQL Injection y XSS.
- Cabeceras de seguridad mediante Helmet.
- Credenciales protegidas mediante variables de entorno.
- Manejo controlado de errores.
- Validación de respuestas generadas por IA.
- Exclusión de archivos sensibles mediante .gitignore.

No se debe ingresar información personal o confidencial en las tareas, debido a que su contenido se envía a un servicio externo de inteligencia artificial.

## Pruebas realizadas

- Conexión y sincronización mediante Sequelize.
- Registro e inicio de sesión de usuarios.
- Operaciones CRUD.
- Consumo de API REST.
- Rechazo de accesos sin autenticación.
- Rechazo de tokens inválidos.
- Validación de datos de entrada.
- Control de acceso entre usuarios.
- Diferenciación de permisos administrativos.
- Pruebas frente a SQL Injection y XSS.
- Revocación de tokens JWT.
- Generación de resultados mediante Gemini.
- Validación de coherencia de respuestas de IA.
- Prueba de resistencia frente a prompt injection.
- Manejo de errores del servicio externo de IA.

## Control de versiones

El proyecto utiliza Git para gestionar el código fuente.

El archivo .gitignore excluye credenciales reales, dependencias, bases de datos locales y archivos temporales.

## Limitaciones

- La clasificación automática depende de la disponibilidad de Gemini API.
- Las respuestas de inteligencia artificial pueden presentar errores.
- Las medidas de seguridad implementadas no garantizan protección absoluta frente a todas las vulnerabilidades.
- La aplicación está diseñada para un entorno académico local.

## Mejoras futuras

- Incorporar pruebas automatizadas.
- Implementar límites de solicitudes.
- Mejorar el rendimiento mediante paginación de tareas.
- Incorporar registros de auditoría.
- Implementar migraciones de base de datos.
- Fortalecer la gestión de sesiones.

## Uso de inteligencia artificial durante el desarrollo

Se utilizó ChatGPT como herramienta de apoyo para la adaptación del código, reorganización de la arquitectura MVC, integración de Sequelize ORM, resolución de errores y orientación durante las pruebas funcionales.

El código y las funcionalidades fueron revisados mediante pruebas de ejecución, validación y seguridad.
