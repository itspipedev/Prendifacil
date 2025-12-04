# PrendiFacil Backend API

## Overview
Backend API for PrendiFacil pawn shop management system.

## Architecture
- **Modular Structure**: NestJS-inspired module organization
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT-based auth
- **Documentation**: Swagger UI + Scalar

## Modules

### Core Modules
- **auth** - Authentication and authorization
- **usuarios** - User management
- **roles** - Role management
- **permissions** - Permission management

### Business Modules
- **articulos** - Article/Item inventory
- **empenos** - Pawn transactions
- **prestamos** - Loan management
- **intereses** - Interest calculations
- **pagos** - Payment processing
- **reportes** - Business reports

### Admin Modules
- **admin** - Administrative functions
- **dashboard** - Dashboard data and analytics

## Common Services
- **Database Service**: Prisma client management
- **Logger Service**: Centralized logging
- **JWT Utils**: Token generation and validation

## API Documentation
- Swagger UI: `/docs/swagger`
- Scalar UI: `/docs/scalar`

## Environment Variables
```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
PORT=3000
```

## Getting Started
```bash
# Install dependencies
npm install

# Run migrations
npx prisma migrate dev

# Start development server
npm run dev

# Start production server
npm start
```

## Project Structure
```
src/
├── modules/          # Feature modules
├── common/           # Shared resources
│   ├── middlewares/
│   ├── services/
│   ├── utils/
│   ├── guards/
│   ├── decorators/
│   ├── filters/
│   └── interceptors/
├── config/           # Configuration
├── docs/             # API documentation
├── app.js            # Express app
└── server.js         # Entry point
```
