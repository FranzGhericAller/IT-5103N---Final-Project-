## PokeExplorer

An AR-enabled Pokédex experience built with bare React Native (0.74.5). Players authenticate via Firebase, explore the world with geolocation hunts, capture Pokémon with camera overlays, use voice search, and share discoveries in a community feed. The app runs on iOS and Android with platform-specific permissions handled through `react-native-permissions`.

### Tech stack

- React Native CLI (TypeScript)
- Redux Toolkit for state + AsyncStorage caching
- React Navigation (native stack + tabs)
- Firebase Auth / Realtime Database / Storage
- PokeAPI for canonical Pokémon data
- Hardware integrations: `react-native-maps`, `react-native-geolocation-service`, `react-native-vision-camera`, `react-native-voice`, `react-native-sensors`, `react-native-push-notification`, `react-native-share`
- Theming via custom `ThemeProvider`

### Project structure

```
src/
  components/          Reusable UI pieces
  screens/             Feature screens (Auth, Pokedex, Hunt, Capture, etc.)
  services/            API, hardware, storage helpers
  store/               Redux slices (auth, pokedex, hunt, capture, community)
  navigation/          Root stack + tab navigators
  theme/               Color + spacing tokens
  utils/               Biome logic, helpers
```

### Environment variables

Create a `.env` file (copy `.env.example`) and fill in Firebase + map keys:

```
cp .env.example .env
```

You must also add the native Firebase config files (`google-services.json` and `GoogleService-Info.plist`) before building on device/simulator.

### Installation

```bash
npm install
cd ios && pod install && cd ..
```

### Running

```bash
npm start            # Metro
npm run ios          # iOS simulator/device
npm run android      # Android emulator/device
```

### Key features

- **Auth & Profiles**: Email/password + anonymous demo via Firebase. Profiles track discoveries, captures, streaks, and settings.
- **Pokédex**: PokeAPI integration with search (text + voice), favorites, detail view (stats, abilities, evolutions, flavor text). Recent searches cached offline.
- **Hunt mode**: Geolocation + map spawns tied to derived biomes, proximity notifications, encounter logging.
- **AR Capture**: Vision Camera overlay to photograph Pokémon, save galleries, and share.
- **VR-lite Habitats**: Simple gyroscope-driven panorama explorer per Pokémon.
- **Voice & Multimedia**: `@react-native-voice/voice` for search commands, lazy sprite loading, gallery management.
- **Community Feed**: Share captures (with Firebase Storage uploads), view peers’ posts, social-style layout.
- **Notifications**: Local alerts for nearby encounters and daily challenges.

### Testing & linting

```bash
npm test
npm run lint
```

### Known follow-ups

- Provide production Firebase credentials + Google Maps keys.
- Supply real AR assets / panoramas if desired.
- Expand unit coverage (services + reducers) for CI.
- Configure Android release keystores and iOS provisioning before shipping.

### Credits

Built for IT5103N Advanced Mobile Development final project. Data sourced from [PokeAPI](https://pokeapi.co/). AR overlays rely on official or fan-provided sprites—ensure asset licensing before public release.
