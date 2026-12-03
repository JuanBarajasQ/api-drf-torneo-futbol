import apiClient from '../api/client';

export const POSICIONES_JUGADOR = [
  { value: 'portero', label: 'Portero' },
  { value: 'defensa', label: 'Defensa' },
  { value: 'medio', label: 'Medio' },
  { value: 'delantero', label: 'Delantero' },
];

export const ETIQUETA_POSICION = Object.fromEntries(
  POSICIONES_JUGADOR.map(({ value, label }) => [value, label])
);

/**
 * Recorre todas las páginas de un endpoint DRF paginado con { count, next, previous, results }.
 */
export const cargarTodasLasPaginas = async (endpoint, paramsBase = {}) => {
  const acumulado = [];
  let pagina = 1;
  let haySiguiente = true;

  while (haySiguiente) {
    const resp = await apiClient.get(endpoint, {
      params: { ...paramsBase, page: pagina },
    });
    const data = resp.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (Array.isArray(data?.results)) {
      acumulado.push(...data.results);
    }
    haySiguiente = Boolean(data?.next);
    pagina += 1;
  }

  return acumulado;
};

/**
 * Recorre todas las páginas de GET /api/equipos/ para poblar selectores o cálculos globales.
 */
export const cargarTodosLosEquipos = () => cargarTodasLasPaginas('/equipos/');

/**
 * Recorre todas las páginas de GET /api/partidos/?estado=jugado sin omitir encuentros.
 */
export const cargarTodosLosPartidosJugados = () =>
  cargarTodasLasPaginas('/partidos/', { estado: 'jugado' });

/**
 * Formatea una fecha ISO en español (Colombia) para visualización en tarjetas y listas.
 */
export const formatearFechaPartido = (fechaIso) => {
  if (!fechaIso) return 'Fecha por definir';
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return 'Fecha por definir';
  return fecha.toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

/**
 * Convierte una fecha ISO a formato compatible con <input type="datetime-local"> (YYYY-MM-DDTHH:mm).
 */
export const aDatetimeLocal = (fechaIso) => {
  if (!fechaIso) return '';
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return '';
  const pad = (valor) => String(valor).padStart(2, '0');
  return `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}T${pad(fecha.getHours())}:${pad(fecha.getMinutes())}`;
};
