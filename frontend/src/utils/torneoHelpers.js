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
 * Recorre todas las páginas de GET /api/equipos/ para poblar selectores sin perder clubes.
 */
export const cargarTodosLosEquipos = async () => {
  const acumulado = [];
  let pagina = 1;
  let haySiguiente = true;

  while (haySiguiente) {
    const resp = await apiClient.get('/equipos/', { params: { page: pagina } });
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
