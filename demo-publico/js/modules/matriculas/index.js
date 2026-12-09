import { apiService } from '../../api.js';

const LIMITE_CARACTERES = 30;

export function inicializarModuloMatriculas({ state, mostrarNotificacion }) {
  const selectAprendizEl = document.getElementById('select-aprendiz');
  const selectCursoEl = document.getElementById('select-curso');
  const formMatriculaEl = document.getElementById('form-matricula');
  const listaMatriculasEl = document.getElementById('lista-matriculas');
  const observacionEl = document.getElementById('matricula-observacion');
  const contadorObservacionEl = document.getElementById('contador-observacion-matricula');

  function actualizarContadorObservacion() {
    const longitud = observacionEl.value.length;
    contadorObservacionEl.classList.toggle('field-hint-error', longitud >= LIMITE_CARACTERES);
    if (longitud > LIMITE_CARACTERES) {
      contadorObservacionEl.textContent = `Error: ${longitud}/${LIMITE_CARACTERES}. Reduce el texto.`;
    } else if (longitud === LIMITE_CARACTERES) {
      contadorObservacionEl.textContent =
        `Límite máximo alcanzado (${longitud}/${LIMITE_CARACTERES} caracteres).`;
    } else {
      contadorObservacionEl.textContent = `${longitud}/${LIMITE_CARACTERES} caracteres`;
    }
  }

  observacionEl.addEventListener('input', actualizarContadorObservacion);

  function renderizarSelectoresMatricula() {
    selectAprendizEl.innerHTML = '<option value="">-- Seleccione un aprendiz --</option>';
    state.aprendices.forEach((aprendiz) => {
      const option = document.createElement('option');
      option.value = aprendiz.id;
      option.textContent = `${aprendiz.documento} - ${aprendiz.nombreCompleto} (${aprendiz.estado})`;
      selectAprendizEl.appendChild(option);
    });

    selectCursoEl.innerHTML = '<option value="">-- Seleccione un curso --</option>';
    state.cursos.forEach((curso) => {
      const option = document.createElement('option');
      option.value = curso.id;
      option.textContent = `${curso.nombre} (${curso.intensidadHoraria}h)`;
      selectCursoEl.appendChild(option);
    });
  }

  function renderizarMatriculas() {
    listaMatriculasEl.innerHTML = '';

    if (state.matriculas.length === 0) {
      listaMatriculasEl.textContent = 'No hay matrículas registradas.';
      return;
    }

    const titulo = document.createElement('strong');
    titulo.textContent = 'Matrículas recientes:';
    listaMatriculasEl.appendChild(titulo);

    state.matriculas.forEach((matricula) => {
      const aprendiz = state.aprendices.find(
        (item) => String(item.id) === String(matricula.aprendizId)
      );
      const curso = state.cursos.find((item) => String(item.id) === String(matricula.cursoId));
      const observacion = matricula.observacion ? ` — ${matricula.observacion}` : '';
      const detalle = `• ${aprendiz ? aprendiz.nombreCompleto : 'Aprendiz ID ' + matricula.aprendizId} → ${
        curso ? curso.nombre : 'Curso ID ' + matricula.cursoId
      } (${matricula.fecha})${observacion}`;
      listaMatriculasEl.append(document.createElement('br'), document.createTextNode(detalle));
    });
  }

  formMatriculaEl.addEventListener('submit', async (e) => {
    e.preventDefault();

    const aprendizId = selectAprendizEl.value;
    const cursoId = selectCursoEl.value;
    const observacion = observacionEl.value.trim();
    const fecha = new Date().toISOString().split('T')[0];

    if (observacion.length > LIMITE_CARACTERES) {
      mostrarNotificacion(
        `La observación no puede superar los ${LIMITE_CARACTERES} caracteres.`,
        'error'
      );
      return;
    }

    try {
      const nuevaMatricula = {
        aprendizId,
        cursoId,
        fecha,
      };
      if (observacion) nuevaMatricula.observacion = observacion;

      const res = await apiService.createMatricula(nuevaMatricula);

      state.matriculas.push(res.data);
      renderizarMatriculas();
      formMatriculaEl.reset();
      actualizarContadorObservacion();

      mostrarNotificacion(
        `HTTP ${res.status} Created: Matrícula registrada exitosamente.`,
        'ok'
      );
    } catch (error) {
      mostrarNotificacion(`Error HTTP ${error.status || ''}: No se pudo procesar la matrícula.`, 'error');
    }
  });

  return { renderizarSelectoresMatricula, renderizarMatriculas };
}
