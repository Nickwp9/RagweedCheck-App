import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useEffect, useState } from "react";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colors, levelColor } from "../../theme";
import { Ring } from "../../components/Ring";
import { ForecastChart } from "../../components/ForecastChart";
import { StatCard } from "../../components/StatCard";
import { CheckIn } from "../../components/CheckIn";

const LIMIT = 50;
const KEY = "forecast";

const host = Constants.expoConfig?.hostUri?.split(":")[0];
const dev = `http://${host ?? "localhost"}:8000`;
const PROD = "https://CHANGE-ME.example.com";
const API = process.env.EXPO_PUBLIC_API_URL ?? (__DEV__ ? dev : PROD);

type Day = { day: string; mean: number; level: string };
type Point = { time: string; value: number | null };
type Span = { start: string; end: string; hours: number; peak: number };

const pad = (n: number) => String(n).padStart(2, "0");
const hhmm = (iso: string) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ago = (iso: string, now: number) => {
  const min = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  if (min < 1440) return `${Math.floor(min / 60)} h ago`;
  return `${Math.floor(min / 1440)} d ago`;
};

export default function Index() {
  const { width } = useWindowDimensions();
  const [days, setDays] = useState<Day[]>([]);
  const [points, setPoints] = useState<Point[]>([]);
  const [spans, setSpans] = useState<Span[]>([]);
  const [fetchedAt, setFetchedAt] = useState("");
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState("");

  useEffect(() => {
    let fresh = false;
    const show = (data: any) => { setDays(data.days); setPoints(data.points); setSpans(data.windows); setFetchedAt(data.fetched_at); };
    AsyncStorage.getItem(KEY).then((s) => { if (s && !fresh) show(JSON.parse(s)); });
    fetch(`${API}/forecast`)
      .then((r) => r.json())
      .then((data) => { fresh = true; show(data); setError(""); AsyncStorage.setItem(KEY, JSON.stringify(data)); })
      .catch(() => setError("Can't reach the server"));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  const todayKey = points[0] ? new Date(points[0].time).toDateString() : "";
  const today = points.filter((p) => new Date(p.time).toDateString() === todayKey);
  const peak = today.reduce<Point | null>(
    (best, p) => (p.value !== null && (best === null || p.value > (best.value ?? 0)) ? p : best), null);
  const span = spans.find((s) => new Date(s.start).toDateString() === todayKey);
  const color = days[0] ? levelColor(days[0].mean, LIMIT) : colors.text;
  const quiet = points.length > 0 && points.every((p) => (p.value ?? 0) < 1);

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.screen}>
    <Text style={styles.muted}>Chișinău</Text>
      <Text style={styles.title}>Ragweed Alert</Text>
      {fetchedAt ? <Text style={styles.updated}>Updated {ago(fetchedAt, now)}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {days[0] && <Ring value={days[0].mean} limit={LIMIT} />}
      {days[0] && (
        <Text style={[styles.status, { color }]}>{quiet ? "No ragweed in the air" : `${cap(days[0].level)} day`}</Text>
      )}
      {peak && !quiet && <Text style={styles.muted}>Peak around {hhmm(peak.time)}</Text>}
      {points.length > 1 && days[0] && !quiet && (
        <View style={styles.card}>
          <Text style={styles.muted}>Next 72 hours</Text>
          <ForecastChart points={points} color={color} width={width - 58} />
        </View>
      )}
      {peak && !quiet && (
        <View style={styles.cards}>
          <StatCard label="Today's peak" value={String(Math.round(peak.value ?? 0))} sub={`at ${hhmm(peak.time)}`} />
          <StatCard label="High hours" value={span ? `${hhmm(span.start)}–${hhmm(span.end)}` : "None"} sub="today" />
        </View>
      )}
      <CheckIn />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", paddingVertical: 16 },
  title: { color: colors.text, fontSize: 28, fontWeight: "700", marginBottom: 4 },
  updated: { color: colors.muted, fontSize: 12, marginBottom: 16 },
  error: { color: colors.red, marginBottom: 12 },
  status: { fontSize: 16, fontWeight: "600", marginTop: 12 },
  muted: { color: colors.muted, fontSize: 12, marginBottom: 4 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 16 },
  cards: { flexDirection: "row", gap: 12, width: "100%", paddingHorizontal: 16, marginTop: 12 },
});