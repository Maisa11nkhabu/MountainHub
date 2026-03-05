import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigationContainer } from "@react-navigation/native";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ProductsScreen from "../screens/ProductsScreen";
import SellerDashboard from "../screens/SellerDashboard";
import BuyerDashboard from "../screens/BuyerDashboard";
import AdminDashboard from "../screens/AdminDashboard";
import NotificationScreen from "../screens/NotificationScreen";
import OrderHistoryScreen from "../screens/OrderHistoryScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator({ userToken }) {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Products" component={ProductsScreen} />
        <Stack.Screen name="SellerDashboard" component={SellerDashboard} />
        <Stack.Screen name="BuyerDashboard" component={BuyerDashboard} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
        <Stack.Screen name="Notifications">
          {props => <NotificationScreen {...props} token={userToken} />}
        </Stack.Screen>
        <Stack.Screen name="OrderHistory">
          {props => <OrderHistoryScreen {...props} token={userToken} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

