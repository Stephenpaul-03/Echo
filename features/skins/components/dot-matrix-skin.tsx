import React, { memo, useState } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/hooks/use-app-theme';
import type { TrackSnapshot } from '@/features/now-playing/types';
import { BAND_COUNT, useAudioSpectrum } from '../use-audio-spectrum';
import { useArtworkColors } from '../use-artwork-colors';
import { useMatrixLevels } from '../use-matrix-levels';
import { matrixColors } from '../skin-model';
import { Artwork } from './artwork';
import { type Control, Transport } from './skin-controls';

const Column = memo(function Column({ rows, level, pitch, rowPitch, dot, foreground, faint }: {
  rows: number; level: number; pitch: number; rowPitch: number; dot: number; foreground: string; faint: string;
}) {
  return <View style={{ width: pitch, justifyContent: 'flex-end' }}>
    {Array.from({ length: rows }, (_, i) => <View key={i} style={{ height: rowPitch, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ height: dot, width: dot, borderRadius: dot / 2, backgroundColor: i >= rows - level ? foreground : faint }} />
    </View>)}
  </View>;
});

function DotGrid({ bands, foreground, faint, track, active, motion }: { bands: number[]; foreground: string; faint: string; track: TrackSnapshot | null; active: boolean; motion: boolean }) {
  const [layout, setLayout] = useState({ width: 0, height: 0 });
  const pitch = layout.width / BAND_COUNT;
  const rows = pitch > 0 && layout.height > 0 ? Math.max(1, Math.min(70, Math.ceil(layout.height / Math.min(21, pitch)))) : 0;
  const levels = useMatrixLevels(bands, track, rows, active, motion);
  const rowPitch = rows ? layout.height / rows : 0;
  const dot = Math.min(pitch, rowPitch) * .46;
  return <View accessibilityRole="image" accessibilityLabel="Audio frequency spectrum" style={{ flex: 1, minHeight: 0, justifyContent: 'flex-end', alignItems: 'center' }} onLayout={event => setLayout(event.nativeEvent.layout)}>
    {rows > 0 ? <View pointerEvents="none" style={{ flexDirection: 'row' }}>
      {Array.from({ length: BAND_COUNT }, (_, i) => <Column key={i} rows={rows} level={Math.min(rows, levels[i] ?? 0)} pitch={pitch} rowPitch={rowPitch} dot={dot} foreground={foreground} faint={faint} />)}
    </View> : null}
  </View>;
}

export function DotMatrixSkin({ track, control, active, motion, feedback }: { track: TrackSnapshot | null; control: Control; active: boolean; motion: boolean; feedback?: React.ReactNode }) {
  const theme = useTheme();
  const { trueBlack } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const { bands, status, request, retry } = useAudioSpectrum(active, Boolean(track?.playing));
  const extracted = useArtworkColors(track?.artwork, Boolean(track?.artworkPending));
  const { background, foreground, muted, faint, button, buttonText } = matrixColors(extracted, theme.dark, trueBlack);
  const usableWidth = width - insets.left - insets.right - 36;
  const bodyHeight = height - insets.top - insets.bottom - 24;
  const art = Math.max(58, Math.min(landscape ? Math.min(bodyHeight * .44, usableWidth * .23) : usableWidth * .44, 200));
  return <View style={{ flex: 1, backgroundColor: background }}>
    <View style={{ flex: 1, paddingTop: Math.max(insets.top, 12), paddingLeft: insets.left, paddingRight: insets.right, paddingBottom: insets.bottom }}>
      <View style={[styles.body, { flexDirection: landscape ? 'row' : 'column', gap: landscape ? 22 : 14 }]}>
        <View style={{ flex: 1, minWidth: 0, minHeight: 0, gap: 3 }}>
          <View>
            <Text numberOfLines={2} style={{ color: foreground, fontSize: landscape ? 29 : 32, lineHeight: 38, fontFamily: 'EchoMatrix-Regular', fontWeight: 'normal', letterSpacing: 0 }}>{track?.title ?? 'Nothing playing'}</Text>
            <Text numberOfLines={1} style={{ color: muted, fontSize: 17, lineHeight: 23, fontFamily: 'EchoMatrix-Regular', fontWeight: 'normal' }}>{track?.artist ?? 'Start a music player'}</Text>
          </View>
          <DotGrid bands={bands} track={track} active={active} motion={motion} foreground={foreground} faint={faint} />
          {feedback}
          {status === 'permission' ? <Button compact textColor={foreground} onPress={() => void request()}>Enable audio visualizer</Button> :
            status === 'unavailable' ? <View style={{ alignItems: 'center' }}><Text style={{ color: muted, fontSize: 12 }}>Audio spectrum unavailable on this device</Text><Button compact textColor={foreground} onPress={retry}>Retry</Button></View> : null}
        </View>
        <View style={{ flexDirection: landscape ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', width: landscape ? '28%' : '100%', gap: landscape ? 8 : 12 }}>
          <View style={{ padding: 6, borderRadius: art, borderColor: faint, borderWidth: 1, backgroundColor: background }}>
            <Artwork uri={track?.artwork} size={art} background={faint} foreground={muted} />
          </View>
          <View style={{ flex: landscape ? 0 : 1, width: landscape ? '100%' : undefined, minWidth: 0, justifyContent: 'center' }}>
            <Transport matrix matrixHeight={landscape ? Math.max(78, Math.min(108, bodyHeight - art - 34)) : art} track={track} control={control} active={active} foreground={buttonText} muted={muted} button={button} />
          </View>
        </View>
      </View>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: 18, paddingTop: 4, paddingBottom: 18, minHeight: 0 },
});
