import { Pressable, StyleSheet, Text, View } from "react-native";
import { useEffect, useState } from "react";
import { colors } from "../../theme";
import { DEFAULT, loadPrefs, PRESETS, savePrefs } from "../../settings";
import type { Prefs, Severity } from "../../settings";

const SEVERITY: { key: Severity; label: string; note: string }[] = [
  { key: "severe", label: "Severe", note: `I react to the first traces. Alerts from ${PRESETS.severe} grains/m³` },
  { key: "moderate", label: "Moderate", note: `Alerts from ${PRESETS.moderate} grains/m³` },
  { key: "mild", label: "Mild", note: `Only on heavy days. Alerts from ${PRESETS.mild} grains/m³` },
];
const EVERY = [1, 2, 3] as const;

export default function Settings() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT);
  useEffect(() => { loadPrefs().then(setPrefs); }, []);
  const update = (p: Prefs) => { setPrefs(p); savePrefs(p); };

  return (
    <View style={styles.screen}>
      <Text style={styles.section}>How allergic are you?</Text>
      {SEVERITY.map((s) => (
        <Pressable key={s.key} onPress={() => update({ ...prefs, severity: s.key })}
          style={[styles.option, prefs.severity === s.key && styles.selected]}>
          <Text style={styles.label}>{s.label}</Text>
          <Text style={styles.note}>{s.note}</Text>
        </Pressable>
      ))}
      <Text style={styles.section}>Notify me at most every</Text>
      <View style={styles.row}>
        {EVERY.map((n) => (
          <Pressable key={n} onPress={() => update({ ...prefs, everyDays: n })}
            style={[styles.chip, prefs.everyDays === n && styles.selected]}>
            <Text style={styles.label}>{n} {n === 1 ? "day" : "days"}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  section: { color: colors.muted, fontSize: 12, marginTop: 16, marginBottom: 8 },
  option: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 8, minHeight: 56 },
  selected: { borderColor: colors.accent },
  label: { color: colors.text, fontSize: 16, fontWeight: "600" },
  note: { color: colors.muted, fontSize: 12, marginTop: 2 },
  row: { flexDirection: "row", gap: 8 },
  chip: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, minHeight: 44 },
});