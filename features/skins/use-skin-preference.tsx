import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isSkinId, type SkinId } from './skin-model';

const key = 'echo:skin';
const Context = createContext<{ skin: SkinId; selectSkin: (value: SkinId) => void; ready: boolean } | null>(null);
export function SkinPreferenceProvider({ children }: { children: React.ReactNode }) {
  const [skin, setSkin] = useState<SkinId>('vinyl');
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key).then(value => {
      if (!active) return;
      if (isSkinId(value)) setSkin(value);
      else if (value) void AsyncStorage.setItem(key, 'vinyl').catch(() => {});
    }).catch(() => {}).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  const selectSkin = useCallback((value: SkinId) => {
    setSkin(value);
    void AsyncStorage.setItem(key, value).catch(() => {});
  }, []);
  return <Context.Provider value={{ skin, selectSkin, ready }}>{children}</Context.Provider>;
}
export function useSkinPreference() {
  const value = useContext(Context);
  if (!value) throw new Error('SkinPreferenceProvider is required');
  return value;
}
