# Demo pública de Gestión Académica

Esta copia es una demostración del programa de gestión académica desarrollado para el **Servicio Nacional de Aprendizaje (SENA)**. Usa datos totalmente ficticios y reúne la página y la API en un solo servicio; no contiene la base `db.json` del proyecto original.
La fecha de nacimiento de los aprendices debe estar entre el **1 de enero de 2011 y la fecha actual**. El registro de instructores no establece un límite de edad.
El límite de correo electrónico es de **60 caracteres** en ambos formularios.

## Probar localmente

```bash
npm install
npm start
```

Abre `http://localhost:3000`.

## Publicar en Render

1. Crea un repositorio nuevo para esta demo. Copia únicamente el contenido de esta carpeta (`demo-publico`) al nuevo repositorio.
2. No conectes el repositorio original: es público y contiene la base de datos real del proyecto.
3. En Render, crea un **Blueprint** y conecta el repositorio nuevo. Render detectará `render.yaml` y configurará el servicio web.
4. Cuando el despliegue termine, Render mostrará una URL pública para compartir.

El plan gratuito de Render puede suspender el servicio tras un periodo sin uso y su disco no es persistente. Los cambios hechos en los datos de demostración pueden reiniciarse al reiniciar o volver a desplegar el servicio.
