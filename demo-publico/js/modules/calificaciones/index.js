export function renderizarCalificaciones(state) {
  const tablaCalificacionesEl = document.getElementById('tabla-calificaciones');
  tablaCalificacionesEl.innerHTML = '';

  state.calificaciones.forEach((calificacion) => {
    const aprendiz = state.aprendices.find(
      (item) => String(item.id) === String(calificacion.aprendizId)
    );
    const curso = state.cursos.find((item) => String(item.id) === String(calificacion.cursoId));
    const tr = document.createElement('tr');

    if (Number(calificacion.nota) < 3.0) {
      tr.classList.add('nota-reprobada');
    }

    tr.innerHTML = `
      <td>${aprendiz ? aprendiz.nombreCompleto : 'ID ' + calificacion.aprendizId}</td>
      <td>${curso ? curso.nombre : 'ID ' + calificacion.cursoId}</td>
      <td>${Number(calificacion.nota).toFixed(1)}</td>
      <td>${calificacion.observacion}</td>
    `;
    tablaCalificacionesEl.appendChild(tr);
  });
}
