import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/lib/store";
import { formatPrice, MENU_ITEMS } from "@/lib/data";

const STATUS_CONFIG: Record<string, { color: string; icon: string; label: string }> = {
  preparing: { color: "#F39C12", icon: "time-outline", label: "Preparing" },
  ready: { color: "#2ECC71", icon: "checkmark-circle-outline", label: "Ready" },
  delivered: { color: "#5C6BC0", icon: "checkmark-done-outline", label: "Delivered" },
  cancelled: { color: Colors.error, icon: "close-circle-outline", label: "Cancelled" },
};

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { user, orders, reservations, updateOrderStatus } = useApp();
  const webTopInset = Platform.OS === "web" ? 0 : 0;

  const isAdmin = user?.role === "admin";
  const totalRevenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const activeOrders = orders.filter((o) => o.status === "preparing" || o.status === "ready");
  const confirmedReservations = reservations.filter((r) => r.status === "confirmed");

  const handleStatusChange = (orderId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "preparing" ? "ready" : currentStatus === "ready" ? "delivered" : null;
    if (!nextStatus) return;
    Alert.alert(
      "Update Status",
      `Mark this order as "${nextStatus}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => updateOrderStatus(orderId, nextStatus as any),
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={styles.welcomeBanner}>
        <Ionicons name="shield-checkmark" size={20} color="#1B4332" />
        <Text style={styles.welcomeText}>
          {isAdmin ? "Admin Dashboard" : "Manager Dashboard"}
        </Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: "#FFF0E6" }]}>
          <Ionicons name="bag-handle" size={24} color={Colors.primary} />
          <Text style={styles.statNum}>{orders.length}</Text>
          <Text style={styles.statLabel}>Total Orders</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#E6F4EA" }]}>
          <Ionicons name="cash" size={24} color="#2ECC71" />
          <Text style={styles.statNum}>{formatPrice(totalRevenue)}</Text>
          <Text style={styles.statLabel}>Revenue</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#E8EAF6" }]}>
          <Ionicons name="time" size={24} color="#5C6BC0" />
          <Text style={styles.statNum}>{activeOrders.length}</Text>
          <Text style={styles.statLabel}>Active Orders</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#FDE8E8" }]}>
          <Ionicons name="calendar" size={24} color={Colors.error} />
          <Text style={styles.statNum}>{confirmedReservations.length}</Text>
          <Text style={styles.statLabel}>Reservations</Text>
        </View>
      </View>

      {isAdmin && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menu Overview</Text>
          <View style={styles.menuOverview}>
            <View style={styles.menuOverviewRow}>
              <Text style={styles.menuOverviewLabel}>Total Items</Text>
              <Text style={styles.menuOverviewValue}>{MENU_ITEMS.length}</Text>
            </View>
            <View style={styles.menuOverviewRow}>
              <Text style={styles.menuOverviewLabel}>Ramadan Specials</Text>
              <Text style={styles.menuOverviewValue}>{MENU_ITEMS.filter((i) => i.category === "ramadan").length}</Text>
            </View>
            <View style={styles.menuOverviewRow}>
              <Text style={styles.menuOverviewLabel}>Vegetarian Items</Text>
              <Text style={styles.menuOverviewValue}>{MENU_ITEMS.filter((i) => i.isVegetarian).length}</Text>
            </View>
            <View style={styles.menuOverviewRow}>
              <Text style={styles.menuOverviewLabel}>Daily Specials</Text>
              <Text style={styles.menuOverviewValue}>{MENU_ITEMS.filter((i) => i.isSpecial).length}</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Orders ({activeOrders.length})</Text>
        {activeOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-circle-outline" size={32} color={Colors.textLight} />
            <Text style={styles.emptyStateText}>No active orders at the moment</Text>
          </View>
        ) : (
          activeOrders.map((order) => {
            const status = STATUS_CONFIG[order.status];
            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <View>
                    <Text style={styles.orderId}>#{order.id.slice(0, 8).toUpperCase()}</Text>
                    <Text style={styles.orderTime}>
                      {new Date(order.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: status.color + "20" }]}>
                    <Ionicons name={status.icon as any} size={14} color={status.color} />
                    <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>
                <View style={styles.orderItems}>
                  {order.items.map((item) => (
                    <Text key={item.menuItem.id} style={styles.orderItemText}>
                      {item.quantity}x {item.menuItem.name}
                    </Text>
                  ))}
                </View>
                <View style={styles.orderFooter}>
                  <Text style={styles.orderTotal}>{formatPrice(order.total)}</Text>
                  {(order.status === "preparing" || order.status === "ready") && (
                    <Pressable
                      style={[styles.actionBtn, { backgroundColor: order.status === "preparing" ? "#2ECC71" : "#5C6BC0" }]}
                      onPress={() => handleStatusChange(order.id, order.status)}
                    >
                      <Text style={styles.actionBtnText}>
                        {order.status === "preparing" ? "Mark Ready" : "Mark Delivered"}
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Upcoming Reservations ({confirmedReservations.length})</Text>
        {confirmedReservations.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={32} color={Colors.textLight} />
            <Text style={styles.emptyStateText}>No upcoming reservations</Text>
          </View>
        ) : (
          confirmedReservations.map((res) => (
            <View key={res.id} style={styles.reservationRow}>
              <View style={styles.reservationIcon}>
                <Ionicons name="calendar" size={18} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.reservationTitle}>Table for {res.partySize}</Text>
                <Text style={styles.reservationDetail}>
                  {new Date(res.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })} at {res.time} - {res.seating}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  welcomeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 16,
    padding: 14,
    backgroundColor: "#E8F5E9",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#C8E6C9",
  },
  welcomeText: {
    fontSize: 16,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: "#1B4332",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: "47%",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    gap: 6,
  },
  statNum: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
    marginBottom: 12,
  },
  menuOverview: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 4,
  },
  menuOverviewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuOverviewLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  menuOverviewValue: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
    backgroundColor: Colors.surface,
    borderRadius: 14,
  },
  emptyStateText: {
    fontSize: 14,
    color: Colors.textLight,
  },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  orderId: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  orderTime: {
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
    gap: 4,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  orderItemText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
  },
  actionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.white,
  },
  reservationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
  },
  reservationIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: "center",
    alignItems: "center",
  },
  reservationTitle: {
    fontSize: 14,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
  },
  reservationDetail: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
