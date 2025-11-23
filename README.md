# PrendiFácil - Sistema de Gestión de Empeños

## Descripción del Proyecto

PrendiFácil es una aplicación web completa para la gestión de empeños (préstamos sobre artículos), desarrollada con una arquitectura full-stack. El sistema permite administrar usuarios, artículos empeñados, préstamos, intereses y reportes, con un robusto sistema de permisos basado en roles (RBAC) y permisos directos.

### Características Principales
- **Gestión de Usuarios**: Registro, autenticación y perfiles con avatares. JWT almacenado en BD.
- **Gestión de Artículos**: Inventario de artículos empeñados con estados y valores estimados.
- **Gestión de Empeños**: Creación y edición de empeños con artículos asociados y actualización de préstamos.
- **Gestión de Préstamos**: Préstamos basados en empeños con cálculo automático de intereses.
- **Sistema de Permisos**: Control de acceso granular con roles y permisos directos (RBAC + ABAC).
- **Dashboard**: Panel con datos en tiempo real y auto-actualización cada 30 segundos.
- **Reportes**: Generación de reportes exportables a PDF y Excel para análisis de datos.
- **Interfaz Moderna**: Frontend responsivo construido con React, NextUI y Tailwind CSS.

## Requisitos

- **Node.js** (versión 18 o superior)
- **npm** o **bun** (gestor de paquetes)
- **SQLite** (base de datos incluida, no requiere instalación adicional)
- **Git** (para control de versiones)

## Inicio Rápido

```bash
# Clonar repositorio
git clone <url-del-repositorio>
cd prendifacil

# Instalar dependencias
cd backend && npm install
cd ../frontend && npm install

# Configurar base de datos
cd ../backend
cp .env.example .env  # O crear .env con DATABASE_URL="file:./dev.db" y JWT_SECRET
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed

# Ejecutar aplicación
npm run dev  # Backend en http://localhost:4000
# En otra terminal:
cd ../frontend && npm run dev  # Frontend en http://localhost:5173
```

## Instalación Detallada

### 1. Clonar el Repositorio
```bash
git clone <url-del-repositorio>
cd prendifacil
```

### 2. Instalar Dependencias del Backend
```bash
cd backend
npm install
```

### 3. Instalar Dependencias del Frontend
```bash
cd ../frontend
npm install
```

## Configuración de Base de Datos

### 1. Configurar Variables de Entorno
Crear un archivo `.env` en la carpeta `backend/` con la siguiente configuración:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="tu-secreto-jwt-muy-seguro"
PORT=4000
```

### 2. Ejecutar Migraciones de Prisma
```bash
cd backend
npx prisma migrate dev --name init
```

### 3. Generar Cliente de Prisma
```bash
npx prisma generate
```

### 4. Ejecutar Seed de Datos Iniciales
```bash
npx prisma db seed
```

Esto creará roles y permisos básicos, incluyendo un usuario administrador.

## Ejecución

### Flujo de Desarrollo
1. **Backend**: Inicia el servidor API con recarga automática.
2. **Base de Datos**: Aplica migraciones y seed si es necesario.
3. **Frontend**: Inicia el servidor de desarrollo con hot reload.

### Comandos del Backend
```bash
cd backend

# Modo desarrollo (con nodemon)
npm run dev

# Producción
npm start

# Ejecutar seed de datos
npx prisma db seed

# Generar cliente Prisma
npx prisma generate

# Crear migración
npx prisma migrate dev --name nombre-migracion

# Resetear base de datos
npx prisma migrate reset

# Ver estado de migraciones
npx prisma migrate status

# Abrir Prisma Studio
npx prisma studio
```

### Comandos del Frontend
```bash
cd frontend

# Modo desarrollo (con Vite)
npm run dev

# Construir para producción
npm run build

# Vista previa de producción
npm run preview

# Ejecutar linter
npm run lint
```

### Ejecución Completa
Para ejecutar la aplicación completa en desarrollo:

1. Terminal 1 - Backend:
```bash
cd backend && npm run dev
```

2. Terminal 2 - Frontend:
```bash
cd frontend && npm run dev
```

3. Terminal 3 - Base de datos (si es necesario):
```bash
cd backend && npx prisma migrate dev
```

La aplicación estará disponible en:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000
- **Documentación API**: http://localhost:4000/api-docs
- **Prisma Studio**: Ejecutar `npx prisma studio` y acceder a http://localhost:5555

## Estructura del Proyecto

```
prendifacil/
├── backend/                          # API REST con Node.js
│   ├── prisma/
│   │   ├── schema.prisma            # Esquema de base de datos
│   │   ├── seed.js                  # Datos iniciales
│   │   └── migrations/              # Migraciones de BD
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                # Configuración de base de datos
│   │   ├── controllers/             # Controladores de rutas
│   │   ├── middlewares/             # Middlewares de autenticación y autorización
│   │   ├── routes/                  # Definición de rutas API
│   │   ├── utils/                   # Utilidades (JWT, etc.)
│   │   ├── docs/                    # Documentación Swagger
│   │   └── server.js                # Punto de entrada del servidor
│   ├── uploads/                     # Archivos subidos (avatares)
│   └── package.json
├── frontend/                         # Aplicación React
│   ├── src/
│   │   ├── components/              # Componentes reutilizables
│   │   ├── contexts/                # Contextos React (Auth, etc.)
│   │   ├── pages/                   # Páginas de la aplicación
│   │   ├── services/                # Servicios API
│   │   └── App.jsx                  # Componente principal
│   ├── public/                      # Archivos estáticos
│   └── package.json
└── README.md
```

## Sistema de Permisos

El sistema implementa un modelo híbrido de control de acceso:

### Roles y Permisos
- **Roles**: Agrupaciones de permisos (ej: Admin, Empleado, Cliente)
- **Permisos Directos**: Asignación individual de permisos a usuarios
- **RBAC (Role-Based Access Control)**: Control basado en roles
- **ABAC (Attribute-Based Access Control)**: Control basado en atributos para recursos específicos

### Permisos Disponibles
- `ver_usuarios`: Ver lista de usuarios
- `crear_usuarios`: Crear nuevos usuarios
- `gestionar_usuarios`: Gestionar permisos directos de usuarios
- `eliminar_usuarios`: Eliminar usuarios
- `gestionar_roles`: CRUD completo de roles
- `gestionar_permisos`: CRUD completo de permisos
- `ver_empenos`: Ver empeños
- `crear_empenos`: Crear empeños
- `gestionar_empenos`: Gestionar empeños
- `ver_prestamos`: Ver préstamos
- `crear_prestamos`: Crear préstamos
- `gestionar_prestamos`: Gestionar préstamos
- `ver_intereses`: Ver intereses
- `gestionar_intereses`: Gestionar intereses
- `ver_reportes`: Ver reportes
- `generar_reportes`: Generar reportes

### Middleware de Autorización
- `verificarToken`: Valida JWT y carga permisos del usuario
- `authorize(permiso)`: Verifica permisos específicos
- `verificarAccesoABAC(recurso, accion)`: Control de acceso basado en atributos

### Reglas ABAC
- **Admin**: Acceso completo a todos los recursos
- **Usuarios**: Solo acceso a sus propios datos (perfil, empeños personales)
- **Empleados**: Acceso limitado según permisos asignados

## API Endpoints Principales

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión

### Usuarios
- `GET /api/usuarios` - Listar usuarios (requiere `ver_usuarios`)
- `GET /api/usuarios/:id` - Obtener usuario por ID
- `POST /api/usuarios` - Crear usuario (requiere `crear_usuarios`)
- `PUT /api/usuarios/:id` - Actualizar usuario
- `DELETE /api/usuarios/:id` - Eliminar usuario (requiere `eliminar_usuarios`)
- `PATCH /api/usuarios/profile` - Actualizar perfil propio

### Roles
- `GET /api/roles` - Listar roles (requiere `gestionar_roles`)
- `POST /api/roles` - Crear rol
- `PUT /api/roles/:id` - Actualizar rol
- `DELETE /api/roles/:id` - Eliminar rol
- `POST /api/roles/:id/permisos` - Asignar permiso a rol

### Permisos
- `GET /api/permisos` - Listar permisos (requiere `gestionar_permisos`)
- `POST /api/permisos` - Crear permiso
- `PUT /api/permisos/:id` - Actualizar permiso
- `DELETE /api/permisos/:id` - Eliminar permiso

### Artículos
- `GET /api/articulos` - Listar artículos
- `GET /api/articulos/:id` - Obtener artículo por ID
- `POST /api/articulos` - Crear artículo
- `PUT /api/articulos/:id` - Actualizar artículo
- `DELETE /api/articulos/:id` - Eliminar artículo

### Empeños
- `GET /api/empenos` - Listar empeños
- `GET /api/empenos/:id` - Obtener empeño por ID
- `POST /api/empenos` - Crear empeño
- `PUT /api/empenos/:id` - Actualizar empeño
- `DELETE /api/empenos/:id` - Eliminar empeño

### Préstamos
- `GET /api/prestamos` - Listar préstamos
- `GET /api/prestamos/:id` - Obtener préstamo por ID
- `POST /api/prestamos` - Crear préstamo
- `PUT /api/prestamos/:id` - Actualizar préstamo
- `DELETE /api/prestamos/:id` - Eliminar préstamo

### Intereses
- `GET /api/intereses` - Listar intereses
- `GET /api/intereses/:id` - Obtener interés por ID
- `POST /api/intereses` - Crear interés
- `PUT /api/intereses/:id` - Actualizar interés
- `DELETE /api/intereses/:id` - Eliminar interés

### Dashboard y Reportes
- `GET /api/dashboard` - Datos del dashboard
- `GET /api/reportes` - Generar reportes

## Tecnologías Utilizadas

### Backend
- **Node.js** con **Express.js**
- **Prisma ORM** para base de datos
- **SQLite** como base de datos
- **JWT** para autenticación
- **bcryptjs** para hash de contraseñas
- **Swagger** para documentación API

### Frontend
- **React** con **Vite**
- **NextUI** y **Tailwind CSS** para UI
- **React Router** para navegación
- **Axios** para llamadas API
- **React Hook Form** para formularios
- **Recharts** para gráficos
- **React Hot Toast** para notificaciones

## Solución de Problemas Comunes

### Error de Prisma Client
Si obtienes errores relacionados con Prisma Client:
```bash
cd backend
npx prisma generate
```

### Base de Datos Bloqueada
Si la base de datos está bloqueada:
```bash
cd backend
npx prisma migrate reset
```

### Puerto Ocupado
Si el puerto 4000 está ocupado:
- Cambia el PORT en `.env` o
- Mata el proceso usando el puerto: `npx kill-port 4000`

### Dependencias Desactualizadas
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Limpiar Cache de Node
```bash
rm -rf node_modules package-lock.json
npm install
```

## Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## Licencia

Este proyecto está bajo la Licencia MIT.