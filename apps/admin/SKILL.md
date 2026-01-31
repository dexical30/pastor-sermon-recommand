# Admin (Web Dashboard)

## Service Description

Admin is the web dashboard for Church Pastor Mono. It provides authenticated management of users, pastors, and sermons, and supports browsing and search. It uses the backend REST API for all data and auth, and is built as a SPA with client-side routing and generated API types.

## Folder Architecture

```
src/
├── main.tsx                # Entry
├── app.css                 # Global styles
├── routeTree.gen.ts        # Generated TanStack Router tree
├── api/                    # Backend API client
│   ├── client.ts           # Client setup
│   └── generated/          # OpenAPI-generated client, types, core (auth, params, etc.)
├── components/             # Layout and shared UI
│   ├── app-header.tsx, app-sidebar.tsx, theme-toggle.tsx
│   └── ui/                 # Radix-based primitives (button, card, dialog, table, etc.)
├── config/                 # App config
├── features/               # Domain-specific hooks (React Query)
│   ├── auth/               # login, refresh, react-query keys/mutations/queries
│   ├── pastor/             # react-query keys/query
│   ├── sermon/             # react-query keys/query
│   └── users/              # react-query keys/query
├── hooks/                  # Shared hooks (e.g. use-mobile)
├── lib/                    # Utils (e.g. cn)
├── providers/              # Theme provider
├── routes/                 # TanStack Router pages
│   ├── __root.tsx, index.tsx
│   ├── sign-in.tsx, profile.tsx, settings.tsx
│   ├── pastors/, sermons/, search/
│   └── users/              # User management
│       └── -components/     # create-user-modal, edit-user-modal, user-table
├── shared/                 # Shared helpers (datetime, mock data)
└── store/                  # Global client state (e.g. auth-store)
```

## Tech Stack

- **Framework**: React 19
- **Build**: Vite 6, TypeScript
- **Routing**: TanStack Router (file-based, with router plugin)
- **Data fetching**: TanStack React Query
- **Forms**: React Hook Form, Zod, @hookform/resolvers
- **UI**: Radix UI primitives, Tailwind CSS 4, tw-animate-css, overlay-kit
- **Icons**: Lucide React
- **State**: Zustand (e.g. auth store)
- **Theme**: next-themes
- **API**: OpenAPI-generated client (@hey-api/openapi-ts), workspace @packages/api
- **Toasts**: Sonner
