import { apiService } from '../../api.js';
import { fechaNacimientoEnRango, obtenerFechaMaximaNacimiento } from '../../utils/fechas.js';

const LIMITE_CARACTERES = 30;
const LIMITE_CORREO = 60;

export function inicializarModuloAprendices({ state, mostrarNotificacion, actualizarSelectoresMatricula }) {
  const tablaAprendicesEl = document.getElementById('tabla-aprendices');
  const formAprendizEl = document.getElementById('form-aprendiz');
  const documentoEl = document.getElementById('documento');
  const nombreCompletoEl = document.getElementById('nombreCompleto');
  const correoEl = document.getElementById('correo-aprendiz');
  const fechaNacimientoEl = document.getElementById('fecha-nacimiento-aprendiz');
  const ciudadEl = document.getElementById('ciudad');
  const contadorDocumentoEl = document.getElementById('contador-documento');
  const contadorNombreEl = document.getElementById('contador-nombre-aprendiz');
  const contadorCorreoEl = document.getElementById('contador-correo-aprendiz');
  const contadorCiudadEl = document.getElementById('contador-ciudad');
  fechaNacimientoEl.min = '2011-01-01';
  fechaNacimientoEl.max = obtenerFechaMaximaNacimiento(0);

  function validarFechaNacimiento() {
    const fechaValida = fechaNacimientoEnRango(
      fechaNacimientoEl.value,
      fechaNacimientoEl.min,
      fechaNacimientoEl.max
    );
    fechaNacimientoEl.setCustomValidity(
      fechaNacimientoEl.value && !fechaValida
        ? 'La fecha debe estar entre el 01/01/2011 y hoy.'
        : ''
    );
  }

  fechaNacimientoEl.addEventListener('input', validarFechaNacimiento);
  fechaNacimientoEl.addEventListener('change', validarFechaNacimiento);

  function actualizarContador(input, contador, limite = LIMITE_CARACTERES) {
    const longitud = input.value.length;
    contador.classList.toggle('field-hint-error', longitud >= limite);
    if (longitud > limite) {
      contador.textContent = `Error: ${longitud}/${limite}. Reduce el texto.`;
    } else if (longitud === limite) {
      contador.textContent = `Límite máximo alcanzado (${longitud}/${limite} caracteres).`;
    } else {
      contador.textContent = `${longitud}/${limite} caracteres`;
    }
  }

  [
    [documentoEl, contadorDocumentoEl, LIMITE_CARACTERES],
    [nombreCompletoEl, contadorNombreEl, LIMITE_CARACTERES],
    [correoEl, contadorCorreoEl, LIMITE_CORREO],
    [ciudadEl, contadorCiudadEl, LIMITE_CARACTERES],
  ].forEach(([input, contador, limite]) => {
    input.addEventListener('input', () => actualizarContador(input, contador, limite));
  });

  function renderizarAprendices() {
    tablaAprendicesEl.innerHTML = '';

    state.aprendices.forEach((aprendiz) => {
      const tr = document.createElement('tr');
      const badgeClass = aprendiz.estado === 'Activo' ? 'badge-activo' : 'badge-inactivo';
      const datos = [
        aprendiz.documento,
        aprendiz.nombreCompleto,
        aprendiz.correo || 'No registrado',
        aprendiz.fechaNacimiento || 'No registrada',
        aprendiz.ciudad,
      ];

      datos.forEach((dato) => {
        const cell = document.createElement('td');
        cell.textContent = dato || '—';
        tr.appendChild(cell);
      });

      const estadoCell = document.createElement('td');
      const estadoBadge = document.createElement('span');
      estadoBadge.className = `badge ${badgeClass}`;
      estadoBadge.textContent = aprendiz.estado || 'Sin estado';
      estadoCell.appendChild(estadoBadge);
      tr.appendChild(estadoCell);

      const accionesCell = document.createElement('td');
      [
        ['toggle', 'btn-toggle', 'Cambiar Estado'],
        ['delete', 'btn-danger', 'Eliminar'],
      ].forEach(([action, buttonClass, label]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `btn btn-sm ${buttonClass}`;
        button.dataset.action = action;
        button.dataset.id = aprendiz.id;
        button.textContent = label;
        accionesCell.appendChild(button);
      });
      tr.appendChild(accionesCell);
      tablaAprendicesEl.appendChild(tr);
    });
  }

  formAprendizEl.addEventListener('submit', async (e) => {
    e.preventDefault();

    const documento = documentoEl.value.trim();
    const nombreCompleto = nombreCompletoEl.value.trim();
    const correo = correoEl.value.trim();
    const fechaNacimiento = fechaNacimientoEl.value;
    const ciudad = ciudadEl.value.trim();
    const estado = document.getElementById('estado').value;
    validarFechaNacimiento();

    if (!fechaNacimientoEnRango(fechaNacimiento, fechaNacimientoEl.min, fechaNacimientoEl.max)) {
      fechaNacimientoEl.setCustomValidity('La fecha debe estar entre el 01/01/2011 y hoy.');
      fechaNacimientoEl.reportValidity();
      return;
    }

    const campoExcedido = [
      [documento, 'El documento', LIMITE_CARACTERES],
      [nombreCompleto, 'El nombre', LIMITE_CARACTERES],
      [correo, 'El correo', LIMITE_CORREO],
      [ciudad, 'La ciudad', LIMITE_CARACTERES],
    ].find(([valor, , limite]) => valor.length > limite);
    if (campoExcedido) {
      mostrarNotificacion(
        `${campoExcedido[1]} no puede superar los ${campoExcedido[2]} caracteres.`,
        'error'
      );
      return;
    }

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
        correo,
        fechaNacimiento,
        ciudad,
        estado,
      });

      state.aprendices.push(res.data);
      renderizarAprendices();
      actualizarSelectoresMatricula();
      formAprendizEl.reset();
      actualizarContador(documentoEl, contadorDocumentoEl);
      actualizarContador(nombreCompletoEl, contadorNombreEl);
      actualizarContador(correoEl, contadorCorreoEl);
      actualizarContador(ciudadEl, contadorCiudadEl);
      fechaNacimientoEl.setCustomValidity('');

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
