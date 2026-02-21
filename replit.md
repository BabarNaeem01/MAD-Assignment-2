# Taj Mahal Restaurant App

## Overview

This is a full-stack restaurant management mobile application called "Taj Mahal" built with Expo (React Native) for the frontend and Express.js for the backend. The app provides a complete restaurant experience including menu browsing, cart/ordering, table reservations, user authentication, and an admin dashboard. It targets web, iOS, and Android platforms through Expo's cross-platform capabilities.

The app uses Pakistani Rupee (PKR) pricing and includes Pakistani payment methods (JazzCash, Easypaisa, Cash on Delivery), indicating it's tailored for the Pakistani market.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: Expo SDK 54 with React Native 0.81, using the new architecture (`newArchEnabled: true`)
- **Routing**: expo-router v6 with file-based routing. The app uses a tab-based layout with 5 tabs (Home, Menu, Reserve, Orders, Profile) plus modal screens for menu item details, cart, login, registration, and dashboard
- **State Management**: React Context API via a custom `AppProvider` in `lib/store.ts`. State includes user authentication, cart, orders, and reservations. Data is persisted locally using `@react-native-async-storage/async-storage`
- **Data Fetching**: TanStack React Query is set up with a custom `apiRequest` helper in `lib/query-client.ts` that constructs API URLs from `EXPO_PUBLIC_DOMAIN` environment variable
- **Styling**: React Native StyleSheet (no CSS-in-JS library). Color constants defined in `constants/colors.ts` with a warm restaurant theme (primary red `#C4432B`, accent gold `#D4A853`, cream background `#FFF9F2`)
- **Fonts**: Playfair Display (Regular, SemiBold, Bold) via `@expo-google-fonts/playfair-display`
- **Animations**: react-native-reanimated for entry animations
- **UI Libraries**: expo-image, expo-linear-gradient, expo-blur, expo-haptics, expo-glass-effect, @expo/vector-icons (Ionicons)
- **Menu Data**: Currently hardcoded as static data in `lib/data.ts` with TypeScript interfaces for MenuItem, CartItem, Order, Reservation, etc. The menu items array `MENU_ITEMS` contains items categorized as appetizers, mains, desserts, drinks, and ramadan specials

### Backend Architecture
- **Framework**: Express.js v5 running on Node.js
- **Server Entry**: `server/index.ts` - sets up CORS (supporting Replit domains and localhost), serves static builds in production
- **API Routes**: `server/routes.ts` - currently a skeleton with no implemented API routes (just creates HTTP server). All routes should be prefixed with `/api`
- **Storage Layer**: `server/storage.ts` - defines an `IStorage` interface with a `MemStorage` in-memory implementation. Currently only supports basic user CRUD operations
- **Build Process**: Server is bundled with esbuild for production (`server:build` script). The Expo web app is built via a custom `scripts/build.js` that handles static export

### Data Storage
- **Database Schema**: Drizzle ORM with PostgreSQL. Schema defined in `shared/schema.ts` with a `users` table (id, username, password). Uses `drizzle-zod` for schema validation
- **Current State**: The database schema is minimal - only a users table exists. Most app data (menu items, orders, reservations) is currently managed client-side in local storage. The app is designed to be extended with server-side persistence
- **Migrations**: Drizzle Kit configured in `drizzle.config.ts`, migrations output to `./migrations` directory. Use `npm run db:push` to push schema changes

### Authentication
- Currently implemented client-side only in `lib/store.ts` with hardcoded admin/manager credentials (`ADMIN_CREDENTIALS`, `MANAGER_CREDENTIALS` from `lib/data.ts`)
- Supports three user roles: `customer`, `manager`, `admin`
- Login and registration screens exist as modal routes
- No server-side auth is implemented yet

### Key File Structure
```
app/                    # Expo Router file-based routing
  (tabs)/               # Tab navigator screens
    index.tsx           # Home screen with specials
    menu.tsx            # Full menu with category filters
    reserve.tsx         # Table reservation form
    orders.tsx          # Order history
    profile.tsx         # User profile & settings
  menu-item/[id].tsx    # Menu item detail (modal)
  cart.tsx              # Shopping cart & checkout
  login.tsx             # Login modal
  register.tsx          # Registration modal
  dashboard.tsx         # Admin/manager dashboard
server/                 # Express backend
  index.ts              # Server entry, CORS, static serving
  routes.ts             # API route registration (skeleton)
  storage.ts            # Data storage interface & in-memory impl
shared/                 # Shared between client and server
  schema.ts             # Drizzle ORM database schema
lib/                    # Client-side utilities
  data.ts               # Menu data, types, constants
  store.ts              # App context/state management
  query-client.ts       # React Query + API client setup
constants/              # App constants
  colors.ts             # Theme colors
components/             # Reusable React components
scripts/                # Build scripts
```

### Development Workflow
- **Dev mode**: Run `expo:dev` and `server:dev` concurrently. The Expo dev server proxies through Replit's dev domain
- **Production**: Build static web bundle with `expo:static:build`, bundle server with `server:build`, run with `server:prod`
- **Database**: `db:push` pushes Drizzle schema to PostgreSQL via `DATABASE_URL` env var

## External Dependencies

### Database
- **PostgreSQL**: Connected via `DATABASE_URL` environment variable. Used through Drizzle ORM with the `pg` driver package

### Key NPM Packages
- **Expo SDK 54**: Core mobile framework with numerous modules (image-picker, location, haptics, etc.)
- **Express v5**: Backend HTTP server
- **Drizzle ORM + drizzle-zod**: Database ORM and schema validation
- **TanStack React Query v5**: Server state management and caching
- **react-native-reanimated**: Animations
- **react-native-gesture-handler**: Touch handling
- **react-native-keyboard-controller**: Keyboard-aware scroll views
- **patch-package**: Applied via postinstall for dependency patches

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (required for server/database)
- `REPLIT_DEV_DOMAIN`: Replit development domain (used for CORS and Expo proxy)
- `REPLIT_DOMAINS`: Comma-separated production domains
- `REPLIT_INTERNAL_APP_DOMAIN`: Deployment domain for static builds
- `EXPO_PUBLIC_DOMAIN`: Public API domain exposed to the Expo client