import path from "path";
import { fileURLToPath } from "url";
import swaggerJSDoc from "swagger-jsdoc";
import { swaggerDefinition } from "./swaggerDef.js";
import "./annotations/index.docs.js"; //

// Obtener ruta absoluta para evitar errores en Bun/Windows
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const docsPath = path.join(__dirname, "annotations", "*.js");

console.log("Cargando anotaciones desde:", docsPath);

const options = {
  swaggerDefinition,
  apis: [docsPath], // Ruta absoluta
};

// Generar el spec
const swaggerSpec = swaggerJSDoc(options);

// Depuración
console.log("Swagger keys:", Object.keys(swaggerSpec));
console.log("Total de endpoints:", Object.keys(swaggerSpec.paths || {}).length);

export default swaggerSpec;
