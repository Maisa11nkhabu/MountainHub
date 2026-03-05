import React, { useEffect, useState } from "react";
import { View, FlatList, Text, Image, TextInput, ActivityIndicator, TouchableOpacity } from "react-native";
import { fetchProducts } from "../api/product";

export default function ProductsScreen() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchProducts(search, minPrice, maxPrice);
      setProducts(data);
    } catch (err) {
      setError("Failed to load products");
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSearch = () => {
    loadProducts();
  };

  return (
    <View style={{ flex: 1, padding: 10 }}>
      {/* Search Bar */}
      <TextInput
        placeholder="Search products..."
        value={search}
        onChangeText={setSearch}
        onSubmitEditing={handleSearch}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          padding: 10,
          marginBottom: 10,
          borderRadius: 8,
        }}
      />

      {/* Price Filter Inputs */}
      <View style={{ flexDirection: "row", marginBottom: 10 }}>
        <TextInput
          placeholder="Min Price"
          value={minPrice}
          onChangeText={setMinPrice}
          keyboardType="numeric"
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: "#ccc",
            padding: 10,
            marginRight: 5,
            borderRadius: 8,
          }}
        />
        <TextInput
          placeholder="Max Price"
          value={maxPrice}
          onChangeText={setMaxPrice}
          keyboardType="numeric"
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: "#ccc",
            padding: 10,
            marginLeft: 5,
            borderRadius: 8,
          }}
        />
      </View>

      {/* Search Button */}
      <TouchableOpacity
        onPress={handleSearch}
        style={{
          backgroundColor: "#007AFF",
          padding: 12,
          borderRadius: 8,
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold" }}>Search</Text>
      </TouchableOpacity>

      {/* Loading Indicator */}
      {loading && (
        <ActivityIndicator size="large" color="#007AFF" style={{ marginVertical: 20 }} />
      )}

      {/* Error Message */}
      {error ? (
        <Text style={{ color: "red", textAlign: "center", marginBottom: 10 }}>
          {error}
        </Text>
      ) : null}

      {/* Products List */}
      <FlatList
        data={products}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={{ marginBottom: 10, padding: 10, borderWidth: 1, borderRadius: 8 }}>
            {item.image && <Image source={{ uri: item.image }} style={{ width: "100%", height: 150, borderRadius: 8 }} />}
            <Text style={{ fontSize: 18, fontWeight: "bold", marginTop: 8 }}>{item.name}</Text>
            <Text style={{ fontSize: 16, color: "#007AFF", marginTop: 4 }}>${item.price}</Text>
            <Text style={{ fontSize: 14, color: "#666", marginTop: 4 }}>Seller: {item.seller?.name}</Text>
          </View>
        )}
        ListEmptyComponent={
          !loading && !error ? (
            <Text style={{ textAlign: "center", marginTop: 20, color: "#666" }}>
              No products found
            </Text>
          ) : null
        }
      />
    </View>
  );
}

