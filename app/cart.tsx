import React from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/lib/store";
import { CartItem } from "@/lib/data";

function CartItemRow({ item }: { item: CartItem }) {
  const { updateCartQuantity, removeFromCart } = useApp();

  return (
    <View style={styles.cartItem}>
      <Image source={{ uri: item.menuItem.image }} style={styles.itemImage} contentFit="cover" />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.menuItem.name}</Text>
        <Text style={styles.itemPrice}>${(item.menuItem.price * item.quantity).toFixed(2)}</Text>
      </View>
      <View style={styles.quantityControls}>
        <Pressable
          style={styles.qtyBtn}
          onPress={() => {
            if (item.quantity === 1) {
              removeFromCart(item.menuItem.id);
            } else {
              updateCartQuantity(item.menuItem.id, item.quantity - 1);
            }
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
        >
          <Ionicons name={item.quantity === 1 ? "trash-outline" : "remove"} size={16} color={item.quantity === 1 ? Colors.error : Colors.text} />
        </Pressable>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <Pressable
          style={styles.qtyBtn}
          onPress={() => {
            updateCartQuantity(item.menuItem.id, item.quantity + 1);
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
        >
          <Ionicons name="add" size={16} color={Colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { cart, getCartTotal, clearCart, placeOrder, isLoggedIn } = useApp();
  const total = getCartTotal();
  const tax = total * 0.13;
  const grandTotal = total + tax;

  const handleOrder = async () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    if (cart.length === 0) return;

    const order = await placeOrder();
    if (order) {
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Order Placed",
        `Your order #${order.id.slice(0, 8).toUpperCase()} has been placed successfully!`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    }
  };

  const renderItem = ({ item }: { item: CartItem }) => <CartItemRow item={item} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={cart}
        keyExtractor={(item) => item.menuItem.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!cart.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="bag-outline" size={56} color={Colors.textLight} />
            <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
            <Text style={styles.emptyText}>Add some delicious items from our menu</Text>
            <Pressable style={styles.emptyBtn} onPress={() => router.back()}>
              <Text style={styles.emptyBtnText}>Browse Menu</Text>
            </Pressable>
          </View>
        }
        ListHeaderComponent={
          cart.length > 0 ? (
            <Pressable style={styles.clearBtn} onPress={() => {
              Alert.alert("Clear Cart", "Remove all items from your cart?", [
                { text: "Cancel", style: "cancel" },
                { text: "Clear", style: "destructive", onPress: clearCart },
              ]);
            }}>
              <Ionicons name="trash-outline" size={16} color={Colors.error} />
              <Text style={styles.clearBtnText}>Clear Cart</Text>
            </Pressable>
          ) : null
        }
      />

      {cart.length > 0 && (
        <View style={[styles.footer, { paddingBottom: (insets.bottom || (Platform.OS === "web" ? 34 : 0)) + 16 }]}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tax (13%)</Text>
            <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${grandTotal.toFixed(2)}</Text>
          </View>
          <Pressable style={styles.orderBtn} onPress={handleOrder}>
            <Text style={styles.orderBtnText}>Place Order</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 4,
    paddingVertical: 8,
    marginBottom: 8,
  },
  clearBtnText: {
    fontSize: 13,
    color: Colors.error,
    fontWeight: "600",
  },
  cartItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
    marginTop: 4,
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 10,
    padding: 4,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  qtyText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
    minWidth: 20,
    textAlign: "center",
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  totalRow: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.text,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.primary,
  },
  orderBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: "center",
  },
  orderBtnText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.white,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emptyBtn: {
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  emptyBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.white,
  },
});
