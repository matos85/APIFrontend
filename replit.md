# Overview

This is a comprehensive utility management system built with a modern web architecture. The application manages various utility services including electricity, water, gas, and heating with complete billing and payment functionality. It features a React frontend with Express.js backend, using PostgreSQL for data persistence and a clean component-based UI design.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React with TypeScript** - Component-based UI using functional components and hooks
- **Vite** - Fast development build tool with hot module replacement
- **TailwindCSS + Shadcn/ui** - Utility-first styling with pre-built component library
- **Wouter** - Lightweight client-side routing
- **React Query (@tanstack/react-query)** - Server state management and caching
- **React Hook Form with Zod** - Form handling with schema validation

## Backend Architecture
- **Express.js** - REST API server with middleware-based architecture
- **TypeScript** - Full type safety across the stack
- **Drizzle ORM** - Type-safe SQL query builder and schema management
- **PostgreSQL** - Primary database using Neon serverless database
- **CRUD API Pattern** - Standardized REST endpoints for all entities

## Data Layer
- **Database**: PostgreSQL with 8 core tables (services, providers, billing_periods, meters, meter_readings, tariffs, payments, invoices)
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Type Safety**: Generated TypeScript types from database schema
- **Relationships**: Foreign key constraints between related entities (meters→services, payments→invoices, etc.)

## UI/UX Design
- **Responsive Layout** - Mobile-first design with desktop optimization
- **Component Library** - Shadcn/ui components with consistent theming
- **Dark/Light Mode** - CSS custom properties for theme switching
- **Data Visualization** - Tables with sorting, filtering, and pagination
- **Modal Forms** - CRUD operations through overlay dialogs

## Development Setup
- **Shared Types** - Common TypeScript definitions between client and server
- **Path Mapping** - Simplified imports using @ aliases
- **Development Tools** - Hot reload, error overlays, and development banners
- **Build Process** - Separate client (Vite) and server (esbuild) builds

# External Dependencies

## Database & ORM
- **@neondatabase/serverless** - Neon PostgreSQL serverless driver
- **drizzle-orm** - Type-safe ORM with PostgreSQL dialect
- **drizzle-kit** - Schema migrations and database management tools

## UI Framework & Components
- **@radix-ui/* components** - Accessible component primitives (dialogs, forms, navigation)
- **class-variance-authority** - Utility for creating component variants
- **tailwindcss** - Utility-first CSS framework
- **lucide-react** - Icon library

## Form Management
- **react-hook-form** - Performant form handling
- **@hookform/resolvers** - Form validation resolvers
- **zod** - Schema validation library

## Development Environment
- **vite** - Frontend build tool and development server
- **typescript** - Type checking and compilation
- **@replit/vite-plugin-*** - Replit-specific development plugins

## Utility Libraries
- **date-fns** - Date manipulation and formatting
- **clsx** - Conditional CSS class names
- **wouter** - Lightweight routing library