import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Icon } from 'react-native-paper';

export function Artwork({ uri, size, background, foreground, border = 0, square = false }: { uri?: string | null; size: number; background: string; foreground: string; border?: number; square?: boolean }) {
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => { setFailed(null); }, [uri]);
  return (
    <View style={{ width: size, height: size, borderRadius: square ? 3 : size / 2, borderColor: foreground, borderWidth: border, overflow: 'hidden', backgroundColor: background, alignItems: 'center', justifyContent: 'center' }}>
      {uri && failed !== uri ? (
        <Image source={{ uri }} recyclingKey={uri} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk"
          transition={100} onError={() => setFailed(uri)} accessibilityLabel="Album artwork" />
      ) : <Icon source="music-note" size={Math.max(22, size * .24)} color={foreground} />}
    </View>
  );
}
