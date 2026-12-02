import { apiService } from '../../api.js';

export function inicializarModuloAprendices({ state, mostrarNotificacion, actualizarSelectoresMatricula }) {
  const tablaAprendicesEl = document.getElementById('tabla-aprendices');
  const formAprendizEl = document.getElementById('form-aprendiz');

  function renderizarAprendices() {
    tablaAprendicesEl.innerHTML = '';

    state.aprendices.forEach((aprendiz) => {
      const tr = document.createElement('tr');
      const badgeClass = aprendiz.estado === 'Activo' ? 'badge-activo' : 'badge-inactivo';

      tr.innerHTML = `
        <td>${aprendiz.documento}</td>
        <td>${aprendiz.nombreCompleto}</td>
        <td>${aprendiz.ciudad}</td>
        <td><span class="badge ${badgeClass}">${aprendiz.estado}</span></td>
        <td>
          <button class="btn btn-sm btn-toggle" data-action="toggle" data-id="${aprendiz.id}">
            Cambiar Estado
          </button>
          <button class="btn btn-sm btn-danger" data-action="delete" data-id="${aprendiz.id}">
            Eliminar
          </button>
        </td>
      `;
      tablaAprendicesEl.appendChild(tr);
    });
  }

  formAprendizEl.addEventListener('submit', async (e) => {
    e.preventDefault();

    const documento = document.getElementById('documento').value.trim();
    const nombreCompleto = document.getElementById('nombreCompleto').value.trim();
    const ciudad = document.getElementById('ciudad').value.trim();
    const estado = document.getElementById('estado').value;

    const existeDocumento = state.aprendices.some((aprendiz) => aprendiz.documento === documento);
    if (existeDocumento) {
      mostrarNotificacion(
        `Validación rechazada: Ya existe un aprendiz registrado con el documento ${documento}.`,
        'error'
      );
      return;
    }

    try {
      const res = await apiService.createAprendiz({
        documento,
        nombreCompleto,
        ciudad,
        estado,
      });

      state.aprendices.push(res.data);
      renderizarAprendices();
      actualizarSelectoresMatricula();
      formAprendizEl.reset();

      mostrarNotificacion(
        `HTTP ${res.status} Created: Aprendiz "${res.data.nombreCompleto}" registrado con éxito.`,
        'ok'
      );
    } catch (error) {
      mostrarNotificacion(`Error HTTP ${error.status || ''}: No se pudo registrar el aprendiz.`, 'error');
    }
  });

  tablaAprendicesEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const { action, id } = btn.dataset;
    const aprendiz = state.aprendices.find((item) => String(item.id) === String(id));
    if (!aprendiz) return;

    if (action === 'toggle') {
      const nuevoEstado = aprendiz.estado === 'Activo' ? 'Inactivo' : 'Activo';
      try {
        const res = await apiService.updateAprendizEstado(id, nuevoEstado);
        aprendiz.estado = res.data.estado;
        renderizarAprendices();

        mostrarNotificacion(
          `HTTP ${res.status} OK: Estado de ${aprendiz.nombreCompleto} actualizado a "${nuevoEstado}".`,
          'ok'
        );
      } catch (error) {
        mostrarNotificacion(`Error HTTP ${error.status || ''}: No se pudo actualizar el estado.`, 'error');
      }
    }

    if (action === 'delete') {
      const confirmado = window.confirm(
        `¿Está seguro de eliminar al aprendiz ${aprendiz.nombreCompleto} (Doc: ${aprendiz.documento})?`
      );
      if (!confirmado) return;

      try {
        const res = await apiService.deleteAprendiz(id);
        state.aprendices = state.aprendices.filter((item) => String(item.id) !== String(id));
        renderizarAprendices();
        actualizarSelectoresMatricula();

        mostrarNotificacion(
          `HTTP ${res.status} OK: Registro del aprendiz eliminado correctamente.`,
          'ok'
        );
      } catch (error) {
        mostrarNotificacion(`Error HTTP ${error.status || ''}: No se pudo eliminar el registro.`, 'error');
      }
    }
  });

  return { renderizarAprendices };
}
