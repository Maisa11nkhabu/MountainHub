import React, { useEffect, useState } from "react";
import { View, FlatList, Text, TouchableOpacity, StyleSheet, RefreshControl } from "react-native";
import axios from "axios";

export default function NotificationScreen({ token }) {
  const [notifications, setNotifications] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(data);
    } catch (err) {
      console.error(err.message);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchNotifications();
    } catch (err) {
      console.error(err.message);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <FlatList
      data={notifications}
      keyExtractor={(item) => item._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchNotifications} />}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={[styles.notification, item.read ? styles.read : styles.unread]}
          onPress={() => markAsRead(item._id)}
        >
          <Text style={styles.title}>{item.title}</Text>
          <Text>{item.body}</Text>
          <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  notification: {
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
  unread: { backgroundColor: "#eef" },
  read: { backgroundColor: "#fff" },
  title: { fontWeight: "bold" },
  date: { fontSize: 10, color: "#666" },
});