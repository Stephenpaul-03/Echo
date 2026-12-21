import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isSkinId, type SkinId } from './skin-model';

const key = 'echo:skin';
export function useSkinPreference() {
  const [skin, setSkin] = useState<SkinId>('vinyl');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key).then(value => {
      if (active && isSkinId(value)) setSkin(value);
    }).catch(() => {}).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  const selectSkin = useCallback((value: SkinId) => {
    setSkin(value);
    void AsyncStorage.setItem(key, value).catch(() => {});
  }, []);
  return { skin, selectSkin, ready };
}
