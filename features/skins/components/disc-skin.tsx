import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from 'react-native-paper';
import type { TrackSnapshot } from '@/features/now-playing/types';
import { useArtworkColors } from '../use-artwork-colors';
import { useDiscMotion, useDiscSpin } from '../use-disc-motion';
import { discColors } from '../skin-model';
import { Artwork } from './artwork';
import { Progress, Transport, type Control } from './skin-controls';

function ColorBackdrop({ colors, motion }: { colors: [string, string, string]; motion: boolean }) {
  const last = useRef(colors);
  const [previous, setPrevious] = useState(colors);
  const opacity = useRef(new Animated.Value(1)).current;
  const key = colors.join(',');
  useEffect(() => {
    const next = key.split(',') as [string, string, string];
    setPrevious(last.current);
    last.current = next;
    opacity.setValue(motion ? 0 : 1);
    if (!motion) return;
    const animation = Animated.timing(opacity, { toValue: 1, duration: 280, useNativeDriver: true, isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [key, opacity, motion]);
  return <>
    <LinearGradient colors={previous} locations={[0, .55, 1]} style={StyleSheet.absoluteFill} />
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity }]}>
      <LinearGradient colors={colors} locations={[0, .55, 1]} style={StyleSheet.absoluteFill} />
    </Animated.View>
  </>;
}

function Vinyl({ size, track, rotation }: { size: number; track: TrackSnapshot | null; rotation: Animated.AnimatedInterpolation<string> }) {
  const grooveCount = 18;
  return (
    <Animated.View style={[styles.circular, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#121214', transform: [{ rotate: rotation }], borderWidth: 3, borderColor: '#09090b' }]}>
      <LinearGradient colors={['#222227', '#0c0c0e', '#1b1b1d', '#080809']} start={{ x: .1, y: .1 }} end={{ x: .9, y: .9 }} style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]} />
      {Array.from({ length: grooveCount }, (_, index) => {
        const diameter = size * (.55 + index * .0235);
        return <View key={index} style={{ position: 'absolute', width: diameter, height: diameter, borderRadius: diameter / 2, borderWidth: index % 4 === 0 ? 1 : .6, borderColor: index % 2 ? '#ffffff0d' : '#00000077' }} />;
      })}
      <View style={{ backgroundColor: '#09090b', padding: 5, borderRadius: size * .29 }}>
        <Artwork uri={track?.artwork} size={size * .48} background="#29292e" foreground="#e6e2df" border={1} />
      </View>
      <View style={{ position: 'absolute', height: 7, width: 7, borderRadius: 4, backgroundColor: '#d6d3ca', borderWidth: 1, borderColor: '#56565b' }} />
    </Animated.View>
  );
}

function CompactDisc({ size, track, rotation }: { size: number; track: TrackSnapshot | null; rotation: Animated.AnimatedInterpolation<string> }) {
  const hub = size * .20;
  return (
    <Animated.View style={[styles.circular, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#c4c7ca', transform: [{ rotate: rotation }], borderWidth: 2, borderColor: '#f6f7f5' }]}>
      <LinearGradient colors={['#f7f8fc', '#9ca1bb', '#f5f6f4', '#b9d5d1', '#b8adc0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]} />
      {track?.artwork ? <Artwork uri={track.artwork} size={size * .95} background="#b8bec8" foreground="#f0f2f7" /> : null}
      <LinearGradient colors={['#ffffff38', '#ffffff00', '#ffffff2a', '#ffffff00', '#ffffff38']} start={{ x: 0, y: .1 }} end={{ x: 1, y: .8 }} style={[StyleSheet.absoluteFill, { borderRadius: size / 2 }]} />
      <View style={[styles.circular, { position: 'absolute', width: hub * 1.42, height: hub * 1.42, borderRadius: hub, backgroundColor: '#eceef0a8', borderWidth: 1, borderColor: '#f5f5f6' }]}>
        <View style={[styles.circular, { width: hub, height: hub, borderRadius: hub / 2, borderWidth: 3, borderColor: '#a4a7af', backgroundColor: '#d5d8dc' }]}>
          <View style={{ width: hub * .63, height: hub * .63, borderRadius: hub, backgroundColor: '#f3f5f5', borderWidth: 1, borderColor: '#fff' }} />
        </View>
      </View>
    </Animated.View>
  );
}

function Tonearm({ size, arm, top, right }: { size: number; arm: Animated.Value; top: number; right: number }) {
  const base = Math.max(34, size * .115);
  const length = size * .78;
  const rotation = arm.interpolate({ inputRange: [0, 1], outputRange: ['28deg', '-10deg'] });
  const elevation = arm.interpolate({ inputRange: [0, 1], outputRange: [1, .92] });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top, right, width: base, height: base, alignItems: 'center', zIndex: 10, elevation: 9 }}>
      <View style={{ width: base, height: base, borderRadius: base, backgroundColor: '#26262a77', borderWidth: 1, borderColor: '#c7c0b420', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: base * .71, height: base * .71, borderRadius: base, backgroundColor: '#29292d', borderWidth: 2, borderColor: '#888484' }} />
      </View>
      <Animated.View style={{ position: 'absolute', top: base / 2 - 10, width: 24, height: length, alignItems: 'center', transformOrigin: 'center 10px', transform: [{ rotate: rotation }, { scaleY: elevation }] }}>
        <View style={{ width: 24, height: 29, backgroundColor: '#19191d', borderRadius: 6, borderWidth: 1, borderColor: '#434348' }} />
        <LinearGradient colors={['#807d7b', '#ded9d0', '#848284']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: 8, flex: 1, borderRadius: 3 }} />
        <View style={{ width: 21, height: 39, backgroundColor: '#1b1b20', borderWidth: 1, borderColor: '#45454b', borderRadius: 4, transform: [{ rotate: '12deg' }] }}>
          <View style={{ width: 10, height: 4, alignSelf: 'center', marginTop: 5, borderRadius: 2, backgroundColor: '#88868b' }} />
        </View>
      </Animated.View>
    </View>
  );
}

export function DiscSkin({ cd, track, control, active, motion, light, header, feedback }: {
  cd: boolean; track: TrackSnapshot | null; control: Control; active: boolean; motion: boolean; light: boolean; header: React.ReactNode; feedback?: React.ReactNode;
}) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const direction = cd ? 1 : -1;
  const { shown, translate, arm } = useDiscMotion(track, direction, stage.width * 1.7, motion && active, !cd);
  const rotating = Boolean(track?.playing && active);
  const rotation = useDiscSpin(rotating, motion, cd ? 3400 : 6100);
  const extracted = useArtworkColors(shown?.artwork);
  const colors = discColors(extracted, light);
  const foreground = light ? '#202128' : '#f8f6f3';
  const secondary = light ? '#505258' : '#ded9d5';
  const button = light ? '#24262b14' : '#16151bb5';
  const size = Math.min(stage.width * (landscape ? .95 : 1.12), stage.height * .96);
  const left = (stage.width - size) / 2 + (landscape ? 0 : direction * size * .12);
  const top = (stage.height - size) / 2;
  const shared = { track, control, active, foreground, muted: secondary, button };
  return (
    <View style={[styles.root, { backgroundColor: colors[2] }]}>
      <ColorBackdrop colors={colors} motion={motion && active} />
      {header}
      <View style={{ flex: 1, flexDirection: landscape ? (cd ? 'row-reverse' : 'row') : 'column', minHeight: 0 }}>
        <View style={{ flex: 1, minWidth: 0, overflow: 'hidden' }} onLayout={event => setStage(event.nativeEvent.layout)}>
          {size > 0 ? <>
            <Animated.View style={{ position: 'absolute', left, top, width: size, height: size, borderRadius: size / 2, shadowColor: '#000', shadowOpacity: .36, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 7, transform: [{ translateX: translate }] }}>
              {cd ? <CompactDisc size={size} track={shown} rotation={rotation} /> : <Vinyl size={size} track={shown} rotation={rotation} />}
            </Animated.View>
            {!cd ? <Tonearm size={size} arm={arm} top={Math.max(6, top + size * .045)} right={Math.max(12, stage.width * .05)} /> : null}
          </> : null}
        </View>
        <View style={{ flexShrink: 0, width: landscape ? '42%' : '100%', justifyContent: 'center', paddingHorizontal: landscape ? 26 : 28, paddingBottom: landscape ? 10 : 24, paddingTop: 12, gap: 12 }}>
          <View style={{ gap: 4 }}>
            <Text numberOfLines={2} style={{ fontSize: landscape ? 28 : 26, lineHeight: 32, fontWeight: '800', color: foreground }}>{shown?.title ?? 'Nothing playing'}</Text>
            <Text numberOfLines={1} style={{ fontSize: 15, color: secondary }}>{shown?.artist ?? 'Start music in a compatible player'}</Text>
          </View>
          {feedback}
          <Progress {...shared} />
          <Transport {...shared} />
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  circular: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
