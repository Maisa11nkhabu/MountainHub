import React, { useState } from "react";
import { View, TextInput, Button, Alert } from "react-native";
import axios from "axios";
import { registerForPushNotificationsAsync } from "../../App"; // relative path to App.js

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const { data } = await axios.post("http://localhost:5000/api/users/login", {
        email,
        password,
      });

      const token = data.token;
      const userId = data._id;

      const expoPushToken = await registerForPushNotificationsAsync();

      if (expoPushToken) {
        await axios.put(
          `http://localhost:5000/api/users/me/push-token`,
          { pushToken: expoPushToken },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      Alert.alert("Login Success");
      navigation.navigate("Home");
    } catch (err) {
      Alert.alert("Login Failed", err.response?.data?.message || err.message);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}