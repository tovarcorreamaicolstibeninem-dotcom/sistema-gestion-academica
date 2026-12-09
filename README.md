# Sistema de Gestión Académica (Cliente Frontend + API REST)

Programa de gestión académica desarrollado para el **Servicio Nacional de Aprendizaje (SENA)** con **HTML5, CSS3 y JavaScript (ES Modules)**, bajo el principio de separación de responsabilidades y conectado a una API REST simulada con `json-server`.

La fecha de nacimiento de los aprendices debe estar entre el **1 de enero de 2011 y la fecha actual**. El registro de instructores no establece un límite de edad.

## Arquitectura del Proyecto

* `db.json`: Capa de persistencia con 6 colecciones (`programas`, `aprendices`, `instructores`, `cursos`, `matriculas`, `calificaciones`).
* `index.html`: Estructura semántica de la interfaz de usuario.
* `srs/css/styles.css`: Hoja de estilos desacoplada y diseño responsivo.
* `js/api.js`: Servicio dedicado exclusivamente a peticiones HTTP (`GET`, `POST`, `PATCH`, `DELETE`) mediante `fetch`.
* `js/app.js`: Punto de entrada, carga de datos y coordinación entre módulos.
* `js/modules/aprendices/`: Registro y gestión de aprendices con correo, fecha de nacimiento entre 2011 y hoy; campos de texto con límite de 30 caracteres y correo con límite de 60.
* `js/modules/instructores/`: Registro, edición y cambio de estado de instructores con correo de hasta 60 caracteres y fecha de nacimiento, sin edad mínima.
* `js/modules/oferta-academica/`: Visualización de programas y cursos.
* `js/modules/matriculas/`: Registro y visualización de matrículas, con observación opcional de hasta 30 caracteres.
* `js/modules/calificaciones/`: Historial y visualización de calificaciones.
* `js/modules/navegacion/`: Pestañas accesibles para mostrar un módulo a la vez.

## Instrucciones de Ejecución

### 1. Levantar el Servidor de Pruebas (Backend simulado)
Asegúrese de tener instalado Node.js y `json-server` (`npm install -g json-server`). En la raíz del proyecto, ejecute en primer plano:

```bash
json-server --watch db.json --port 3000
```

### 2. Ejecutar el Cliente Web
Con el servidor `json-server` activo en el puerto `3000`, abra el cliente web utilizando un servidor local (por ejemplo, la extensión **Live Server** en VS Code sobre `index.html`, o accediendo vía XAMPP en `http://localhost/sistema-gestion-academica/`).

## Evidencia de Funcionamiento Integral

> Agregue aquí las capturas de pantalla que demuestren la ejecución simultánea del cliente web en el navegador y los registros de actividad (`logs`) en la consola de `json-server` (operaciones `GET`, `POST`, `PATCH`, `DELETE` y prueba controlada de error `404`), así como la persistencia en `db.json`.

<!-- Ejemplo:
![Ejecución simultánea cliente y servidor](srs/img/evidencia-funcionamiento.png)
-->
