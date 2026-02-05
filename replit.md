# MarketerAI

## Overview

MarketerAI is a SaaS platform for marketing agencies to manage clients and generate AI-powered marketing campaigns. The application allows agencies to sign up, add clients with their business details, and use OpenAI to automatically generate marketing content (headlines, ad copy, email sequences, social posts) based on client information and campaign goals.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React Context for auth
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Build Tool**: Vite with hot module replacement
- **Animations**: Framer Motion for smooth UI transitions

The frontend follows a standard React SPA pattern with protected routes. Authentication uses JWT tokens stored in localStorage. The UI uses a sidebar layout with a modern SaaS design aesthetic featuring Space Grotesk display font and Inter body font.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for TypeScript execution
- **API Pattern**: REST API with typed route definitions using Zod schemas
- **Authentication**: JWT-based auth with bcryptjs password hashing
- **Build**: esbuild for production bundling with selective dependency bundling

The server uses a shared route definition pattern where API endpoints are defined in `shared/routes.ts` with input/output schemas, enabling type safety across the full stack.

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-kit for migrations
- **Schema Location**: `shared/schema.ts` for main entities, `shared/models/` for feature-specific schemas

Core entities:
- `users` - Agency accounts with email, password, agency name, and plan tier
- `clients` - Client businesses belonging to users
- `campaigns` - AI-generated marketing campaigns linked to clients
- `conversations` / `messages` - Chat history for AI interactions

### AI Integrations
The `server/replit_integrations/` directory contains modular AI capabilities:
- **Chat**: Text-based AI conversations with OpenAI
- **Audio**: Voice chat with speech-to-text and text-to-speech
- **Image**: AI image generation using gpt-image-1
- **Batch**: Utility for processing multiple items through LLMs with rate limiting

All AI features use OpenAI via Replit's AI Integrations proxy (custom base URL and API key from environment).

### Key Design Decisions

1. **Shared Type Definitions**: Route schemas defined once in `shared/routes.ts` are used by both frontend hooks and backend handlers, eliminating API contract drift.

2. **JWT over Sessions**: Stateless authentication simplifies horizontal scaling. Tokens stored client-side with 24-hour expiry.

3. **Modular AI Integrations**: Each AI capability (chat, audio, image) is self-contained with its own routes, client utilities, and can be independently enabled/disabled.

4. **Component Library**: shadcn/ui provides accessible, customizable components that are copied into the project rather than imported as dependencies, allowing full control over styling.

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **connect-pg-simple**: Session storage (available but JWT is primary auth method)

### AI Services
- **OpenAI API**: Used via Replit AI Integrations proxy
  - `AI_INTEGRATIONS_OPENAI_API_KEY`: API key
  - `AI_INTEGRATIONS_OPENAI_BASE_URL`: Proxy endpoint
  - Models: GPT for chat/campaigns, gpt-image-1 for images, Whisper for speech

### Authentication
- **jsonwebtoken**: JWT token generation and verification
- **bcryptjs**: Password hashing
- **SESSION_SECRET**: Environment variable for JWT signing

### Build & Dev Tools
- Vite dev server with Replit-specific plugins for error overlay and dev banner
- esbuild for production server bundling
- drizzle-kit for database schema management (`npm run db:push`)