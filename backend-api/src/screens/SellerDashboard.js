import React, { useState } from "react";
import { View, TextInput, Button, Image, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { createProduct } from "../api/products";

export default function SellerDashboard() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) setImage(result.assets[0]);
  };

  const handleCreate = async () => {
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);

      if (image) {
        formData.append("image", {
          uri: image.uri,
          name: "product.jpg",
          type: "image/jpeg",
        });
      }

      const product = await createProduct(formData);
      Alert.alert("Success", `Product ${product.name} created`);
      setName("");
      setPrice("");
      setImage(null);
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || err.message);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <TextInput placeholder="Product Name" value={name} onChangeText={setName} />
      <TextInput placeholder="Price" keyboardType="numeric" value={price} onChangeText={setPrice} />
      <Button title="Pick Image" onPress={pickImage} />
      {image && <Image source={{ uri: image.uri }} style={{ width: 100, height: 100, marginVertical: 10 }} />}
      <Button title="Create Product" onPress={handleCreate} />
    </View>
  );
}