# Verification

Run `npm ci` and `npm run check:release` on a clean checkout.

## Android
- Install a development build and open Echo Reborn.
- Confirm the notification-access prompt opens Android settings. Grant access and return.
- Start playback in a compatible media player. Verify metadata, artwork, artwork updates, and the source label.
- Pause, resume and change songs; test a second media app and a session without artwork.
- Revoke notification access and return; ensure media content clears and access can be granted again.
- Verify settings, shared component gallery, light/dark themes, and the Android back button.
- Check phone and tablet layouts in portrait and landscape.

The skin, orientation preference, and per-app whitelist are intentionally deferred.
