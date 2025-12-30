import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../lib/supabase";

type Book = {
  id: string;
  title: string;
  author: string;
  isbn?: string | null;
  location: string;
  status: "Available" | "CheckedOut" | "Lent";
  created_by: string;
  created_at: string;

  checked_out_by?: string;
  checked_out_from?: string;
  checked_out_to?: string;
  checked_out_at?: string;

  lent_by?: string;
  lent_to?: string;
  lent_location?: string;
  lent_at?: string;
};

type Metadata = {
  cover?: string;
  summary?: string;
};

export default function ExploreScreen() {
  const [books, setBooks] = useState<Book[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<Record<string, Metadata>>({});

  /* ───────── Fetch books ───────── */
  async function fetchBooks() {
    const { data } = await supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setBooks(data as Book[]);
  }

  useFocusEffect(useCallback(fetchBooks, []));

  /* ───────── Fetch metadata ───────── */
  async function fetchMetadata(book: Book) {
    if (!book.isbn || metadata[book.id]) return;

    try {
      const json = await fetch(
        `https://openlibrary.org/isbn/${book.isbn}.json`
      ).then((r) => r.json());

      setMetadata((m) => ({
        ...m,
        [book.id]: {
          cover: `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`,
          summary:
            typeof json.description === "string"
              ? json.description
              : json.description?.value,
        },
      }));
    } catch {}
  }

  /* ───────── Family insights ───────── */
  const insights = useMemo(() => {
    const lentCounts: Record<string, number> = {};
    const holderCounts: Record<string, number> = {};
    let awayCount = 0;

    books.forEach((b) => {
      if (b.lent_at) {
        lentCounts[b.title] = (lentCounts[b.title] || 0) + 1;
      }

      if (b.checked_out_by) {
        holderCounts[b.checked_out_by] =
          (holderCounts[b.checked_out_by] || 0) + 1;
      }

      if (b.status !== "Available") awayCount++;
    });

    const mostLent = Object.entries(lentCounts).sort((a, b) => b[1] - a[1])[0];
    const topHolder = Object.entries(holderCounts).sort((a, b) => b[1] - a[1])[0];

    return {
      mostLent,
      topHolder,
      awayCount,
    };
  }, [books]);

  /* ───────── Render ───────── */
  return (
    <SafeAreaView style={styles.safe}>
      {/* ───── Family Intelligence Header ───── */}
      <View style={styles.insights}>
        {insights.mostLent && (
          <Text style={styles.insight}>
            📖 Most lent: <Text style={styles.bold}>{insights.mostLent[0]}</Text>
          </Text>
        )}
        {insights.topHolder && (
          <Text style={styles.insight}>
            🙋 Holding most books:{" "}
            <Text style={styles.bold}>{insights.topHolder[0]}</Text>
          </Text>
        )}
        <Text style={styles.insight}>
          🚪 Books currently away:{" "}
          <Text style={styles.bold}>{insights.awayCount}</Text>
        </Text>
      </View>

      {/* ───── Book List ───── */}
      <FlatList
        data={books}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => {
          const expanded = expandedId === item.id;
          const meta = metadata[item.id];

          if (expanded) fetchMetadata(item);

          return (
            <Pressable
              style={styles.card}
              onPress={() =>
                setExpandedId(expanded ? null : item.id)
              }
            >
              <View style={{ flexDirection: "row", gap: 12 }}>
                {meta?.cover && (
                  <Image
                    source={{ uri: meta.cover }}
                    style={styles.cover}
                  />
                )}

                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.author}>{item.author}</Text>

                  <View style={styles.pills}>
                    <View style={styles.pill}>
                      <Text>{item.location}</Text>
                    </View>
                    <View style={styles.pill}>
                      <Text>{item.status}</Text>
                    </View>
                  </View>
                </View>
              </View>

              {expanded && meta?.summary && (
                <Text style={styles.summary}>
                  {meta.summary.length > 420
                    ? meta.summary.slice(0, 420) + "…"
                    : meta.summary}
                </Text>
              )}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

/* ───────── Styles ───────── */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F3EEE8" },

  insights: {
    backgroundColor: "#FFF",
    padding: 14,
    margin: 16,
    borderRadius: 18,
  },
  insight: {
    fontSize: 14,
    marginBottom: 4,
  },
  bold: { fontWeight: "600" },

  card: {
    backgroundColor: "#FFF",
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },
  title: { fontSize: 16, fontWeight: "600" },
  author: { color: "#666", marginBottom: 4 },

  pills: { flexDirection: "row", gap: 6 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.08)",
  },

  cover: {
    width: 70,
    height: 100,
    borderRadius: 8,
    backgroundColor: "#EEE",
  },

  summary: {
    marginTop: 12,
    fontStyle: "italic",
    color: "#444",
    lineHeight: 20,
  },
});
