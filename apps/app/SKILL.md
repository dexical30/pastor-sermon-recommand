# App (React Native / Expo)

## Service Description

App is the React Native (Expo) mobile client for Church Pastor Mono. It lets users sign in, browse pastors and sermons, play sermon media, view summaries and timelines, and use AI chat (search, ask, summary) against the backend API. It targets iOS, Android, and web via Expo, with shared UI and navigation.

## Folder Architecture

```
src/
├── index.tsx               # Entry
├── App.tsx                 # Root component
├── api/                    # Generated API client (OpenAPI/TS)
│   ├── client.gen.ts, sdk.gen.ts, types.gen.ts
│   ├── client/             # Fetch client, types, utils
│   └── core/               # Auth, params, serializers, SSE
├── components/             # Reusable UI and feature components
│   ├── chat/               # Chat UI (Bubble, Chat)
│   ├── layout/             # BaseLayout (native + web)
│   ├── ui/                 # Box, Button, Icon, Input, Text
│   ├── unistyle/           # Theme and Unistyles config
│   ├── EmptyScreen.tsx
│   └── SecureInput.tsx
├── constants/              # App constants
├── features/               # Domain-specific data/API hooks
│   ├── auth/               # login, signup
│   ├── pastor/             # pastor queries
│   └── sermon/             # keys, mutations, queries
├── screens/                # Screen trees and navigation
│   ├── Router.tsx          # Root navigator
│   ├── auth/               # Login, Signup, Router
│   ├── debug/              # DebugScreen, Router
│   └── pastor/             # Home, Detail, SermonDetail, Talk, TalkSermon, Router
│       └── components/     # Header, SermonList, SermonPlayer, Summary, Timeline
└── navigation-types.ts     # Typed route params
```

## Tech Stack

- **Runtime**: React Native (Expo ~54)
- **Language**: TypeScript
- **Navigation**: @react-navigation/native, native-stack, bottom-tabs
- **Data fetching**: @tanstack/react-query
- **API client**: Generated from OpenAPI (@hey-api/openapi-ts), @hey-api/client-fetch
- **Styling**: react-native-unistyles
- **UI**: Expo (vector-icons, image, linking, etc.), lucide-react-native, @gorhom/bottom-sheet
- **Media**: react-native-youtube-iframe
- **Storage**: @react-native-async-storage/async-storage
- **Dev**: Storybook (React Native), Maestro (e2e), EAS (updates/deploy)
