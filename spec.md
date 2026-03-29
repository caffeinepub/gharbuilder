# GharBuilder

## Current State
GharBuilder is a full-stack construction marketplace with role-based access (Client, Builder, Labour), project posting, quotes, chat, notifications, and admin panel. The app starts at the Landing page ("/"). Login and Register pages exist. Dark black/purple theme with 3D animations.

## Requested Changes (Diff)

### Add
- A Language Selection page (`/select-language`) shown the very first time a user opens the app (before anything else)
- The page displays 100+ world languages in a searchable grid, each shown in its native script + English name
- When a language is selected, it is saved to localStorage (`gharbuilder_language`) and the user is redirected to the Landing page
- A `useLanguage` context hook that provides the currently selected language app-wide
- A route `/select-language` for the page

### Modify
- App.tsx root layout: on first load, if no language is saved in localStorage, redirect to `/select-language` before rendering anything
- After language selection the user goes to "/" (Landing)

### Remove
- Nothing removed

## Implementation Plan
1. Create `src/frontend/src/contexts/LanguageContext.tsx` — React context + provider that reads/writes `gharbuilder_language` from localStorage
2. Create `src/frontend/src/pages/LanguageSelect.tsx` — full-screen dark page with GharBuilder logo/title, search input, scrollable grid of 100+ languages (native name + English label), each as a clickable card; selecting saves to context+localStorage and navigates to "/"
3. Update `src/frontend/src/App.tsx` — add `/select-language` route; in RootLayout, if no language in localStorage and path is not `/select-language`, redirect there
4. Update `src/frontend/src/main.tsx` — wrap app in LanguageProvider
