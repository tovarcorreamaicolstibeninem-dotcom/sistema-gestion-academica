import { apiService } from '../../api.js';
import { obtenerFechaMaximaNacimiento } from '../../utils/fechas.js';

const LIMITE_CARACTERES = 30;
const LIMITE_CORREO = 60;

export function inicializarModuloInstructores({ state, mostrarNotificacion }) {
  const formEl = document.getElementById('form-instructor');
  const nombreEl = document.getElementById('instructor-nombre');
  const correoEl = document.getElementById('instructor-correo');
  const fechaNacimientoEl = document.getElementById('instructor-fecha-nacimiento');
  const especialidadEl = document.getElementById('instructor-especialidad');
  const estadoEl = document.getElementById('instructor-estado');
  const contadorNombreEl = document.getElementById('contador-instructor-nombre');
  const contadorCorreoEl = document.getElementById('contador-instructor-correo');
  const contadorEspecialidadEl = document.getElementById('contador-instructor-especialidad');
  const guardarBtnEl = document.getElementById('btn-guardar-instructor');
  const cancelarBtnEl = document.getElementById('btn-cancelar-instructor');
  const tablaEl = document.getElementById('tabla-instructores');
  let instructorEditandoId = null;
  let instructorOriginal = null;
  fechaNacimientoEl.max = obtenerFechaMaximaNacimiento(0);

  function renderizarInstructores() {
    tablaEl.innerHTML = '';

    if (state.instructores.length === 0) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 6;
      cell.textContent = 'No hay instructores registrados.';
      row.appendChild(cell);
      tablaEl.appendChild(row);
      return;
    }

    state.instructores.forEach((instructor) => {
      const row = document.createElement('tr');
      const nombreCell = document.createElement('td');
      const correoCell = document.createElement('td');
      const fechaNacimientoCell = document.createElement('td');
      const especialidadCell = document.createElement('td');
      const estadoCell = document.createElement('td');
      const accionesCell = document.createElement('td');
      const editarBtn = document.createElement('button');
      const cambiarEstadoBtn = document.createElement('button');
      const estado = instructor.estado || 'Activo';
      const estadoBadge = document.createElement('span');

      nombreCell.textContent = instructor.nombre;
      correoCell.textContent = instructor.correo || 'No registrado';
      fechaNacimientoCell.textContent = instructor.fechaNacimiento || 'No registrada';
      especialidadCell.textContent = instructor.especialidad;
      estadoBadge.className = `badge ${estado === 'Activo' ? 'badge-activo' : 'badge-inactivo'}`;
      estadoBadge.textContent = estado;
      estadoCell.appendChild(estadoBadge);

      editarBtn.type = 'button';
      editarBtn.className = 'btn btn-sm btn-toggle';
      editarBtn.dataset.action = 'edit';
      editarBtn.dataset.id = instructor.id;
      editarBtn.textContent = 'Editar';

      cambiarEstadoBtn.type = 'button';
      cambiarEstadoBtn.className = 'btn btn-sm btn-toggle';
      cambiarEstadoBtn.dataset.action = 'toggle';
      cambiarEstadoBtn.dataset.id = instructor.id;
      cambiarEstadoBtn.textContent = estado === 'Activo' ? 'Desactivar' : 'Activar';

      accionesCell.append(editarBtn, cambiarEstadoBtn);
      row.append(
        nombreCell,
        correoCell,
        fechaNacimientoCell,
        especialidadCell,
        estadoCell,
        accionesCell
      );
      tablaEl.appendChild(row);
    });
  }

  function cancelarEdicion() {
    instructorEditandoId = null;
    instructorOriginal = null;
    nombreEl.maxLength = LIMITE_CARACTERES;
    correoEl.maxLength = LIMITE_CORREO;
    especialidadEl.maxLength = LIMITE_CARACTERES;
    formEl.reset();
    actualizarContador(nombreEl, contadorNombreEl, 'nombre');
    actualizarContador(correoEl, contadorCorreoEl, 'correo', LIMITE_CORREO);
    actualizarContador(especialidadEl, contadorEspecialidadEl, 'especialidad');
    guardarBtnEl.textContent = 'Agregar instructor';
    cancelarBtnEl.hidden = true;
  }

  function actualizarContador(input, contador, campo, limite = LIMITE_CARACTERES) {
    const longitud = input.value.length;
    const valorExistenteSinCambios =
      instructorOriginal &&
      longitud > limite &&
      input.value === instructorOriginal[campo];

    if (valorExistenteSinCambios) {
      contador.classList.remove('field-hint-error');
      contador.textContent = `${longitud} caracteres (valor existente sin cambios).`;
      return;
    }

    contador.classList.toggle('field-hint-error', longitud >= limite);
    if (longitud > limite) {
      contador.textContent = `Error: ${longitud}/${limite}. Reduce el texto.`;
    } else if (longitud === limite) {
      contador.textContent = `Límite máximo alcanzado (${longitud}/${limite} caracteres).`;
    } else {
      contador.textContent = `${longitud}/${limite} caracteres`;
    }
  }

  nombreEl.addEventListener('input', () =>
    actualizarContador(nombreEl, contadorNombreEl, 'nombre')
  );
  correoEl.addEventListener('input', () =>
    actualizarContador(correoEl, contadorCorreoEl, 'correo', LIMITE_CORREO)
  );
  especialidadEl.addEventListener('input', () =>
    actualizarContador(especialidadEl, contadorEspecialidadEl, 'especialidad')
  );

  formEl.addEventListener('submit', async (event) => {
    event.preventDefault();

    const datosInstructor = {
      nombre: nombreEl.value.trim(),
      correo: correoEl.value.trim(),
      fechaNacimiento: fechaNacimientoEl.value,
      especialidad: especialidadEl.value.trim(),
      estado: estadoEl.value,
    };

    const campoExcedido = [
      ['nombre', datosInstructor.nombre, LIMITE_CARACTERES],
      ['correo', datosInstructor.correo, LIMITE_CORREO],
      ['especialidad', datosInstructor.especialidad, LIMITE_CARACTERES],
    ].find(
      ([campo, valor, limite]) =>
        valor.length > limite &&
        (!instructorOriginal || valor !== instructorOriginal[campo])
    );
    if (campoExcedido) {
      const nombreCampo = {
        nombre: 'El nombre',
        correo: 'El correo',
        especialidad: 'La especialidad',
      }[campoExcedido[0]];
      mostrarNotificacion(
        `${nombreCampo} no puede superar los ${campoExcedido[2]} caracteres.`,
        'error'
      );
      return;
    }

    try {
      if (instructorEditandoId !== null) {
        const res = await apiService.updateInstructor(instructorEditandoId, datosInstructor);
        state.instructores = state.instructores.map((instructor) =>
          String(instructor.id) === String(instructorEditandoId) ? res.data : instructor
        );
        cancelarEdicion();
        renderizarInstructores();
        mostrarNotificacion(`HTTP ${res.status} OK: Instructor actualizado correctamente.`, 'ok');
        return;
      }

      const res = await apiService.createInstructor(datosInstructor);
      state.instructores.push(res.data);
      cancelarEdicion();
      renderizarInstructores();
      mostrarNotificacion(`HTTP ${res.status} Created: Instructor agregado correctamente.`, 'ok');
    } catch (error) {
      const accion = instructorEditandoId !== null ? 'actualizar' : 'agregar';
      mostrarNotificacion(`Error HTTP ${error.status || ''}: No se pudo ${accion} el instructor.`, 'error');
    }
  });

  cancelarBtnEl.addEventListener('click', cancelarEdicion);

  tablaEl.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    const instructor = state.instructores.find(
      (item) => String(item.id) === String(button.dataset.id)
    );
    if (!instructor) return;

    if (button.dataset.action === 'edit') {
      instructorEditandoId = instructor.id;
      instructorOriginal = instructor;
      nombreEl.maxLength = Math.max(LIMITE_CARACTERES, instructor.nombre.length);
      correoEl.maxLength = Math.max(LIMITE_CORREO, (instructor.correo || '').length);
      especialidadEl.maxLength = Math.max(LIMITE_CARACTERES, instructor.especialidad.length);
      nombreEl.value = instructor.nombre;
      correoEl.value = instructor.correo || '';
      fechaNacimientoEl.value = instructor.fechaNacimiento || '';
      especialidadEl.value = instructor.especialidad;
      estadoEl.value = instructor.estado || 'Activo';
      actualizarContador(nombreEl, contadorNombreEl, 'nombre');
      actualizarContador(correoEl, contadorCorreoEl, 'correo', LIMITE_CORREO);
      actualizarContador(especialidadEl, contadorEspecialidadEl, 'especialidad');
      guardarBtnEl.textContent = 'Guardar cambios';
      cancelarBtnEl.hidden = false;
      nombreEl.focus();
      return;
    }

    if (button.dataset.action !== 'toggle') return;

    try {
      const nuevoEstado = (instructor.estado || 'Activo') === 'Activo' ? 'Inactivo' : 'Activo';
      const res = await apiService.updateInstructor(instructor.id, { estado: nuevoEstado });
      state.instructores = state.instructores.map((item) =>
        String(item.id) === String(instructor.id) ? res.data : item
      );
      if (String(instructorEditandoId) === String(instructor.id)) {
        instructorOriginal = res.data;
        estadoEl.value = res.data.estado;
      }
      renderizarInstructores();
      mostrarNotificacion(
        `HTTP ${res.status} OK: ${instructor.nombre} ahora está ${nuevoEstado.toLowerCase()}.`,
        'ok'
      );
    } catch (error) {
      mostrarNotificacion(
        `Error HTTP ${error.status || ''}: No se pudo cambiar el estado del instructor.`,
        'error'
      );
    }
  });

  return { renderizarInstructores };
}
