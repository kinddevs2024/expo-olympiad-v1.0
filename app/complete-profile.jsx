import { View, Text, StyleSheet } from "react-native";

export default function CompleteProfile() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Complete Profile</Text>
      <Text style={styles.note}>Complete profile page will be migrated here</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 20,
  },
  note: {
    fontSize: 14,
    color: "#666666",
    marginTop: 20,
    fontStyle: "italic",
  },
});

