import React from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { useApp } from "@/lib/store";
import { Order, formatPrice } from "@/lib/data";

const STATUS_CONFIG: Record<string, { color: string; icon: string; label: string }> = {
  preparing: { color: "#F39C12", icon: "time-outline", label: "Preparing" },
  ready: { color: "#2ECC71", icon: "checkmark-circle-outline", label: "Ready" },
  delivered: { color: "#5C6BC0", icon: "checkmark-done-outline", label: "Delivered" },
  cancelled: { color: Colors.error, icon: "close-circle-outline", label: "Cancelled" },
};

const PAYMENT_LABELS: Record<string, string> = {
  jazzcash: "JazzCash",
  easypaisa: "Easypaisa",
  cod: "Cash on Delivery",
};

function OrderCard({ order }: { order: Order }) {
  const status = STATUS_CONFIG[order.status];
  const date = new Date(order.createdAt);
  const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderId}>Order #{order.id.slice(0, 8).toUpperCase()}</Text>
          <Text style={styles.orderDate}>{dateStr}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: status.color + "20" }]}>
          <Ionicons name={status.icon as any} size={14} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>
      <View style={styles.orderItems}>
        {order.items.map((item) => (
          <View key={item.menuItem.id} style={styles.orderItem}>
            <Text style={styles.orderItemQty}>{item.quantity}x</Text>
            <Text style={styles.orderItemName}>{item.menuItem.name}</Text>
            <Text style={styles.orderItemPrice}>{formatPrice(item.menuItem.price * item.quantity)}</Text>
          </View>
        ))}
      </View>
      <View style={styles.orderFooter}>
        <View style={styles.paymentMethodRow}>
          <Ionicons name="card-outline" size={14} color={Colors.textSecondary} />
          <Text style={styles.paymentMethodText}>{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</Text>
        </View>
        <View style={styles.totalCol}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>{formatPrice(order.total)}</Text>
        </View>
      </View>
    </View>
  );
}

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { orders, reservations, getCartCount } = useApp();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const cartCount = getCartCount();

  const activeReservations = reservations.filter((r) => r.status !== "cancelled");

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: (insets.top || webTopInset) + 12 }]}>
        <Text style={styles.title}>Orders & Reservations</Text>
        <Pressable style={styles.cartBtn} onPress={() => router.push("/cart")}>
          <Ionicons name="bag-handle-outline" size={22} color={Colors.text} />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <FlatList
        data={[...activeReservations.map((r) => ({ type: "reservation" as const, data: r })), ...orders.map((o) => ({ type: "order" as const, data: o }))]}
        keyExtractor={(item) => item.data.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        scrollEnabled={!!(orders.length || activeReservations.length)}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={56} color={Colors.textLight} />
            <Text style={styles.emptyTitle}>No Orders Yet</Text>
            <Text style={styles.emptyText}>Your order history and reservations will appear here</Text>
            <Pressable style={styles.emptyBtn} onPress={() => router.push("/(tabs)/menu")}>
              <Text style={styles.emptyBtnText}>Browse Menu</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          if (item.type === "reservation") {
            const r = item.data as any;
            const date = new Date(r.date);
            const dateStr = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
            return (
              <View style={styles.reservationCard}>
                <View style={styles.reservationIcon}>
                  <Ionicons name="calendar" size={22} color={Colors.primary} />
                </View>
                <View style={styles.reservationInfo}>
                  <Text style={styles.reservationTitle}>Table for {r.partySize}</Text>
                  <Text style={styles.reservationDetail}>{dateStr} at {r.time}</Text>
                  <Text style={styles.reservationSeating}>{r.seating.charAt(0).toUpperCase() + r.seating.slice(1)} seating</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: Colors.success + "20" }]}>
                  <Text style={[styles.statusText, { color: Colors.success }]}>Confirmed</Text>
                </View>
              </View>
            );
          }
          return <OrderCard order={item.data as Order} />;
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text,
  },
  cartBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: Colors.primary,
    borderRadius: 7,
    width: 14,
    height: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadgeText: {
    fontSize: 9,
    color: Colors.white,
    fontWeight: "700",
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    paddingTop: 8,
  },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  orderId: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  orderDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  orderItems: {
    gap: 6,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  orderItemQty: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.primary,
    width: 28,
  },
  orderItemName: {
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
  orderItemPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
  },
  paymentMethodRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  paymentMethodText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  totalCol: {
    alignItems: "flex-end",
  },
  totalLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.primary,
  },
  reservationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  reservationIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: "center",
    alignItems: "center",
  },
  reservationInfo: {
    flex: 1,
  },
  reservationTitle: {
    fontSize: 15,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
  },
  reservationDetail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  reservationSeating: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 2,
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
    textAlign: "center",
    paddingHorizontal: 40,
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
