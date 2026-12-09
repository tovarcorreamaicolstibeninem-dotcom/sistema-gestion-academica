export function obtenerFechaMaximaNacimiento(edadMinima, hoy = new Date()) {
  const anio = hoy.getFullYear() - edadMinima;
  const mes = hoy.getMonth();
  const dia = Math.min(hoy.getDate(), new Date(anio, mes + 1, 0).getDate());

  return `${anio}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function fechaNacimientoEnRango(fechaNacimiento, fechaMinima, fechaMaxima) {
  return Boolean(fechaNacimiento) &&
    fechaNacimiento >= fechaMinima &&
    fechaNacimiento <= fechaMaxima;
}
