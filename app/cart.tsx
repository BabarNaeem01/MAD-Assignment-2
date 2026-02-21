import React, { useState } from "react";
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
import { CartItem, formatPrice } from "@/lib/data";
import { getMenuImage } from "@/lib/images";

const PAYMENT_METHODS = [
  { key: "jazzcash" as const, label: "JazzCash", icon: "phone-portrait-outline", color: "#E2001A" },
  { key: "easypaisa" as const, label: "Easypaisa", icon: "wallet-outline", color: "#00A651" },
  { key: "cod" as const, label: "Cash on Delivery", icon: "cash-outline", color: "#F39C12" },
];

function CartItemRow({ item }: { item: CartItem }) {
  const { updateCartQuantity, removeFromCart } = useApp();

  return (
    <View style={styles.cartItem}>
      <Image source={getMenuImage(item.menuItem.id)} style={styles.itemImage} contentFit="cover" />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.menuItem.name}</Text>
        <Text style={styles.itemPrice}>{formatPrice(item.menuItem.price * item.quantity)}</Text>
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
  const [selectedPayment, setSelectedPayment] = useState<"jazzcash" | "easypaisa" | "cod">("cod");
  const [loading, setLoading] = useState(false);
  const total = getCartTotal();
  const tax = Math.round(total * 0.16);
  const grandTotal = total + tax;

  const handleOrder = async () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    if (cart.length === 0) return;

    setLoading(true);
    const order = await placeOrder(selectedPayment);
    setLoading(false);
    if (order) {
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const methodLabel = PAYMENT_METHODS.find((m) => m.key === selectedPayment)?.label || selectedPayment;
      Alert.alert(
        "Order Placed",
        `Your order #${order.id.slice(0, 8).toUpperCase()} has been placed successfully!\n\nPayment: ${methodLabel}\nTotal: ${formatPrice(order.total + Math.round(order.total * 0.16))}`,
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
        ListFooterComponent={
          cart.length > 0 ? (
            <View style={styles.paymentSection}>
              <Text style={styles.paymentTitle}>Payment Method</Text>
              {PAYMENT_METHODS.map((method) => (
                <Pressable
                  key={method.key}
                  style={[
                    styles.paymentOption,
                    selectedPayment === method.key && styles.paymentOptionActive,
                    selectedPayment === method.key && { borderColor: method.color },
                  ]}
                  onPress={() => {
                    setSelectedPayment(method.key);
                    if (Platform.OS !== "web") Haptics.selectionAsync();
                  }}
                >
                  <View style={[styles.paymentIcon, { backgroundColor: method.color + "15" }]}>
                    <Ionicons name={method.icon as any} size={20} color={method.color} />
                  </View>
                  <Text style={styles.paymentLabel}>{method.label}</Text>
                  <View style={[
                    styles.radio,
                    selectedPayment === method.key && styles.radioActive,
                    selectedPayment === method.key && { borderColor: method.color },
                  ]}>
                    {selectedPayment === method.key && (
                      <View style={[styles.radioDot, { backgroundColor: method.color }]} />
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null
        }
      />

      {cart.length > 0 && (
        <View style={[styles.footer, { paddingBottom: (insets.bottom || (Platform.OS === "web" ? 34 : 0)) + 16 }]}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatPrice(total)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>GST (16%)</Text>
            <Text style={styles.summaryValue}>{formatPrice(tax)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatPrice(grandTotal)}</Text>
          </View>
          <Pressable
            style={[styles.orderBtn, loading && { opacity: 0.6 }]}
            onPress={handleOrder}
            disabled={loading}
          >
            <Text style={styles.orderBtnText}>{loading ? "Placing Order..." : "Place Order"}</Text>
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
  paymentSection: {
    marginTop: 20,
    marginBottom: 10,
  },
  paymentTitle: {
    fontSize: 17,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
    marginBottom: 12,
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    marginBottom: 10,
  },
  paymentOptionActive: {
    backgroundColor: Colors.surface,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  paymentLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.textLight,
    justifyContent: "center",
    alignItems: "center",
  },
  radioActive: {
    borderWidth: 2,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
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
