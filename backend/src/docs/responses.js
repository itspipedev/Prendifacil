export const swaggerResponses = {
  200: {
    description: "Petición exitosa",
    content: {
      "application/json": {
        example: {
          msg: "Operación realizada correctamente",
        },
      },
    },
  },
  201: {
    description: "Recurso creado con éxito",
    content: {
      "application/json": {
        example: {
          msg: "Registro creado correctamente",
          id: 1,
        },
      },
    },
  },
  400: {
    description: "Solicitud incorrecta (datos inválidos o incompletos)",
    content: {
      "application/json": {
        example: {
          error: "Faltan campos requeridos o datos inválidos",
        },
      },
    },
  },
  401: {
    description: "No autorizado (token inválido o ausente)",
    content: {
      "application/json": {
        example: {
          error: "Acceso no autorizado. Proporcione un token válido.",
        },
      },
    },
  },
  403: {
    description: "Prohibido (solo accesible para administradores)",
    content: {
      "application/json": {
        example: {
          error: "Acceso denegado: solo administradores",
        },
      },
    },
  },
  404: {
    description: "Recurso no encontrado",
    content: {
      "application/json": {
        example: {
          error: "El recurso solicitado no existe o fue eliminado",
        },
      },
    },
  },
  409: {
    description: "Conflicto de datos",
    content: {
      "application/json": {
        example: {
          error: "El correo o la identificación ya están registrados",
        },
      },
    },
  },
  500: {
    description: "Error interno del servidor",
    content: {
      "application/json": {
        example: {
          error: "Ha ocurrido un error inesperado",
        },
      },
    },
  },
};
