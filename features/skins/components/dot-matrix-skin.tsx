import React, { memo, useState } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import type { TrackSnapshot } from '@/features/now-playing/types';
import { BAND_COUNT, useAudioSpectrum } from '../use-audio-spectrum';
import { Artwork } from './artwork';
import { type Control, Transport } from './skin-controls';

const Column = memo(function Column({ rows, level, pitch, dot, foreground, faint }: {
  rows: number; level: number; pitch: number; dot: number; foreground: string; faint: string;
}) {
  return (
    <View style={{ width: pitch, justifyContent: 'flex-end' }}>
      {Array.from({ length: rows }, (_, i) => {
        const lit = i >= rows - level;
        return <View key={i} style={{ height: pitch, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ height: dot, width: dot, borderRadius: dot / 2, backgroundColor: lit ? foreground : faint }} />
        </View>;
      })}
    </View>
  );
});

function DotGrid({ bands, foreground, faint }: { bands: number[]; foreground: string; faint: string }) {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const pitch = Math.min(21, layout.width / BAND_COUNT);
  const rows = pitch > 0 ? Math.max(0, Math.min(26, Math.floor(layout.height / pitch))) : 0;
  const dot = Math.max(2, pitch * .47);
  return (
    <View accessibilityRole="image" accessibilityLabel="Audio frequency spectrum" style={{ flex: 1, minHeight: 0, justifyContent: 'flex-end', alignItems: 'center' }} onLayout={event => setLayout(event.nativeEvent.layout)}>
      {rows > 0 ? <View pointerEvents="none" style={{ flexDirection: 'row' }}>
        {Array.from({ length: BAND_COUNT }, (_, i) => <Column key={i} rows={rows} level={Math.round((bands[i] ?? 0) * rows)} pitch={pitch} dot={dot} foreground={foreground} faint={faint} />)}
      </View> : null}
    </View>
  );
}

export function DotMatrixSkin({ track, control, active, header, feedback }: { track: TrackSnapshot | null; control: Control; active: boolean; header: React.ReactNode; feedback?: React.ReactNode }) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const { bands, status, request, retry } = useAudioSpectrum(active, Boolean(track?.playing));
  const background = theme.dark ? '#191a1c' : '#f1f0ec';
  const foreground = theme.dark ? '#f2f1ec' : '#24262a';
  const muted = theme.dark ? '#a3a5a7' : '#686b6e';
  const faint = theme.dark ? '#393b3f' : '#d4d2cf';
  const controlColor = theme.dark ? '#a9b8a6' : '#d1dccb';
  const art = Math.min(landscape ? height * .31 : width * .38, 180);
  return (
    <View style={{ flex: 1, backgroundColor: background }}>
      {header}
      <View style={[styles.body, { flexDirection: landscape ? 'row' : 'column', gap: landscape ? 24 : 16 }]}>
        <View style={{ flex: 1, minWidth: 0, minHeight: 0, gap: 8 }}>
          <View>
            <Text numberOfLines={2} style={{ color: foreground, fontSize: landscape ? 28 : 32, lineHeight: 35, fontWeight: '900', letterSpacing: -1 }}>{track?.title ?? 'Nothing playing'}</Text>
            <Text numberOfLines={1} style={{ color: muted, fontSize: 20, lineHeight: 25, fontWeight: '600' }}>{track?.artist ?? 'Start a music player'}</Text>
          </View>
          {feedback}
          <DotGrid bands={bands} foreground={foreground} faint={faint} />
          {status === 'permission' ? <Button compact textColor={foreground} onPress={() => void request()}>Enable audio visualizer</Button> :
            status === 'unavailable' ? <View style={{ alignItems: 'center' }}><Text style={{ color: muted, fontSize: 12 }}>Audio spectrum unavailable on this device</Text><Button compact textColor={foreground} onPress={retry}>Retry</Button></View> : null}
        </View>
        <View style={{ flexDirection: landscape ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', width: landscape ? '36%' : '100%', gap: 16 }}>
          <View style={{ padding: 6, borderRadius: art, borderColor: faint, borderWidth: 1, backgroundColor: theme.dark ? '#242629' : '#faf9f6' }}>
            <Artwork uri={track?.artwork} size={art} background={faint} foreground={muted} />
          </View>
          <View style={{ flex: landscape ? 0 : 1, width: landscape ? '100%' : undefined }}>
            <Transport matrix track={track} control={control} active={active} foreground="#242a25" muted="#586258" button={controlColor} />
          </View>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 18, minHeight: 0 },
});
