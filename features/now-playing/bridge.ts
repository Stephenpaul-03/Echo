import { NativeModule, requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import type { SessionHealth, TrackSnapshot, TransportAction, VolumeState } from './types';

type NativeTrack = Omit<TrackSnapshot, 'receivedAt'>;
type Events = {
  onTrackUpdate: (track: NativeTrack) => void;
  onNoSession: () => void;
  onDisconnected: () => void;
  onVolumeChanged: (volume: VolumeState) => void;
  onSpectrum: (event: { bands: number[] }) => void;
};

declare class NowPlayingModule extends NativeModule<Events> {
  setImmersiveMode?(enabled: boolean, darkIcons: boolean): Promise<boolean>;
  refreshSessions(): Promise<SessionHealth>;
  artworkColors(uri: string): Promise<string[]>;
  startSpectrum(): Promise<boolean>;
  stopSpectrum(): Promise<void>;
  getVolume(sessionId: string | null): Promise<VolumeState>;
  changeVolume(sessionId: string | null, level: number | null, direction: number): Promise<VolumeState>;
  getPermissionStatus(): Promise<boolean>;
  requestPermission(): Promise<void>;
  control(action: TransportAction, sessionId: string, positionMs: number): Promise<boolean>;
}

export const nowPlaying = Platform.OS === 'android'
  ? requireOptionalNativeModule<NowPlayingModule>('NowPlaying')
  : null;

export function stampTrack(track: NativeTrack): TrackSnapshot {
  return { ...track, receivedAt: performance.now() };
}
