import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/hooks/use-app-theme';
import { Text, useTheme } from 'react-native-paper';
import type { TrackSnapshot } from '@/features/now-playing/types';
import { useArtworkPalette } from '../use-artwork-colors';
import { useDiscMotion, useDiscSpin } from '../use-disc-motion';
import { discColors, mixColor, sameVisualTrack } from '../skin-model';
import { Artwork } from './artwork';
import { Progress, Transport, type Control } from './skin-controls';

type Gradient = [string, string, string];
type Scene = { key: string; colors: Gradient; artwork?: string | null };
/** Keep the old scene mounted until fully transparent. Decode the next image at
 * zero opacity, then fade it in over a permanent theme-colored background. */
function ColorBackdrop({ colors, artwork, base, ready, clearing, motion }: {
  colors: Gradient; artwork?: string | null; base: string; ready: boolean; clearing: boolean; motion: boolean;
}) {
  const key = JSON.stringify([colors, artwork]);
  const [layer, setLayer] = useState<Scene>({ key, colors, artwork });
  const [loaded, setLoaded] = useState<string | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let live = true;
    let animation: Animated.CompositeAnimation | undefined;
    const desired = JSON.parse(key) as [Gradient, string | null];
    const fade = (toValue: number, duration: number, done?: () => void) => {
      animation = Animated.timing(opacity, { toValue, duration: motion ? duration : 0, easing: Easing.inOut(Easing.cubic), useNativeDriver: true, isInteraction: false });
      animation.start(({ finished }) => { if (finished && live) done?.(); });
    };
    opacity.stopAnimation(value => {
      if (!live) return;
      const replace = ready && !clearing && layer.key !== key;
      if (clearing || !ready || replace) {
        fade(0, Math.round(480 * value), () => {
          if (replace) {
            setLoaded(null);
            setLayer({ key, colors: desired[0], artwork: desired[1] });
          }
        });
      } else if (!layer.artwork || loaded === layer.key) {
        fade(1, Math.round(760 * (1 - value)));
      }
    });
    return () => { live = false; animation?.stop(); };
  }, [key, clearing, ready, layer.key, layer.artwork, loaded, motion, opacity]);
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: base }]}>
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
      <LinearGradient colors={layer.colors} locations={[0, .55, 1]} style={StyleSheet.absoluteFill} />
      {layer.artwork ? <Image key={layer.key} source={{ uri: layer.artwork }} blurRadius={70} contentFit="cover" cachePolicy="memory-disk" transition={0} style={[StyleSheet.absoluteFill, { opacity: .18 }]} onLoadEnd={() => setLoaded(layer.key)} /> : null}
    </Animated.View>
  </View>;
}

function Vinyl({ size, track, active, motion, tint, light }: { size: number; track: TrackSnapshot | null; active: boolean; motion: boolean; tint: string; light: boolean }) {
  const rotation = useDiscSpin(active && Boolean(track?.playing), motion);
  const label = size * .49;
  const center = light ? '#f5f2ef' : '#272528';
  const ink = light ? '#323034' : '#f0edeb';
  const title = Array.from(track?.title ?? 'Nothing playing');
  const letters = title.length > 28 ? [...title.slice(0, 27), '…'] : title;
  const spacing = Math.min(14, 270 / Math.max(letters.length - 1, 1));
  return (
    <Animated.View style={[styles.circular, { width: size, height: size, borderRadius: size / 2, backgroundColor: tint + (light ? 'a8' : 'd6'), transform: [{ rotate: rotation }], borderWidth: 1.5, borderColor: light ? '#ffffffab' : '#ffffff30' }]}>
      <LinearGradient colors={light ? ['#ffffff77', '#ffffff0d', '#ffffff44', '#4a475324'] : ['#ffffff36', '#0a091538', '#ffffff20', '#00000066']} start={{ x: .1, y: .1 }} end={{ x: .9, y: .9 }} style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]} />
      {Array.from({ length: 14 }, (_, index) => {
        const diameter = size * (.52 + index * .033);
        return <View key={index} style={{ position: 'absolute', width: diameter, height: diameter, borderRadius: diameter / 2, borderWidth: index % 4 === 0 ? 1 : .6, borderColor: light ? '#ffffff3d' : '#ffffff20' }} />;
      })}
      <View accessible accessibilityLabel={track?.title ?? 'Nothing playing'} style={{ width: label, height: label, borderRadius: label / 2, backgroundColor: center, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: light ? '#ffffff' : '#ffffff30' }}>
        {letters.map((letter, i) => {
          const degrees = (i - (letters.length - 1) / 2) * spacing;
          const angle = degrees * Math.PI / 180;
          const radius = label * .38;
          const fontSize = Math.max(8, Math.min(label * .095, radius * spacing * Math.PI / 180 * .88));
          return <Text key={i} accessible={false} style={{ position: 'absolute', left: label / 2 + Math.sin(angle) * radius - fontSize * .65, top: label / 2 - Math.cos(angle) * radius - fontSize / 2, width: fontSize * 1.3, height: fontSize * 1.4, includeFontPadding: false, textAlign: 'center', color: ink, fontSize, lineHeight: fontSize * 1.2, fontFamily: 'Figtree-600', fontWeight: 'normal', transform: [{ rotate: `${degrees}deg` }] }}>{letter}</Text>;
        })}
        <View style={{ width: label * .19, height: label * .19, borderRadius: label, borderWidth: 1, borderColor: ink + '55', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: label * .07, height: label * .07, borderRadius: label, backgroundColor: ink + '88' }} />
        </View>
      </View>
    </Animated.View>
  );
}

function Tonearm({ size, arm, top, right, track, control, busy, light, dragging }: {
  size: number; arm: Animated.Value; top: number; right: number; track: TrackSnapshot | null; control: Control; busy: boolean; light: boolean; dragging: React.MutableRefObject<boolean>;
}) {
  const playing = Boolean(track?.playing);
  const toggle = playing ? 'pause' : 'play';
  const enabled = !busy && Boolean(track?.actions.includes(toggle));
  const base = Math.max(34, size * .115);
  const length = size * .88;
  const extraRight = Math.min(right, length * .20);
  const hitWidth = size * .55 + base + extraRight;
  const progress = useRef(playing ? 0 : 1);
  const start = useRef(0);
  const gestureTrack = useRef<TrackSnapshot | null>(null);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({ track, control, busy, enabled, playing, toggle, base, length, hitWidth, extraRight });
  useLayoutEffect(() => {
    latest.current = { track, control, busy, enabled, playing, toggle, base, length, hitWidth, extraRight };
  }, [track, control, busy, enabled, playing, toggle, base, length, hitWidth, extraRight]);
  useEffect(() => {
    const id = arm.addListener(({ value }) => { progress.current = value; });
    return () => { arm.removeListener(id); if (pending.current) clearTimeout(pending.current); dragging.current = false; };
  }, [arm, dragging]);
  const gesture = useMemo(() => {
    const settle = (target: number) => Animated.timing(arm, { toValue: target, duration: 210, useNativeDriver: true, isInteraction: false }).start();
    return PanResponder.create({
      onStartShouldSetPanResponder: event => {
        const current = latest.current;
        if (!current.enabled) return false;
        const { locationX, locationY } = event.nativeEvent;
        const x = locationX - (current.hitWidth - current.base / 2 - current.extraRight);
        const y = locationY - current.base / 2;
        const angle = (28 - 38 * progress.current) * Math.PI / 180;
        const along = -x * Math.sin(angle) + y * Math.cos(angle);
        const across = x * Math.cos(angle) + y * Math.sin(angle);
        return (Math.hypot(x, y) < current.base * .75) ||
          (along >= -12 && along <= current.length + 16 && Math.abs(across) <= 26);
      },
      onPanResponderGrant: () => {
        if (pending.current) clearTimeout(pending.current);
        dragging.current = true;
        gestureTrack.current = latest.current.track;
        start.current = progress.current;
        arm.stopAnimation();
      },
      onPanResponderMove: (_, state) => {
        if (latest.current.busy) return;
        const value = Math.max(0, Math.min(1, start.current + state.dx / Math.max(45, latest.current.length * .58)));
        progress.current = value;
        arm.setValue(value);
      },
      onPanResponderRelease: (_, state) => {
        dragging.current = false;
        const current = latest.current;
        if (current.busy || !sameVisualTrack(current.track, gestureTrack.current)) return;
        const target = Math.hypot(state.dx, state.dy) < 14 ? (current.playing ? 1 : 0) : progress.current >= .5 ? 1 : 0;
        const action = target === 1 ? 'pause' : 'play';
        if (current.track?.actions.includes(action)) {
          settle(target);
          if (current.playing !== (target === 0)) void current.control(action);
          // Restore the confirmed player state if a player ignores a command.
          pending.current = setTimeout(() => { if (!dragging.current && !latest.current.busy) settle(latest.current.playing ? 0 : 1); }, 1200);
        } else settle(current.playing ? 0 : 1);
      },
      onPanResponderTerminate: () => { dragging.current = false; if (!latest.current.busy) settle(latest.current.playing ? 0 : 1); },
      onPanResponderTerminationRequest: () => false,
    });
  }, [arm, dragging]);
  const rotation = arm.interpolate({ inputRange: [0, 1], outputRange: ['28deg', '-10deg'] });
  const elevation = arm.interpolate({ inputRange: [0, 1], outputRange: [1, .92] });
  return (
    <View {...gesture.panHandlers} collapsable={false} accessible accessibilityRole="button" accessibilityLabel={playing ? "Lift tonearm to pause" : "Lower tonearm to play"} accessibilityState={{ disabled: !enabled }} accessibilityActions={enabled ? [{ name: "activate" }] : []} onAccessibilityAction={() => { if (enabled) void control(toggle); }} style={{ position: 'absolute', top, right: right - extraRight, width: hitWidth, height: length + base, alignItems: 'flex-end', zIndex: 10, elevation: 9 }}>
      <View pointerEvents="none" style={{ width: base, height: base, marginRight: extraRight, borderRadius: base, backgroundColor: light ? '#ffffff77' : '#26262a77', borderWidth: 1, borderColor: '#c7c0b420', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: base * .71, height: base * .71, borderRadius: base, backgroundColor: light ? '#d5d3d5' : '#29292d', borderWidth: 2, borderColor: '#888484' }} />
      </View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: base / 2 - 10, right: extraRight + (base - 40) / 2, width: 40, height: length, alignItems: 'center', transformOrigin: 'center 10px', transform: [{ rotate: rotation }, { scaleY: elevation }] }}>
        <View style={{ width: 24, height: 29, backgroundColor: light ? '#c2bfc2' : '#19191d', borderRadius: 6, borderWidth: 1, borderColor: '#434348' }} />
        <LinearGradient colors={['#807d7b', '#ded9d0', '#848284']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: 8, flex: 1, borderRadius: 3 }} />
        <View style={{ width: 21, height: 39, backgroundColor: light ? '#b7b4b9' : '#1b1b20', borderWidth: 1, borderColor: light ? '#e4e2e5' : '#45454b', borderRadius: 4, transform: [{ rotate: '12deg' }] }}>
          <View style={{ width: 10, height: 4, alignSelf: 'center', marginTop: 5, borderRadius: 2, backgroundColor: '#88868b' }} />
        </View>
      </Animated.View>
    </View>
  );
}

export function VinylSkin({ track, control, active, motion, feedback }: {
  track: TrackSnapshot | null; control: Control; active: boolean; motion: boolean; feedback?: React.ReactNode;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { trueBlack } = useAppTheme();
  const theme = useTheme();
  const landscape = width > height;
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const { shown, translate, arm, recordVersion, busy, phase, dragging } = useDiscMotion(track, stage.width * 1.7, motion && active);
  const { colors: extracted, ready: paletteReady } = useArtworkPalette(shown?.artwork, Boolean(shown?.artworkPending));
  const light = !theme.dark;
  const colors = discColors(extracted, light, trueBlack);
  const foreground = light ? '#262429' : '#f8f6f3';
  const secondary = light ? '#504b51' : '#ded9d5';
  const button = light ? '#ffffff8c' : '#16151bb5';
  const tint = mixColor(extracted[0] ?? '#aaa4b1', light ? '#eae7ee' : '#27242e', light ? .60 : .62);
  const size = Math.max(0, Math.min(stage.width * .79, stage.height * .76));
  const groupWidth = size * 1.21;
  const groupHeight = size * 1.21;
  const left = (stage.width - groupWidth) / 2;
  const top = (stage.height - groupHeight) / 2;
  const sleeve = size * .80;
  const shared = { track, control, active, foreground, muted: secondary, button };
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, state) => Math.abs(state.dx) > 10 && Math.abs(state.dx) > Math.abs(state.dy) * 1.2,
    onPanResponderRelease: (_, state) => {
      if (Math.abs(state.dx) < 48 && Math.abs(state.vx) < .55) return;
      const action = state.dx < 0 ? 'skipNext' : 'skipPrevious';
      if (track?.actions.includes(action)) void control(action);
    },
  }), [control, track]);
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <ColorBackdrop colors={colors} artwork={shown?.artwork} base={theme.colors.background} clearing={phase === 'exit'} ready={Boolean(shown) && paletteReady} motion={motion && active} />
      <View style={{ flex: 1, paddingTop: Math.max(insets.top, 10), paddingLeft: insets.left, paddingRight: insets.right, paddingBottom: insets.bottom }}>
        <View style={{ flex: 1, flexDirection: landscape ? 'row' : 'column', minHeight: 0 }}>
          <View {...swipe.panHandlers} style={{ flex: 1, minWidth: 0, overflow: 'hidden' }} onLayout={event => setStage(event.nativeEvent.layout)}>
            {size > 0 ? <>
              <Animated.View style={{ position: 'absolute', left, top, width: groupWidth, height: groupHeight, shadowColor: '#000', shadowOpacity: .36, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 7, transform: [{ translateX: translate }] }}>
                <View style={{ position: 'absolute', left: size * .035, top: size * .045, transform: [{ rotate: '-10deg' }], padding: 3, backgroundColor: light ? '#f5f3f0' : '#323036', borderRadius: 3, elevation: 3 }}>
                  <Artwork square uri={shown?.artwork} size={sleeve} background={tint} foreground={foreground} />
                </View>
                <View style={{ position: 'absolute', left: size * .21, top: size * .21 }}>
                  <Vinyl key={recordVersion} size={size} track={shown} active={active && Boolean(track?.playing)} motion={motion} tint={tint} light={light} />
                </View>
              </Animated.View>
              <Tonearm size={size} arm={arm} top={Math.max(6, top + size * .045)} right={Math.max(12, stage.width - left - groupWidth + size * .035)} track={track} control={control} busy={busy} light={light} dragging={dragging} />
            </> : null}
          </View>
          <View style={{ flexShrink: 0, width: landscape ? '42%' : '100%', justifyContent: landscape ? 'flex-end' : 'center', paddingHorizontal: landscape ? 22 : 28, paddingBottom: landscape ? 22 : 24, paddingTop: landscape ? 4 : 12, gap: landscape ? 5 : 12 }}>
            <View style={{ gap: 2 }}>
              <Text numberOfLines={2} style={{ fontSize: landscape ? 32 : 38, lineHeight: landscape ? 34 : 40, fontFamily: 'BebasNeue-Regular', fontWeight: 'normal', color: foreground }}>{shown?.title ?? 'Nothing playing'}</Text>
              <Text numberOfLines={1} style={{ fontSize: 15, fontFamily: 'Figtree-400', fontWeight: 'normal', color: secondary }}>{shown?.artist ?? 'Start music in a compatible player'}</Text>
            </View>
            {feedback}
            <Progress {...shared} />
            <Transport {...shared} />
          </View>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  circular: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
