import express from "express";
import cors from "cors";
import fs from "fs";
import swaggerUi from "swagger-ui-express";
import { apiReference } from "@scalar/express-api-reference";
import swaggerSpec from "./docs/swagger.js";

// Import routes from modules
import authRoutes from "./modules/auth/routes/auth.routes.js";
import adminRoutes from "./modules/admin/routes/admin.routes.js";
import usuariosRoutes from "./modules/usuarios/routes/usuarios.routes.js";
import permissionsRoutes from "./modules/permissions/routes/permissions.routes.js";
import rolesRoutes from "./modules/roles/routes/roles.routes.js";
import articulosRoutes from "./modules/articulos/routes/articulos.routes.js";
import empenoRoutes from "./modules/empenos/routes/empenos.routes.js";
import prestamoRoutes from "./modules/prestamos/routes/prestamos.routes.js";
import interesRoutes from "./modules/intereses/routes/intereses.routes.js";
import dashboardRoutes from "./modules/dashboard/routes/dashboard.routes.js";
import reportesRoutes from "./modules/reportes/routes/reportes.routes.js";
import pagosRoutes from "./modules/pagos/routes/pagos.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Servir archivos estáticos de uploads
app.use('/uploads', express.static('uploads'));

// =========================
//  Documentación API
// =========================

// Swagger UI (funciona bien)
app.use("/docs/swagger", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Exportar copia del spec
try {
  fs.writeFileSync("./swagger_output.json", JSON.stringify(swaggerSpec, null, 2));
  console.log("Spec exportado correctamente a swagger_output.json");
} catch (err) {
  console.error("No se pudo exportar el spec:", err.message);
}

// Scalar UI (moderno)
// -> Envolverlo en un handler Express para evitar bloqueo
app.use("/docs/scalar", (req, res, next) => {
  try {
    const spec = JSON.parse(fs.readFileSync("./swagger_output.json", "utf8"));

    // Devolver el middleware configurado correctamente
    return apiReference({
      theme: "purple",
      layout: "modern",
      spec, // Carga el spec desde el archivo generado
    })(req, res, next);
  } catch (err) {
    console.error("Error al cargar spec para Scalar:", err.message);
    res.status(500).send("Error al cargar documentación Scalar");
  }
});

// =========================
// Rutas del sistema
// =========================
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/permissions", permissionsRoutes);
app.use("/api/roles", rolesRoutes);
app.use("/api/articulos", articulosRoutes);
app.use("/api", empenoRoutes);
app.use("/api", prestamoRoutes);
app.use("/api/intereses", interesRoutes);
app.use("/api/admin", dashboardRoutes);
app.use("/api/reportes", reportesRoutes);
app.use("/api/pagos", pagosRoutes);

export default app;
