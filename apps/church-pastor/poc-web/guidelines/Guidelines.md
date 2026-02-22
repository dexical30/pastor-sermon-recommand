Create a modern AI chat interface based on shadcn/ui components.

Use:
- Card
- Button
- Input
- ScrollArea
- Avatar
- Badge

Style direction:
Warm, spiritual, slightly luxurious.
Deep burgundy or navy background.
Gold accent color.
Glassmorphism and soft glow shadows.
Serif typography for Bible verse cards.
Modern sans-serif for chat text.

Layout:
Single page.
Centered max-width 3xl.
Soft spacing.
Rounded cards.
Elegant hover animations.

The design should feel:
Warm, intimate, sacred.
Like a quiet cathedral at sunset.
Not corporate. Not minimal. Emotional but structured.



## Entry Files

- **src/App.tsx**  
  The root entry component of the application.  
  It is responsible for setting up global providers, layouts, navigation, and overall app initialization.

- **src/globals.css**  
  The global stylesheet using **Tailwind CSS v4**.  
  This file includes Tailwind's base, components, and utilities layers, as well as global resets, typography rules, and shared styles.

## Folder Structure

```txt
src/
 ├─ App.tsx             # Root app entry (providers, layouts, navigation)
 ├─ globals.css         # Global styles (Tailwind CSS v4)
 ├─ screens/            # All screens (Login, SignUp, Home, Locations, Settings, etc.)
 ├─ components/         # App-level reusable UI components (Card, AlertItem, etc.)
 │    └─ ui/            # Base UI elements (Button, Input, Badge, etc.)
 ├─ hooks/              # Custom React hooks
 ├─ services/           # API requests and server communication
 ├─ store/              # Global state management (Zustand, Jotai, etc.)
 ├─ types/              # TypeScript type definitions
 ├─ utils/              # Simple helper functions
 ├─ assets/             # Icons, images, and static assets
 ├─ layouts/            # Shared page layouts
 ├─ providers/          # Global providers (AuthProvider, ThemeProvider, QueryProvider, etc.)
 └─ config/             # Environment configs and application constants
```