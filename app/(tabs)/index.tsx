import { CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useState } from "react";
import {
    Alert,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "../../lib/supabase";

const LOCATIONS = ["Delhi", "Gurgaon", "Dehradun"];

export default function IndexScreen() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [location, setLocation] = useState("Delhi");
  const [saving, setSaving] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  /* ───────── Auth ───────── */
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });
  }, []);

  /* ───────── ISBN Lookup ───────── */
  async function fetchBookByISBN(code: string) {
    try {
      const res = await fetch(
        `https://openlibrary.org/isbn/${code}.json`
      );
      if (!res.ok) throw new Error();
      const data = await res.json();

      setTitle(data.title ?? "");
      if (data.authors?.[0]?.key) {
        const a = await fetch(
          `https://openlibrary.org${data.authors[0].key}.json`
        ).then((r) => r.json());
        setAuthor(a.name ?? "");
      }
    } catch {
      Alert.alert("Not found", "Could not fetch book details.");
    }
  }

  /* ───────── Save ───────── */
  async function saveBook() {
    if (!title.trim() || !userId) return;

    setSaving(true);

    const { error } = await supabase.from("books").insert({
      title: title.trim(),
      author: author.trim(),
      isbn: isbn.trim() || null,
      location,
      status: "Available",
      created_by: userId,
      created_at: new Date().toISOString(),
    });

    setSaving(false);

    if (error) {
      Alert.alert("Error", "Could not save book.");
      return;
    }

    setTitle("");
    setAuthor("");
    setIsbn("");
    setLocation("Delhi");

    Alert.alert("Saved", "Book added to library.");
  }

  /* ───────── Scan Handler ───────── */
  async function startScan() {
    if (Platform.OS === "web") {
      Alert.alert("Unavailable", "ISBN scanning is not available on web.");
      return;
    }

    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) return;
    }

    setCameraOpen(true);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.card}>
        <Text style={styles.title}>📚 Kaushik BookFinder</Text>

        <Text style={styles.label}>Book name</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Author</Text>
        <TextInput
          style={styles.input}
          value={author}
          onChangeText={setAuthor}
        />

        <Text style={styles.label}>ISBN</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={isbn}
            onChangeText={setIsbn}
          />
          <Pressable style={styles.scan} onPress={startScan}>
            <Text style={{ color: "#FFF" }}>Scan</Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Location</Text>
        <View style={styles.row}>
          {LOCATIONS.map((l) => (
            <Pressable
              key={l}
              style={[
                styles.location,
                location === l && styles.active,
              ]}
              onPress={() => setLocation(l)}
            >
              <Text>{l}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={[styles.save, saving && { opacity: 0.6 }]}
          onPress={saveBook}
        >
          <Text style={styles.saveText}>
            {saving ? "Saving…" : "Add Book"}
          </Text>
        </Pressable>
      </View>

      {/* ───────── Camera Modal ───────── */}
      <Modal visible={cameraOpen}>
        <CameraView
          style={{ flex: 1 }}
          barcodeScannerSettings={{ barcodeTypes: ["ean13"] }}
          onBarcodeScanned={({ data }) => {
            setCameraOpen(false);
            setIsbn(data);
            fetchBookByISBN(data);
          }}
        />
        <Pressable
          style={styles.close}
          onPress={() => setCameraOpen(false)}
        >
          <Text style={{ color: "#FFF" }}>Close</Text>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

/* ───────── Styles ───────── */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F3EEE8", padding: 20 },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 22,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
  },
  label: { fontWeight: "600", marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#E0D6CC",
    borderRadius: 14,
    padding: 12,
  },
  scan: {
    backgroundColor: "#8C3A2B",
    paddingHorizontal: 14,
    borderRadius: 14,
    justifyContent: "center",
  },
  row: { flexDirection: "row", gap: 10, marginTop: 6 },
  location: {
    padding: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E0D6CC",
  },
  active: {
    backgroundColor: "rgba(140,58,43,0.15)",
  },
  save: {
    backgroundColor: "#8C3A2B",
    borderRadius: 20,
    paddingVertical: 14,
    marginTop: 24,
  },
  saveText: {
    color: "#FFF",
    textAlign: "center",
    fontWeight: "600",
  },
  close: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    backgroundColor: "#000",
    padding: 12,
    borderRadius: 12,
  },
});
