# Auth Module

## Overview
Handles user authentication and authorization.

## Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

## Controllers
- `auth.controller.js` - Authentication request handlers

## Services
- To be implemented: Business logic for authentication

## DTOs
- To be implemented: Validation schemas for auth requests

## Dependencies
- JWT for token generation
- bcrypt for password hashing
- multer for avatar uploads
