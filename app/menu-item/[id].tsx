import React from "react";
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
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/lib/store";
import { MENU_ITEMS, formatPrice } from "@/lib/data";
import { getMenuImage } from "@/lib/images";

const { width } = Dimensions.get("window");

export default function MenuItemDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { addToCart, cart } = useApp();
  const item = MENU_ITEMS.find((i) => i.id === id);
  const inCart = cart.find((c) => c.menuItem.id === id);

  if (!item) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.errorText}>Item not found</Text>
      </View>
    );
  }

  const handleAdd = () => {
    addToCart(item);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const isRamadan = item.category === "ramadan";

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.imageContainer}>
          <Image source={getMenuImage(item.id)} style={styles.image} contentFit="cover" />
          <LinearGradient
            colors={["rgba(0,0,0,0.4)", "transparent", "transparent", "rgba(0,0,0,0.6)"]}
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            style={[styles.backBtn, { top: (insets.top || (Platform.OS === "web" ? 67 : 0)) + 8 }]}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={24} color={Colors.white} />
          </Pressable>

          {item.isSpecial && (
            <View style={styles.specialTag}>
              <Ionicons name="star" size={14} color={Colors.accent} />
              <Text style={styles.specialTagText}>{isRamadan ? "Ramadan Special" : "Daily Special"}</Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>{formatPrice(item.price)}</Text>
          </View>

          <View style={styles.badges}>
            <View style={styles.badge}>
              <Ionicons name="star" size={14} color={Colors.star} />
              <Text style={styles.badgeText}>{item.rating}</Text>
            </View>
            {item.isVegetarian && (
              <View style={[styles.badge, { backgroundColor: "#E6F4EA" }]}>
                <Ionicons name="leaf" size={14} color="#2ECC71" />
                <Text style={[styles.badgeText, { color: "#2ECC71" }]}>Vegetarian</Text>
              </View>
            )}
            {isRamadan && (
              <View style={[styles.badge, { backgroundColor: "#E8F5E9" }]}>
                <Ionicons name="moon" size={14} color="#1B4332" />
                <Text style={[styles.badgeText, { color: "#1B4332" }]}>Ramadan</Text>
              </View>
            )}
            {item.spiceLevel > 0 && (
              <View style={[styles.badge, { backgroundColor: "#FFF0E6" }]}>
                {Array.from({ length: item.spiceLevel }).map((_, i) => (
                  <Ionicons key={i} name="flame" size={12} color={Colors.primary} />
                ))}
                <Text style={[styles.badgeText, { color: Colors.primary }]}>
                  {item.spiceLevel === 1 ? "Mild" : item.spiceLevel === 2 ? "Medium" : "Hot"}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.description}>{item.description}</Text>

          <View style={styles.categoryInfo}>
            <Ionicons name="restaurant-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.categoryText}>
              {item.category === "ramadan" ? "Ramadan Special" : item.category.charAt(0).toUpperCase() + item.category.slice(1)}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: (insets.bottom || (Platform.OS === "web" ? 34 : 0)) + 16 }]}>
        {inCart && (
          <View style={styles.cartIndicator}>
            <Text style={styles.cartIndicatorText}>{inCart.quantity} in cart</Text>
          </View>
        )}
        <Pressable style={styles.addBtn} onPress={handleAdd}>
          <Ionicons name="add-circle-outline" size={22} color={Colors.white} />
          <Text style={styles.addBtnText}>
            {inCart ? "Add Another" : "Add to Cart"} - {formatPrice(item.price)}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  errorText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  imageContainer: {
    width: width,
    height: width * 0.75,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  backBtn: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  specialTag: {
    position: "absolute",
    top: 16,
    right: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  specialTagText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.accentLight,
  },
  content: {
    padding: 20,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  name: {
    fontSize: 26,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text,
    flex: 1,
  },
  price: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.primary,
    marginLeft: 12,
  },
  badges: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
    flexWrap: "wrap",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  description: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 24,
    marginTop: 18,
  },
  categoryInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  categoryText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cartIndicator: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cartIndicatorText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.primary,
  },
  addBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  addBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
});
