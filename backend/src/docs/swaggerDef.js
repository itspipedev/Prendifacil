import { swaggerResponses } from "./responses.js";

export const swaggerDefinition = {
  openapi: "3.1.0",
  info: {
    title: "API REST - Prendifácil",
    version: "1.0.0",
    description: `
**Prendifácil** — Sistema de gestión de empeños.

Incluye módulos para:
- Autenticación (JWT)
- Administración de usuarios
- Registro de empeños y artículos
- Control de préstamos e intereses
- Reportes financieros

Desarrollado con **Express + Prisma + Bun**.
`,
    contact: {
      name: "Andrés Escobar",
      email: "admin@prendifacil.com",
    },
  },
  servers: [
    {
      url: "http://localhost:4000/api",
      description: "Servidor local de desarrollo",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    responses: {
      ...swaggerResponses, // Aquí inyectamos todas las respuestas
    },
  },
  security: [{ bearerAuth: [] }],
};
