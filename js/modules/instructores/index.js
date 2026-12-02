import { apiService } from '../../api.js';

export function inicializarModuloInstructores({ state, mostrarNotificacion }) {
  const formEl = document.getElementById('form-instructor');
  const nombreEl = document.getElementById('instructor-nombre');
  const especialidadEl = document.getElementById('instructor-especialidad');
  const guardarBtnEl = document.getElementById('btn-guardar-instructor');
  const cancelarBtnEl = document.getElementById('btn-cancelar-instructor');
  const tablaEl = document.getElementById('tabla-instructores');
  let instructorEditandoId = null;

  function renderizarInstructores() {
    tablaEl.innerHTML = '';

    if (state.instructores.length === 0) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 3;
      cell.textContent = 'No hay instructores registrados.';
      row.appendChild(cell);
      tablaEl.appendChild(row);
      return;
    }

    state.instructores.forEach((instructor) => {
      const row = document.createElement('tr');
      const nombreCell = document.createElement('td');
      const especialidadCell = document.createElement('td');
      const accionesCell = document.createElement('td');
      const editarBtn = document.createElement('button');
      const eliminarBtn = document.createElement('button');

      nombreCell.textContent = instructor.nombre;
      especialidadCell.textContent = instructor.especialidad;

      editarBtn.type = 'button';
      editarBtn.className = 'btn btn-sm btn-toggle';
      editarBtn.dataset.action = 'edit';
      editarBtn.dataset.id = instructor.id;
      editarBtn.textContent = 'Editar';

      eliminarBtn.type = 'button';
      eliminarBtn.className = 'btn btn-sm btn-danger';
      eliminarBtn.dataset.action = 'delete';
      eliminarBtn.dataset.id = instructor.id;
      eliminarBtn.textContent = 'Eliminar';

      accionesCell.append(editarBtn, eliminarBtn);
      row.append(nombreCell, especialidadCell, accionesCell);
      tablaEl.appendChild(row);
    });
  }

  function cancelarEdicion() {
    instructorEditandoId = null;
    formEl.reset();
    guardarBtnEl.textContent = 'Agregar instructor';
    cancelarBtnEl.hidden = true;
  }

  formEl.addEventListener('submit', async (event) => {
    event.preventDefault();

    const datosInstructor = {
      nombre: nombreEl.value.trim(),
      especialidad: especialidadEl.value.trim(),
    };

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
      nombreEl.value = instructor.nombre;
      especialidadEl.value = instructor.especialidad;
      guardarBtnEl.textContent = 'Guardar cambios';
      cancelarBtnEl.hidden = false;
      nombreEl.focus();
      return;
    }

    if (button.dataset.action !== 'delete') return;

    const confirmado = window.confirm(`¿Está seguro de eliminar al instructor ${instructor.nombre}?`);
    if (!confirmado) return;

    try {
      const res = await apiService.deleteInstructor(instructor.id);
      state.instructores = state.instructores.filter(
        (item) => String(item.id) !== String(instructor.id)
      );
      if (String(instructorEditandoId) === String(instructor.id)) cancelarEdicion();
      renderizarInstructores();
      mostrarNotificacion(`HTTP ${res.status} OK: Instructor eliminado correctamente.`, 'ok');
    } catch (error) {
      mostrarNotificacion(`Error HTTP ${error.status || ''}: No se pudo eliminar el instructor.`, 'error');
    }
  });

  return { renderizarInstructores };
}
