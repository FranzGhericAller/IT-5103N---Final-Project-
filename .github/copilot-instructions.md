<!--
  Short, actionable instructions for AI coding agents working on PokeExplorer.
  Keep this file focused on discoverable patterns, commands, and examples
  rather than generic advice.
-->

# Copilot / AI Agent Instructions — PokeExplorer

Purpose: quickly orient an AI to the codebase so it can make safe, focused
changes (features, fixes, or documentation). Include concrete commands,
file examples and patterns observed in the project.

Quick start commands
- Install deps: `npm install` (Node >= 18 required)
- Metro: `npm start`
- Android (PowerShell):
  ```powershell
  cd android; .\gradlew clean; .\gradlew assembleDebug
  ```
- iOS: `cd ios; pod install` then open the workspace in Xcode or `npm run ios`
- Tests / lint: `npm test` and `npm run lint`

High-level architecture (what to know first)
- Frontend: bare React Native (TypeScript). Entry: `App.tsx`.
- Navigation: `src/navigation/RootNavigator.tsx` defines the root stack and
  bottom tabs (see `RootStackParamList` for route types).
- State: Redux Toolkit slices live in `src/store/` (e.g. `authSlice.ts`,
  `pokedexSlice.ts`). Use `useAppSelector` and `useAppDispatch` helpers from
  `src/store/index.ts` when reading/updating state.
- Services: network + platform integrations are in `src/services/`.
  - `pokeApi.ts` wraps PokeAPI with caching patterns (`storage` helpers).
  - `firebase.ts` relies on native config files and intentionally exports
    the RN Firebase app object without additional JS initialization.
- UI: `src/screens/*` contain screens; reusable parts live under
  `src/components/`.

Project-specific conventions and patterns
- Path alias: `@/*` resolves to `src/*` (see `tsconfig.json`). Prefer
  imports like `@/services/pokeApi`.
- Redux: asynchronous work uses `createAsyncThunk` in slice files and
  `extraReducers` to handle lifecycle states. Example: `loadPokemonPage`
  (`src/store/pokedexSlice.ts`) that calls `fetchPokemonPage`.
- Caching: client-side cache uses a small storage service (`src/services/storage.ts`)
  and `storageKeys` to persist things like `cachedPokemon` and
  `recentSearches`.
- Firebase: native files must be present for RN Firebase to initialize:
  - Android: `android/app/google-services.json`
  - iOS: `ios/PokeExplorer/GoogleService-Info.plist`
  Code sometimes `require()`s Firebase modules lazily (see `App.tsx`) to
  avoid timing/init race conditions; follow that pattern when adding
  code that depends on native Firebase state.
- Notifications & Android 13+: App requests `POST_NOTIFICATIONS` at runtime
  (see `App.tsx`) and schedules alarms. The project assumes
  `SCHEDULE_EXACT_ALARM` is granted via `AndroidManifest.xml` when needed.

Integration points & external deps to watch for
- `@react-native-firebase/*` modules — changes often require a native
  rebuild (`cd android; .\gradlew clean` / reinstall pods on iOS).
- Hardware/machine integrations: `react-native-vision-camera`,
  `react-native-maps`, `react-native-sensors`, `react-native-voice`.
  Adding or updating these usually requires native linking and a rebuild.
- PokeAPI (https://pokeapi.co) is the canonical data source in
  `src/services/pokeApi.ts` — respect rate limits and use the caching
  layer when possible.

Where to make changes (practical examples)
- Add a new screen: create `src/screens/MyScreen.tsx`, export it, add a
  route in `RootNavigator.tsx` and update `RootStackParamList` types.
- Add a new backend interaction: add a function in `src/services/*`, then
  call it from a `createAsyncThunk` in the appropriate slice under
  `src/store/` and handle fulfilled/pending/rejected in `extraReducers`.
- Caching example: `fetchPokemonDetail` caches results into
  `storageKeys.cachedPokemon` — follow this pattern for expensive API calls.

Debugging & developer workflow tips
- Quick logs: `RootNavigator.tsx` and `App.tsx` include debug console logs
  (look for `🔐` and `🔥` tags used in the codebase).
- Metro + device logs: use `npm start` for Metro and `adb logcat` for
  Android device logs when native errors occur.
- When editing native code or adding native deps: rebuild the native
  projects (Android: `cd android; .\gradlew clean assembleDebug`; iOS:
  `cd ios; pod install` then build in Xcode).

Tests & formatting
- Unit tests use Jest (`npm test`). Focus tests on `src/services` and
  `src/store` slices where business logic lives.
- Linting: `npm run lint` (ESLint + project rules).

When uncertain
- Search for examples in `src/` first (services, slices, screens). Match
  existing patterns (async thunks, lazy `require()` for Firebase) rather
  than introducing new global patterns.
- If a change touches native modules or build files, include rebuild
  instructions in your PR description and test locally on device/emulator.

Files to read first (quick reference)
- `App.tsx` — app entry and notification / firebase usage
- `src/navigation/RootNavigator.tsx` — route layout and debug logs
- `src/services/pokeApi.ts` — API + caching examples
- `src/services/firebase.ts` — Firebase integration notes
- `src/store/*.ts` — Redux slices patterns
- `tsconfig.json` — `@/*` path alias
- `package.json` — scripts (start, ios, android, test, lint)

If anything here seems incomplete or unclear, ask: "Which area should I
expand (architecture, build steps, or specific code examples)?" and point
to the file or feature you want more detail about.
