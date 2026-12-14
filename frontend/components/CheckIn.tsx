import { Pressable, StyleSheet, Text, View } from "react-native";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colors } from "../theme";

const KEY = "checkins";
const pad = (n: number) => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

export function CheckIn() {
  const [log, setLog] = useState<Record<string, number>>({});

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((s) => { if (s) setLog(JSON.parse(s)); });
  }, []);

  const pick = (n: number) => {
    const next = { ...log, [today()]: n };
    setLog(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next));
  };

  const chosen = log[today()];
  return (
    <View style={styles.card}>
      <Text style={styles.title}>How do you feel today?</Text>
      <Text style={styles.note}>1 = fine, 5 = rough</Text>
      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => pick(n)} style={[styles.btn, chosen === n && styles.on]}>
            <Text style={styles.num}>{n}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 12, width: "100%" },
  title: { color: colors.text, fontSize: 14, fontWeight: "600" },
  note: { color: colors.muted, fontSize: 12, marginTop: 2, marginBottom: 10 },
  row: { flexDirection: "row", gap: 12 },
  btn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" },
  on: { borderColor: colors.accent, backgroundColor: "#1f2a3a" },
  num: { color: colors.text, fontSize: 15, fontWeight: "600" },
});