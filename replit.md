# Campus Mojo - University Student Wellness Platform

## Overview

Campus Mojo is a comprehensive wellness platform designed specifically for university students. The application provides a holistic approach to student wellbeing by combining mood tracking, habit monitoring, financial management, AI-powered chat support, and community features. Built with a modern full-stack architecture, it aims to support students' mental health, physical wellness, and social connections throughout their university journey.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with a single-page application approach
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: React Query (TanStack Query) for server state management and React Context for authentication state
- **Form Handling**: React Hook Form with Zod validation schemas for type-safe form validation

### Backend Architecture
- **Server Framework**: Express.js with TypeScript running in ESM mode
- **API Design**: RESTful API structure with organized route handlers
- **Request Handling**: JSON parsing and URL encoding middleware with comprehensive error handling
- **Logging**: Custom request/response logging middleware for API endpoints with performance tracking

### Data Storage & ORM
- **Database**: PostgreSQL with Neon Database as the cloud provider
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema Design**: Relational database design with user profiles, mood tracking, habit monitoring, financial records, community groups, and AI conversations
- **Migrations**: Drizzle Kit for database schema migrations and updates

### Authentication & Session Management
- **Authentication Strategy**: Custom authentication service with localStorage for demo purposes (designed to integrate with Supabase)
- **Session Handling**: PostgreSQL session store using connect-pg-simple for production-ready session management
- **Authorization**: Context-based user state management with protected routes

### Development & Build Process
- **Development Server**: Vite development server with HMR (Hot Module Replacement)
- **Production Build**: Vite for frontend bundling and esbuild for backend compilation
- **TypeScript Configuration**: Strict type checking with path mapping for clean imports
- **Asset Management**: Static asset serving with Vite's asset handling

### UI/UX Design System
- **Component Library**: Comprehensive set of reusable UI components using Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming support
- **Responsive Design**: Mobile-first approach with bottom navigation for mobile and sidebar for desktop
- **Dark Mode**: CSS variable-based theming system ready for light/dark mode toggle

### Feature Modules
- **Mood Tracking**: Emoji-based mood rating system with notes and historical analytics
- **Habit Monitoring**: Multi-category habit tracking (sleep, exercise, water, meditation) with progress visualization
- **Financial Management**: Expense tracking with category-based budgeting and spending analytics
- **AI Chat**: Conversational AI interface for wellness support and guidance
- **Community Features**: University-based group creation and messaging for peer support
- **Dashboard**: Unified view of all wellness metrics with quick actions and progress indicators

## External Dependencies

### Core Runtime Dependencies
- **Database**: Neon Database (PostgreSQL) for cloud-hosted database services
- **Session Storage**: PostgreSQL-based session management for scalable user sessions

### Development & Build Tools
- **Replit Integration**: Vite plugin for runtime error modal and cartographer for development environment integration
- **Error Tracking**: Runtime error overlay for enhanced development experience

### UI & Component Libraries
- **Radix UI**: Complete set of unstyled, accessible components for building the user interface
- **Lucide React**: Icon library providing consistent iconography throughout the application
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development

### Form & Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: TypeScript-first schema validation for forms and API data

### Data Fetching & State
- **TanStack React Query**: Server state management with caching, synchronization, and background updates
- **Date-fns**: Modern JavaScript date utility library for date manipulation and formatting

### Authentication (Planned)
- **Supabase**: Backend-as-a-Service platform for authentication, database, and real-time features (currently using mock implementation)