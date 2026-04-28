# AI App Generator - Production Grade System

This project is a dynamic application runtime that converts structured JSON configuration into a fully working full-stack application (Next.js + Node.js + MongoDB).

## 🚀 Key Features (Implemented)

### 1. Dynamic Application Runtime (Core)
- **Frontend Engine**: Reads JSON config and dynamically renders UI components (Forms, Tables, Stats, etc.) using a `UIFactory` and `DynamicRenderer`.
- **Backend Engine**: Dynamically generates Express routes and Mongoose models based on the resource definitions in the config.

### 2. CSV Import System (Feature 1)
- Advanced CSV uploader that allows users to map CSV columns to system fields.
- Bulk processing on the backend for high performance.
- Real-time UI updates after successful import.

### 3. Authentication & User Management (Feature 2)
- Config-driven authentication. If a resource has `email` and `password` fields, the system automatically generates `/login` and `/register` endpoints.
- JWT-based authentication with a secure frontend `AuthContext`.

### 4. Mobile-ready Experience (Feature 3)
- Fully responsive design with a glassmorphic sidebar and mobile-optimized layouts.
- Built with Tailwind CSS and modern UI patterns.

## 🛠️ Tech Stack
- **Frontend**: Next.js (App Router), Tailwind CSS, Lucide React, Axios.
- **Backend**: Node.js, Express, TypeScript, Zod.
- **Database**: MongoDB.
- **Tools**: tsx (for ESM support), bcryptjs, jsonwebtoken.

## 🏗️ Architecture & Decisions

### Generic Controller Pattern
Instead of hardcoding CRUD operations, we use a generic router generator that creates routes for any resource defined in the JSON. This ensures the system is "extensible" and can handle new resources without any code changes.

### Config-Driven UI
The UI is built using a "Block" pattern. The `DynamicRenderer` iterates through the `pages` config and renders a list of `components`. This allows for highly flexible layouts.

### Resilient Schema Parsing
The backend maps JSON types to Mongoose types with fallbacks, ensuring that "partially incorrect" configs don't crash the server.

## 🚦 How to Run

### Backend
1. `cd backend`
2. `npm install`
3. `npm run dev` (Runs on port 5000)

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev` (Runs on port 3000)

## 📄 Sample Configuration
The current system uses a demo configuration defined in `frontend/src/lib/demo-config.ts`, which simulates an E-commerce Store Manager.
