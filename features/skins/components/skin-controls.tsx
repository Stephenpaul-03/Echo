import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import type { TrackSnapshot, TransportAction } from '@/features/now-playing/types';
import { formatTime, positionAt } from '@/features/now-playing/progress';

export type Control = (action: TransportAction, positionMs?: number) => Promise<void>;
export interface SkinControlsProps {
  track: TrackSnapshot | null;
  control: Control;
  foreground: string;
  button: string;
  muted: string;
  active: boolean;
}
type ButtonProps = SkinControlsProps & { action: TransportAction; label: string; icon: string; color?: string; wide?: boolean; height?: number };

export function PlaybackButton({ track, control, foreground, button, muted, action, label, icon, color, wide, height = 56 }: ButtonProps) {
  const enabled = Boolean(track?.actions.includes(action));
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !enabled }}
      android_ripple={{ color: foreground + "22", borderless: false }} disabled={!enabled} onPress={() => void control(action)}
      style={({ pressed }) => [styles.button, { height, width: wide ? '100%' : height, backgroundColor: button, opacity: enabled ? pressed ? .68 : 1 : .42, transform: [{ scale: pressed && enabled ? .92 : 1 }] }]}
    >
      <Icon source={icon} size={wide ? 30 : 25} color={enabled ? color ?? foreground : muted} />
    </Pressable>
  );
}

export function Transport({ matrix = false, matrixHeight = 112, ...props }: SkinControlsProps & { matrix?: boolean; matrixHeight?: number }) {
  const play = props.track?.playing ? 'pause' : 'play';
  const previous = <PlaybackButton {...props} action="skipPrevious" label="Previous track" icon="skip-previous" height={matrix ? 48 : 54} />;
  const next = <PlaybackButton {...props} action="skipNext" label="Next track" icon="skip-next" height={matrix ? 48 : 54} />;
  const rowHeight = Math.max(35, (matrixHeight - 8) / 2);
  return matrix ? (
    <View style={{ minWidth: 0, gap: 8 }}>
      <PlaybackButton {...props} wide action={play} label={play === 'play' ? 'Play' : 'Pause'} icon={play} height={rowHeight} />
      <View style={[styles.row, { gap: 8 }]}>
        <View style={{ flex: 1 }}><PlaybackButton {...props} wide action="skipPrevious" label="Previous track" icon="skip-previous" height={rowHeight} /></View>
        <View style={{ flex: 1 }}><PlaybackButton {...props} wide action="skipNext" label="Next track" icon="skip-next" height={rowHeight} /></View>
      </View>
    </View>
  ) : (
    <View style={styles.row}>
      <PlaybackButton {...props} action={play} label={play === 'play' ? 'Play' : 'Pause'} icon={play} height={66} />
      <View style={{ flex: 1 }} />
      {previous}{next}
    </View>
  );
}

export function Progress({ track, control, foreground, muted, active }: SkinControlsProps) {
  const [now, setNow] = useState(performance.now());
  const [width, setWidth] = useState(0);
  useEffect(() => {
    setNow(performance.now());
    if (!track?.playing || !active) return;
    const interval = setInterval(() => setNow(performance.now()), 250);
    return () => clearInterval(interval);
  }, [track, active]);
  const duration = track?.durationMs ?? 0;
  const position = track ? positionAt(track, now) : 0;
  const seekable = Boolean(duration > 0 && track?.actions.includes('seekTo'));
  const fraction = duration > 0 ? Math.min(1, position / duration) : 0;
  return (
    <View style={{ gap: 3 }}>
      <Pressable disabled={!seekable}
        accessibilityRole="adjustable" accessibilityLabel="Playback position"
        accessibilityState={{ disabled: !seekable }} accessibilityValue={{ min: 0, max: Math.floor(duration / 1000), now: Math.floor(position / 1000), text: formatTime(position) }}
        accessibilityActions={seekable ? [{ name: 'increment' }, { name: 'decrement' }] : []}
        onAccessibilityAction={event => {
          const delta = event.nativeEvent.actionName === 'increment' ? 10000 : -10000;
          if (seekable) void control('seekTo', Math.max(0, Math.min(duration, position + delta)));
        }}
        onLayout={event => setWidth(event.nativeEvent.layout.width)}
        onPress={event => { if (width > 0) void control('seekTo', Math.min(duration, Math.max(0, event.nativeEvent.locationX / width * duration))); }}
        style={{ height: 26, justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ height: 4, backgroundColor: muted, opacity: .36, borderRadius: 2 }} />
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, height: 4, top: 11, width: `${fraction * 100}%`, backgroundColor: foreground, borderRadius: 2 }} />
      </Pressable>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <Text style={[styles.time, { color: muted }]}>{formatTime(position)}</Text>
        <Text style={[styles.time, { color: muted }]}>{duration ? formatTime(duration) : '—'}</Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', borderRadius: 24, overflow: "hidden" },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  time: { fontVariant: ['tabular-nums'], fontSize: 12 },
});
