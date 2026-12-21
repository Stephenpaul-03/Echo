import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";

const TRUE_BLACK_STORAGE_KEY = "appThemeTrueBlack";
const AppThemeContext = React.createContext<{ isHydrated: boolean; trueBlack: boolean; setTrueBlack: (enabled: boolean) => void } | null>(null);

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [trueBlack, setTrueBlackState] = React.useState(false);
  const [isHydrated, setIsHydrated] = React.useState(false);
  React.useEffect(() => {
    let active = true;
    AsyncStorage.getItem(TRUE_BLACK_STORAGE_KEY).then(value => {
      if (active) setTrueBlackState(value === "true");
    }).catch(() => {}).finally(() => { if (active) setIsHydrated(true); });
    void AsyncStorage.removeItem("appThemeId").catch(() => {});
    return () => { active = false; };
  }, []);
  const setTrueBlack = React.useCallback((enabled: boolean) => {
    setTrueBlackState(enabled);
    void AsyncStorage.setItem(TRUE_BLACK_STORAGE_KEY, String(enabled)).catch(() => {});
  }, []);
  return <AppThemeContext.Provider value={{ trueBlack, setTrueBlack, isHydrated }}>{children}</AppThemeContext.Provider>;
}

export function useAppTheme() {
  const context = React.useContext(AppThemeContext);
  if (!context) throw new Error("useAppTheme must be used within AppThemeProvider");
  return context;
}
