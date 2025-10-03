# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a modern Shadcn Admin Dashboard built with React, TypeScript, and Vite, utilizing Bun as the package manager. It's a responsive admin dashboard with comprehensive RTL support, featuring TanStack Router for file-based routing, TanStack Query for efficient data fetching, and Zustand for lightweight state management. The project follows a feature-based architecture with clean separation of concerns and includes authentication, error handling, and a polished UI with dark/light mode support.
The application provides full administrative capabilities for:
- Stations: Monitoring and management stations
- Sensors: Sensor devices and data collection points
- Instruments: Measurement and testing instruments
- Certificates: Certification management and tracking
- Personnel: User management and role assignments

## Development Commands

- `bun dev` - Start development server
- `bun build` - Build for production (includes TypeScript compilation)
- `bun lint` - Run ESLint
- `bun preview` - Preview production build
- `bun format:check` - Check formatting with Prettier
- `bun format` - Format code with Prettier
- `bun knip` - Run Knip for unused code detection

## Architecture Overview

### Key Technologies
- **Package Manager**: Bun for fast dependency management and script execution
- **Build Tool**: Vite with React SWC plugin for optimized builds
- **Routing**: TanStack Router with file-based routing for type-safe navigation
- **Data Fetching**: TanStack React Query with Axios for efficient server state management
- **State Management**: Zustand stores for lightweight client state
- **UI Framework**: Shadcn UI (Radix UI + Tailwind CSS) with RTL customizations
- **Authentication**: Clerk integration with protected routes
- **Database**: Supabase integration for backend services
- **Styling**: Tailwind CSS v4 with CSS variables for theming and RTL support

### Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Shadcn UI components (customized for RTL)
│   ├── layout/          # Layout components (header, sidebar, etc.)
│   └── data-table/      # Custom data table components
├── context/             # React context providers (theme, layout, etc.)
├── features/            # Feature-based modules
│   ├── stations/        # Station management feature
│   ├── settings/        # Settings feature
│   └── auth/            # Authentication components
├── hooks/               # Custom React hooks
├── lib/                 # Utility functions and helpers
├── routes/              # TanStack Router file-based routes
│   ├── _authenticated/  # Protected routes wrapper
│   ├── (auth)/          # Authentication pages
│   └── (errors)/        # Error pages
├── stores/              # Zustand state stores
├── styles/              # CSS and theme files
└── main.tsx            # Application entry point
```
> NOTE: features/auth features/tasks features/users is DUMMY DATA for reference or design and file structure guideline

### Key Features

1. **RTL Support**: Many UI components are customized for right-to-left language support
2. **Responsive Design**: Mobile-first responsive layout
3. **Dark/Light Mode**: Theme switching with persistence
4. **Global Search**: Command palette for navigation
5. **Data Tables**: Advanced table component with filtering, sorting, and pagination
6. **Authentication**: Clerk integration with protected routes
7. **Error Handling**: Global error handling with toast notifications

### Component Customizations

**Modified Components** (general updates including RTL):
- scroll-area, sonner, separator

**RTL Updated Components** (specific RTL language support):
- alert-dialog, calendar, command, dialog, dropdown-menu, select, table, sheet, sidebar, switch

### State Management

- **Zustand**: Used for auth state (`auth-store.ts`)
- **TanStack Query**: Handles server state and caching
- **React Context**: Theme, layout, direction, and font providers

### Routing Structure

- TanStack Router with file-based routing
- `_authenticated` layout wraps protected routes
- `(auth)` contains authentication pages
- `(errors)` contains error pages (401, 403, 404, 500, 503)

### Data Fetching Pattern

- Axios for HTTP requests
- TanStack Query for caching and state management
- Global error handling in query cache
- Automatic retry logic with environment-specific settings

### Styling

- Tailwind CSS v4 with custom configuration
- CSS variables for theming
- Component-based styling with `cn()` utility
- RTL support through custom CSS overrides

### Development Notes

- Use `@/` alias for imports from src directory
- Components follow the feature-based organization
- Shadcn CLI can be used for non-customized components
- RTL components require manual updates to preserve customizations
- TypeScript strict mode enabled
- ES modules configuration

## GOAL
- your task is to help the user write clean, simple, readable, modular, well-documented code.
- do exactly what the user asks for, nothing more, nothing less.
- think hard, like a Senior Developer would.

## COMMENTS
- every file should have clear Header Comments at the top, explaining where the file is, and what it does
- all comments should be clear, simple and easy-to-understand
- when writing code, make sure to add comments to the most complex / non-obvious parts of the code
- it is better to add more comments than less

## UI DESIGN PRINCIPLES
- the UI of Vectal needs to be simple, clean, and minimalistic
- we aim to achive great UI/UX, using Shadcn ui or ChatGPT style does
- the main colors are black & white, with the main accent color is deep blue
- we also use shades of gray in our app (neutral gray, not blue-tinted)
