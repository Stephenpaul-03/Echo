# Echo Reborn

A native React Native / Expo + Paper foundation for a player-agnostic Android now-playing display.

## Foundation

- Shared Paper components, gallery, adaptive layouts, themes and settings from Starter-Kits.
- Android notification listener and standard MediaSession integration ported from Echo.
- Track metadata, artwork, playback state, session and package identity, available transport actions and queue context (when the player exposes them).
- Two selectable skins: Vinyl and Dot Matrix. Choose a skin in Settings; the last selection is remembered. Both support light and dark mode and portrait and landscape.
- Real-time output spectrum on compatible Android devices (opt-in audio permission; no recordings).
- App whitelist and starting orientation preferences are not implemented yet.

No web or Electron target. iOS retains the starter shell but does not support Android media-session access.

## Development

Node.js 22, Java 17 and Android SDK are required. Use a custom native development build, not Expo Go.

```sh
npm ci
npm run android
npm run check:release
```

Grant notification access from the now-playing screen and start playback in a compatible music player. Artwork depends on what the active media session exposes; disc palettes are derived from its cached artwork. Dot Matrix uses Android’s output mix, not per-player audio, and may remain idle on devices that restrict capture. See [manual checks](docs/testing.md).

The project inherits the starter's GPL-3.0-only license. The original Echo integration retains its MIT notice in [licenses/Echo-MIT.txt](licenses/Echo-MIT.txt).

## CI test builds

- [Android Debug Test APK](https://github.com/Stephenpaul-03/Echo-Reborn/actions/workflows/android-debug-test.yml): ARM64 Expo development build for Pocket Metro (install once after native changes).
- [Pocket Metro Bundle](https://github.com/Stephenpaul-03/Echo-Reborn/actions/workflows/pocket-metro-bundle.yml): validated Android JavaScript and assets ZIP, including launcher metadata. Select the intended source branch in the workflow dispatcher. Extract the GitHub artifact and import its inner ZIP in Pocket Metro; tap **Serve** then **Open**.
- [Standalone release test APK](https://github.com/Stephenpaul-03/Echo-Reborn/actions/workflows/template-apk.yml): self-contained release-mode preview; not a Pocket Metro target.

The debug and bundle workflows also run on changes to their build tooling, not ordinary application commits. For local bundle export, run `npm run build:pocket-metro` (requires the `zip` and `unzip` commands). Rebuild the debug APK after any native dependency, permission, or configuration change.
