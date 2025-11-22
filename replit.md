# SEO Meta Tag Analyzer

## Overview

This is an SEO Meta Tag Analyzer web application that allows users to analyze website meta tags and view visual previews for search engines and social media platforms. Users enter a URL, and the application fetches and analyzes the page's SEO metadata, providing validation feedback and preview cards showing how the content appears on Google, Facebook, Twitter, and LinkedIn.

The application is built as a full-stack TypeScript project with a React frontend and Express backend, following a monorepo structure with shared type definitions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**UI Component Library**: shadcn/ui (Radix UI primitives) with Tailwind CSS for styling. The project uses the "new-york" style variant with custom theming supporting both light and dark modes.

**Routing**: Wouter for client-side routing (lightweight alternative to React Router).

**State Management**: TanStack Query (React Query) for server state management and API interactions. No global state management library is used for client state.

**Styling Approach**: Tailwind CSS with a custom design system defined in `index.css` using CSS variables. The design follows principles from Linear, Vercel, and Material Design, prioritizing clarity and scanability.

**Typography**: Inter font for UI text and JetBrains Mono for code/meta tag values, loaded from Google Fonts.

**Form Handling**: React Hook Form with Zod resolvers for validation.

### Backend Architecture

**Framework**: Express.js with TypeScript running in ESM mode.

**Server Structure**: 
- Dual-mode server setup with separate entry points for development (`index-dev.ts`) and production (`index-prod.ts`)
- Development mode integrates Vite's dev server as middleware for HMR and fast refresh
- Production mode serves pre-built static assets

**API Design**: RESTful API with a single primary endpoint (`POST /api/analyze`) that accepts a URL and returns comprehensive SEO analysis results.

**Web Scraping**: Uses Axios for HTTP requests and Cheerio for HTML parsing to extract meta tags, Open Graph data, and Twitter Card information from target URLs.

**Validation**: Zod schemas in the shared directory for request/response validation, ensuring type safety across client and server.

### Data Storage Solutions

**Current Implementation**: In-memory storage using a `MemStorage` class for user data (present in codebase but not actively used for SEO analysis feature).

**Database Configuration**: Drizzle ORM configured for PostgreSQL via `@neondatabase/serverless` driver. The configuration exists but the database is not currently utilized for the core SEO analysis feature. The schema file and migration setup suggest future data persistence capabilities.

**Session Storage**: connect-pg-simple is included for PostgreSQL session storage, though session management is not currently implemented.

### External Dependencies

**Third-Party Services**:
- Google Fonts CDN for Inter and JetBrains Mono fonts
- No external SEO APIs used; all analysis is performed server-side by fetching and parsing HTML directly

**Key NPM Packages**:
- **UI**: @radix-ui components (20+ primitive components), class-variance-authority, clsx, tailwind-merge
- **Data Fetching**: axios for HTTP requests, cheerio for HTML parsing
- **State Management**: @tanstack/react-query
- **Forms**: react-hook-form, @hookform/resolvers
- **Validation**: zod (shared between client and server)
- **Database**: drizzle-orm, @neondatabase/serverless (configured but not actively used)
- **Date Handling**: date-fns

**Development Tools**:
- Replit-specific plugins for runtime error overlay, cartographer, and dev banner
- TypeScript with strict mode enabled
- ESBuild for production server bundling
- PostCSS with Tailwind and Autoprefixer

**Browser APIs**: No localStorage, IndexedDB, or other browser storage mechanisms are currently used.