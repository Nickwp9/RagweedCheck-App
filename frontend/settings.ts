import AsyncStorage from "@react-native-async-storage/async-storage";

export const PRESETS = { severe: 10, moderate: 50, mild: 200 } as const;
export type Severity = keyof typeof PRESETS;
export type Prefs = { severity: Severity; everyDays: 1 | 2 | 3 };

export const DEFAULT: Prefs = { severity: "moderate", everyDays: 1 };
const KEY = "prefs";

export async function loadPrefs(): Promise<Prefs> {
  const s = await AsyncStorage.getItem(KEY);
  return s ? { ...DEFAULT, ...JSON.parse(s) } : DEFAULT;
}

export const savePrefs = (p: Prefs) => AsyncStorage.setItem(KEY, JSON.stringify(p));