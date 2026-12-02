const BASE_URL = 'http://localhost:3000';

/**
 * Función genérica para centralizar el manejo de fetch y códigos de estado HTTP.
 */
async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const error = new Error(`Error HTTP ${response.status}: ${response.statusText}`);
    error.status = response.status;
    throw error;
  }

  // Algunos DELETE o respuestas vacías pueden no traer JSON
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  return {
    status: response.status,
    statusText: response.statusText,
    data,
  };
}

export const apiService = {
  // Consultas (GET)
  getAprendices: () => request('/aprendices'),
  getAprendizById: (id) => request(`/aprendices/${id}`),
  getInstructores: () => request('/instructores'),
  getProgramas: () => request('/programas'),
  getCursos: () => request('/cursos'),
  getMatriculas: () => request('/matriculas'),
  getCalificaciones: () => request('/calificaciones'),

  // Creación (POST)
  createAprendiz: (aprendiz) =>
    request('/aprendices', {
      method: 'POST',
      body: JSON.stringify(aprendiz),
    }),

  createInstructor: (instructor) =>
    request('/instructores', {
      method: 'POST',
      body: JSON.stringify(instructor),
    }),

  createMatricula: (matricula) =>
    request('/matriculas', {
      method: 'POST',
      body: JSON.stringify(matricula),
    }),

  // Modificación parcial (PATCH)
  updateAprendizEstado: (id, nuevoEstado) =>
    request(`/aprendices/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ estado: nuevoEstado }),
    }),

  updateInstructor: (id, instructor) =>
    request(`/instructores/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(instructor),
    }),

  // Eliminación (DELETE)
  deleteAprendiz: (id) =>
    request(`/aprendices/${id}`, {
      method: 'DELETE',
    }),

  deleteInstructor: (id) =>
    request(`/instructores/${id}`, {
      method: 'DELETE',
    }),
};