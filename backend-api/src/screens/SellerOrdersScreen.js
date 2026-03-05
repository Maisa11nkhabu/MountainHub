import React, { useEffect, useState } from "react";
import { View, FlatList, Text } from "react-native";
import { getSellerOrders } from "../api/orders";

export default function SellerOrdersScreen() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const load = async () => {
      const data = await getSellerOrders();
      setOrders(data);
    };
    load();
  }, []);

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={{ marginBottom: 10, padding: 10, borderWidth: 1 }}>
            <Text>Buyer: {item.buyer.name}</Text>
            <Text>Total: ${item.totalPrice}</Text>
            <Text>Status: {item.status}</Text>
          </View>
        )}
      />
    </View>
  );
}