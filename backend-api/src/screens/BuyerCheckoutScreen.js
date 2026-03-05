import React, { useState } from "react";
import { View, Button, Alert } from "react-native";
import { createOrder } from "../api/orders";

export default function BuyerCheckoutScreen({ cart }) {
  const handleCheckout = async () => {
    try {
      const order = await createOrder(cart); // cart = [{ product: id, quantity: 2 }, ...]
      Alert.alert("Order Placed", `Total: $${order.totalPrice}`);
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || err.message);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Button title="Place Order" onPress={handleCheckout} />
    </View>
  );
}