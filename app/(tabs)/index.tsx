import React, { useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
  Dimensions,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/lib/store";
import { MENU_ITEMS } from "@/lib/data";

const { width } = Dimensions.get("window");

function SpecialCard({ item, index }: { item: typeof MENU_ITEMS[0]; index: number }) {
  const { addToCart } = useApp();

  return (
    <Animated.View entering={Platform.OS !== "web" ? FadeInDown.delay(index * 100).springify() : undefined}>
      <Pressable
        style={styles.specialCard}
        onPress={() => router.push(`/menu-item/${item.id}`)}
      >
        <Image source={{ uri: item.image }} style={styles.specialImage} contentFit="cover" />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.8)"]}
          style={styles.specialGradient}
        />
        <View style={styles.specialBadge}>
          <Ionicons name="star" size={12} color={Colors.accent} />
          <Text style={styles.specialBadgeText}>Daily Special</Text>
        </View>
        <View style={styles.specialInfo}>
          <Text style={styles.specialName}>{item.name}</Text>
          <Text style={styles.specialPrice}>${item.price.toFixed(2)}</Text>
        </View>
        <Pressable
          style={styles.specialAddBtn}
          onPress={(e) => {
            e.stopPropagation();
            addToCart(item);
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
        >
          <Ionicons name="add" size={20} color={Colors.white} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { isLoggedIn, user, loadStoredData, getCartCount } = useApp();
  const specials = MENU_ITEMS.filter((item) => item.isSpecial);
  const cartCount = getCartCount();

  useEffect(() => {
    loadStoredData();
  }, [loadStoredData]);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View style={[styles.header, { paddingTop: (insets.top || webTopInset) + 12 }]}>
        <View>
          <Text style={styles.greeting}>
            {isLoggedIn ? `Welcome, ${user?.name}` : "Welcome"}
          </Text>
          <Text style={styles.restaurantName}>Taj Mahal</Text>
        </View>
        <Pressable style={styles.cartBtn} onPress={() => router.push("/cart")}>
          <Ionicons name="bag-handle-outline" size={24} color={Colors.text} />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <Pressable style={styles.heroBanner} onPress={() => router.push("/(tabs)/menu")}>
        <Image
          source={{ uri: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800" }}
          style={styles.heroImage}
          contentFit="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.7)"]}
          style={styles.heroGradient}
        />
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Authentic Indian Cuisine</Text>
          <Text style={styles.heroSubtitle}>Experience the flavors of India</Text>
          <View style={styles.heroBtn}>
            <Text style={styles.heroBtnText}>Explore Menu</Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.white} />
          </View>
        </View>
      </Pressable>

      <View style={styles.quickActions}>
        <Pressable
          style={styles.quickAction}
          onPress={() => router.push("/(tabs)/reserve")}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: "#FFF0E6" }]}>
            <Ionicons name="calendar-outline" size={22} color={Colors.primary} />
          </View>
          <Text style={styles.quickActionLabel}>Reserve</Text>
        </Pressable>
        <Pressable
          style={styles.quickAction}
          onPress={() => router.push("/(tabs)/menu")}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: "#E6F4EA" }]}>
            <Ionicons name="restaurant-outline" size={22} color="#2ECC71" />
          </View>
          <Text style={styles.quickActionLabel}>Order</Text>
        </Pressable>
        <Pressable
          style={styles.quickAction}
          onPress={() => router.push("/(tabs)/orders")}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: "#E8EAF6" }]}>
            <Ionicons name="receipt-outline" size={22} color="#5C6BC0" />
          </View>
          <Text style={styles.quickActionLabel}>History</Text>
        </Pressable>
        <Pressable
          style={styles.quickAction}
          onPress={() => {
            if (!isLoggedIn) router.push("/login");
            else router.push("/(tabs)/profile");
          }}
        >
          <View style={[styles.quickActionIcon, { backgroundColor: "#FDE8E8" }]}>
            <Ionicons name="person-outline" size={22} color={Colors.error} />
          </View>
          <Text style={styles.quickActionLabel}>Account</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Specials</Text>
          <Pressable onPress={() => router.push("/(tabs)/menu")}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.specialsList}
        >
          {specials.map((item, index) => (
            <SpecialCard key={item.id} item={item} index={index} />
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Popular Dishes</Text>
        <View style={styles.popularGrid}>
          {MENU_ITEMS.filter((i) => i.rating >= 4.7).slice(0, 4).map((item) => (
            <Pressable
              key={item.id}
              style={styles.popularCard}
              onPress={() => router.push(`/menu-item/${item.id}`)}
            >
              <Image source={{ uri: item.image }} style={styles.popularImage} contentFit="cover" />
              <View style={styles.popularInfo}>
                <Text style={styles.popularName} numberOfLines={1}>{item.name}</Text>
                <View style={styles.popularMeta}>
                  <Ionicons name="star" size={12} color={Colors.star} />
                  <Text style={styles.popularRating}>{item.rating}</Text>
                  <Text style={styles.popularPrice}>${item.price.toFixed(2)}</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.infoCard}>
        <Ionicons name="time-outline" size={20} color={Colors.primary} />
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Opening Hours</Text>
          <Text style={styles.infoText}>Mon-Fri: 11:00 AM - 10:00 PM</Text>
          <Text style={styles.infoText}>Sat-Sun: 10:00 AM - 11:00 PM</Text>
        </View>
      </View>
    </ScrollView>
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
    paddingBottom: 12,
  },
  greeting: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  restaurantName: {
    fontSize: 28,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text,
    marginTop: 2,
  },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cartBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  cartBadgeText: {
    fontSize: 10,
    color: Colors.white,
    fontWeight: "700",
  },
  heroBanner: {
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: "hidden",
    height: 200,
    marginBottom: 20,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  heroContent: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },
  heroTitle: {
    fontSize: 22,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.white,
  },
  heroSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
  heroBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    backgroundColor: Colors.primary,
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  heroBtnText: {
    color: Colors.white,
    fontWeight: "600",
    fontSize: 13,
  },
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  quickAction: {
    alignItems: "center",
    gap: 8,
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text,
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  seeAll: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
  },
  specialsList: {
    paddingHorizontal: 20,
    gap: 14,
  },
  specialCard: {
    width: width * 0.6,
    height: 200,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.surface,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  specialImage: {
    width: "100%",
    height: "100%",
  },
  specialGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  specialBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  specialBadgeText: {
    fontSize: 11,
    color: Colors.accentLight,
    fontWeight: "600",
  },
  specialInfo: {
    position: "absolute",
    bottom: 14,
    left: 14,
  },
  specialName: {
    fontSize: 18,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.white,
  },
  specialPrice: {
    fontSize: 15,
    color: Colors.accentLight,
    fontWeight: "700",
    marginTop: 2,
  },
  specialAddBtn: {
    position: "absolute",
    bottom: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  popularGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 12,
  },
  popularCard: {
    width: (width - 52) / 2,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: Colors.surface,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  popularImage: {
    width: "100%",
    height: 110,
  },
  popularInfo: {
    padding: 10,
  },
  popularName: {
    fontSize: 14,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
  },
  popularMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  popularRating: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  popularPrice: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
    marginLeft: "auto",
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    marginHorizontal: 20,
    padding: 16,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 14,
    marginBottom: 20,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
