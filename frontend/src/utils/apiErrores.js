/**
 * Utilidades para interpretar errores de Django REST Framework y validar propiedad.
 */

const formatearValorError = (valor) => {
  if (Array.isArray(valor)) {
    return valor.map((item) => String(item)).join(' ');
  }
  if (valor && typeof valor === 'object') {
    return Object.values(valor).map(formatearValorError).join(' ');
  }
  return String(valor);
};

/**
 * Extrae el estado HTTP, mensaje general y errores por campo desde una respuesta Axios/DRF.
 */
export const extraerErroresApi = (error) => {
  const status = error?.response?.status ?? null;
  const data = error?.response?.data;

  if (!error?.response) {
    return {
      status: null,
      esRed: true,
      es400: false,
      es401: false,
      es403: false,
      es404: false,
      mensajeGeneral:
        'No se pudo conectar con la API. Verifica tu conexión o espera a que el servidor en Render despierte.',
      erroresCampos: {},
    };
  }

  if (status === 401) {
    return {
      status,
      esRed: false,
      es400: false,
      es401: true,
      es403: false,
      es404: false,
      mensajeGeneral:
        'Tu sesión expiró o no es válida (401). Inicia sesión nuevamente para continuar.',
      erroresCampos: {},
    };
  }

  if (status === 403) {
    return {
      status,
      esRed: false,
      es400: false,
      es401: false,
      es403: true,
      es404: false,
      mensajeGeneral:
        (typeof data?.detail === 'string' && data.detail) ||
        'No tienes permiso para modificar este registro (403).',
      erroresCampos: {},
    };
  }

  if (status === 404) {
    return {
      status,
      esRed: false,
      es400: false,
      es401: false,
      es403: false,
      es404: true,
      mensajeGeneral:
        (typeof data?.detail === 'string' && data.detail) ||
        'El registro solicitado no existe o fue eliminado (404).',
      erroresCampos: {},
    };
  }

  if (status === 400) {
    const erroresCampos = {};
    let mensajeGeneral = '';

    if (Array.isArray(data)) {
      mensajeGeneral = formatearValorError(data);
    } else if (typeof data === 'string') {
      mensajeGeneral = data;
    } else if (data && typeof data === 'object') {
      Object.entries(data).forEach(([clave, valor]) => {
        if (clave === 'detail' || clave === 'non_field_errors') {
          const texto = formatearValorError(valor);
          mensajeGeneral = mensajeGeneral ? `${mensajeGeneral} ${texto}` : texto;
        } else {
          erroresCampos[clave] = formatearValorError(valor);
        }
      });
    }

    return {
      status,
      esRed: false,
      es400: true,
      es401: false,
      es403: false,
      es404: false,
      mensajeGeneral,
      erroresCampos,
    };
  }

  return {
    status,
    esRed: false,
    es400: false,
    es401: false,
    es403: false,
    es404: false,
    mensajeGeneral:
      (typeof data?.detail === 'string' && data.detail) ||
      'Ocurrió un error al procesar la solicitud en el servidor.',
    erroresCampos: {},
  };
};

/**
 * Verifica si el usuario autenticado es el propietario del registro según la API.
 * La API expone `creado_por_id` (ID entero) y `creado_por` (correo electrónico).
 */
export const esPropietarioRegistro = (registro, usuarioBackend) => {
  if (!registro || !usuarioBackend) return false;

  if (registro.creado_por_id != null && usuarioBackend.id != null) {
    return Number(registro.creado_por_id) === Number(usuarioBackend.id);
  }

  if (typeof registro.creado_por === 'number' && usuarioBackend.id != null) {
    return registro.creado_por === usuarioBackend.id;
  }

  if (typeof registro.creado_por === 'string' && usuarioBackend.correo) {
    return registro.creado_por.toLowerCase() === usuarioBackend.correo.toLowerCase();
  }

  return false;
};
