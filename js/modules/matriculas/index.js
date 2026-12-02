import { apiService } from '../../api.js';

export function inicializarModuloMatriculas({ state, mostrarNotificacion }) {
  const selectAprendizEl = document.getElementById('select-aprendiz');
  const selectCursoEl = document.getElementById('select-curso');
  const formMatriculaEl = document.getElementById('form-matricula');
  const listaMatriculasEl = document.getElementById('lista-matriculas');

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
    if (state.matriculas.length === 0) {
      listaMatriculasEl.textContent = 'No hay matrículas registradas.';
      return;
    }

    const items = state.matriculas.map((matricula) => {
      const aprendiz = state.aprendices.find(
        (item) => String(item.id) === String(matricula.aprendizId)
      );
      const curso = state.cursos.find((item) => String(item.id) === String(matricula.cursoId));
      return `• ${aprendiz ? aprendiz.nombreCompleto : 'Aprendiz ID ' + matricula.aprendizId} → ${
        curso ? curso.nombre : 'Curso ID ' + matricula.cursoId
      } (${matricula.fecha})`;
    });

    listaMatriculasEl.innerHTML = `<strong>Matrículas recientes:</strong><br>${items.join('<br>')}`;
  }

  formMatriculaEl.addEventListener('submit', async (e) => {
    e.preventDefault();

    const aprendizId = selectAprendizEl.value;
    const cursoId = selectCursoEl.value;
    const fecha = new Date().toISOString().split('T')[0];

    try {
      const res = await apiService.createMatricula({
        aprendizId,
        cursoId,
        fecha,
      });

      state.matriculas.push(res.data);
      renderizarMatriculas();
      formMatriculaEl.reset();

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
