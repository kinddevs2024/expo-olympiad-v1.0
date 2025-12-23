import { View, Text, StyleSheet } from "react-native";
import { useAuth } from "../../context/AuthContext";

const Profile = () => {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.text}>Email: {user?.email || "N/A"}</Text>
      <Text style={styles.text}>Name: {user?.name || "N/A"}</Text>
      <Text style={styles.text}>Role: {user?.role || "N/A"}</Text>
      <Text style={styles.note}>Profile content will be migrated here</Text>
    </View>
  );
};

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
  text: {
    fontSize: 16,
    color: "#ffffff",
    marginBottom: 10,
  },
  note: {
    fontSize: 14,
    color: "#666666",
    marginTop: 20,
    fontStyle: "italic",
  },
});

export default Profile;

