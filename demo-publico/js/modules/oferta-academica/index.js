export function renderizarOfertaAcademica(state) {
  const contenedorOfertaEl = document.getElementById('contenedor-oferta');
  contenedorOfertaEl.innerHTML = '';

  state.cursos.forEach((curso) => {
    const programa = state.programas.find((item) => String(item.id) === String(curso.programaId));
    const card = document.createElement('article');
    card.className = 'oferta-item';

    card.innerHTML = `
      <h3>${curso.nombre}</h3>
      <p><strong>Programa:</strong> ${programa ? programa.nombre : 'No asignado'}</p>
      <p><strong>Duración del Programa:</strong> ${programa ? programa.duracion : 'N/A'}</p>
      <p><strong>Intensidad Horaria:</strong> ${curso.intensidadHoraria} horas</p>
    `;
    contenedorOfertaEl.appendChild(card);
  });
}
