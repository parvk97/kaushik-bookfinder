import { Pressable, StyleSheet, Text, View } from "react-native";
import { signInWithGoogle } from "../lib/auth";

export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>📚 Kaushik BookFinder</Text>
      <Text style={styles.subtitle}>
        Sign in to access your family library
      </Text>

      <Pressable style={styles.button} onPress={signInWithGoogle}>
        <Text style={styles.buttonText}>Continue with Google</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3EEE8",
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    color: "#555",
    marginBottom: 24,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#8C3A2B",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 20,
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 16,
  },
});
