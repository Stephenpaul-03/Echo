# Echo Reborn

A native React Native / Expo + Paper foundation for a player-agnostic Android now-playing display.

## Foundation

- Shared Paper components, gallery, adaptive layouts, themes and settings from Starter-Kits.
- Android notification listener and standard MediaSession integration ported from Echo.
- Track metadata, artwork, playback state, session and package identity, available transport actions and queue context (when the player exposes them).
- Three selectable skins: Vinyl, Compact Disc and Dot Matrix. The last selected skin is remembered.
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
