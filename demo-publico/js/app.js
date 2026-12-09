import { apiService } from './api.js';
import { inicializarModuloAprendices } from './modules/aprendices/index.js';
import { renderizarCalificaciones } from './modules/calificaciones/index.js';
import { inicializarModuloInstructores } from './modules/instructores/index.js';
import { inicializarModuloMatriculas } from './modules/matriculas/index.js';
import { inicializarNavegacionModulos } from './modules/navegacion/index.js';
import { renderizarOfertaAcademica } from './modules/oferta-academica/index.js';

const state = {
  aprendices: [],
  instructores: [],
  programas: [],
  cursos: [],
  matriculas: [],
  calificaciones: [],
};

const feedbackEl = document.getElementById('http-feedback');
inicializarNavegacionModulos();

function mostrarNotificacion(mensaje, tipo = 'ok') {
  feedbackEl.textContent = mensaje;
  feedbackEl.className = `feedback ${tipo}`;
  clearTimeout(feedbackEl._timer);
  feedbackEl._timer = setTimeout(() => {
    feedbackEl.classList.add('hidden');
  }, 5000);
}

const moduloMatriculas = inicializarModuloMatriculas({ state, mostrarNotificacion });
const moduloInstructores = inicializarModuloInstructores({ state, mostrarNotificacion });
const moduloAprendices = inicializarModuloAprendices({
  state,
  mostrarNotificacion,
  actualizarSelectoresMatricula: moduloMatriculas.renderizarSelectoresMatricula,
});

async function cargarDatosIniciales() {
  try {
    const [resAprendices, resInstructores, resProgramas, resCursos, resMatriculas, resCalificaciones] =
      await Promise.all([
        apiService.getAprendices(),
        apiService.getInstructores(),
        apiService.getProgramas(),
        apiService.getCursos(),
        apiService.getMatriculas(),
        apiService.getCalificaciones(),
      ]);

    state.aprendices = resAprendices.data;
    state.instructores = resInstructores.data;
    state.programas = resProgramas.data;
    state.cursos = resCursos.data;
    state.matriculas = resMatriculas.data;
    state.calificaciones = resCalificaciones.data;

    moduloAprendices.renderizarAprendices();
    moduloInstructores.renderizarInstructores();
    renderizarOfertaAcademica(state);
    moduloMatriculas.renderizarSelectoresMatricula();
    moduloMatriculas.renderizarMatriculas();
    renderizarCalificaciones(state);

    mostrarNotificacion(
      `HTTP ${resAprendices.status} OK: Datos cargados correctamente desde json-server.`,
      'ok'
    );
  } catch (error) {
    mostrarNotificacion(
      `Error de conexión (${error.status || 'Sin red'}): Verifique que json-server esté ejecutándose en el puerto 3000.`,
      'error'
    );
  }
}

document.getElementById('btn-test-404').addEventListener('click', async () => {
  try {
    await apiService.getAprendizById('999999');
  } catch (error) {
    if (error.status === 404) {
      mostrarNotificacion(
        'HTTP 404 Not Found: El recurso solicitado (/aprendices/999999) no existe en el servidor. Error controlado sin bloquear la aplicación.',
        'error'
      );
    } else {
      mostrarNotificacion(`Error inesperado: ${error.message}`, 'error');
    }
  }
});

document.addEventListener('DOMContentLoaded', cargarDatosIniciales);
