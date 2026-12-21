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

## Skin checks
- Choose each skin from the top selector, restart and verify the selection is retained.
- In Vinyl, skip tracks and confirm the tonearm lifts, the old record leaves left, the new record enters left, and the tonearm returns. Playback must not wait on this visual exchange.
- In Vinyl, verify the square album sleeve and tinted record swap together, the title/artist label truncates cleanly, and the blurred background cross-fades. Swipe the record to skip tracks; drag or tap the arm to play/pause. Test light and dark mode, portrait and landscape.
- In Dot Matrix, verify title/artist, circular art, one play/pause button above previous/next, and no bottom bar. Grant audio access only if desired; the spectrum must stay idle on silence, pause, unavailable output, and without permission.
- Test rapid skips, delayed/missing artwork, background/foreground, disabled animation preference, portrait, landscape and narrow screens.

The starting orientation preference, permanent settings redesign and per-app whitelist are intentionally deferred.
