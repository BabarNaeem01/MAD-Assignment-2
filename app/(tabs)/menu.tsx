import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/lib/store";
import { MENU_ITEMS, CATEGORIES, MenuItem, formatPrice } from "@/lib/data";
import { getMenuImage } from "@/lib/images";

function MenuItemCard({ item }: { item: MenuItem }) {
  const { addToCart, cart } = useApp();
  const inCart = cart.find((c) => c.menuItem.id === item.id);

  const handleAdd = () => {
    addToCart(item);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const isRamadan = item.category === "ramadan";

  return (
    <Pressable
      style={[styles.menuCard, isRamadan && styles.menuCardRamadan]}
      onPress={() => router.push(`/menu-item/${item.id}`)}
    >
      <Image source={getMenuImage(item.id)} style={styles.menuImage} contentFit="cover" />
      <View style={styles.menuInfo}>
        <View style={styles.menuHeader}>
          <Text style={styles.menuName} numberOfLines={1}>{item.name}</Text>
          {item.isVegetarian && (
            <View style={styles.vegBadge}>
              <Ionicons name="leaf" size={10} color="#2ECC71" />
            </View>
          )}
          {isRamadan && (
            <View style={styles.ramadanBadge}>
              <Ionicons name="moon" size={10} color="#1B4332" />
            </View>
          )}
        </View>
        <Text style={styles.menuDesc} numberOfLines={2}>{item.description}</Text>
        <View style={styles.menuFooter}>
          <Text style={styles.menuPrice}>{formatPrice(item.price)}</Text>
          <View style={styles.menuMeta}>
            <Ionicons name="star" size={12} color={Colors.star} />
            <Text style={styles.menuRating}>{item.rating}</Text>
            {item.spiceLevel > 0 && (
              <View style={styles.spiceRow}>
                {Array.from({ length: item.spiceLevel }).map((_, i) => (
                  <Ionicons key={i} name="flame" size={11} color={Colors.primary} />
                ))}
              </View>
            )}
          </View>
        </View>
      </View>
      <Pressable
        style={[styles.addBtn, !!inCart && styles.addBtnActive]}
        onPress={(e) => {
          e.stopPropagation();
          handleAdd();
        }}
      >
        {inCart ? (
          <Text style={styles.addBtnCount}>{inCart.quantity}</Text>
        ) : (
          <Ionicons name="add" size={20} color={Colors.white} />
        )}
      </Pressable>
    </Pressable>
  );
}

export default function MenuScreen() {
  const insets = useSafeAreaInsets();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const { getCartCount } = useApp();
  const cartCount = getCartCount();

  const filteredItems = activeCategory === "all"
    ? MENU_ITEMS
    : MENU_ITEMS.filter((item) => item.category === activeCategory);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const renderItem = useCallback(({ item }: { item: MenuItem }) => (
    <MenuItemCard item={item} />
  ), []);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: (insets.top || webTopInset) + 12 }]}>
        <Text style={styles.title}>Menu</Text>
        <Pressable style={styles.cartBtn} onPress={() => router.push("/cart")}>
          <Ionicons name="bag-handle-outline" size={22} color={Colors.text} />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <View style={styles.categoryRow}>
        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <Pressable
              style={[
                styles.categoryChip,
                activeCategory === item.key && styles.categoryChipActive,
                item.key === "ramadan" && activeCategory !== item.key && styles.categoryChipRamadan,
                item.key === "ramadan" && activeCategory === item.key && styles.categoryChipRamadanActive,
              ]}
              onPress={() => {
                setActiveCategory(item.key);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
            >
              {item.key === "ramadan" && (
                <Ionicons
                  name="moon"
                  size={13}
                  color={activeCategory === item.key ? Colors.white : "#1B4332"}
                  style={{ marginRight: 4 }}
                />
              )}
              <Text
                style={[
                  styles.categoryText,
                  activeCategory === item.key && styles.categoryTextActive,
                  item.key === "ramadan" && activeCategory !== item.key && styles.categoryTextRamadan,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          )}
        />
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filteredItems.length}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="restaurant-outline" size={48} color={Colors.textLight} />
            <Text style={styles.emptyText}>No items in this category</Text>
          </View>
        }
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
    fontSize: 28,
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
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
  categoryRow: {
    marginBottom: 8,
  },
  categoryList: {
    paddingHorizontal: 20,
    gap: 8,
    paddingVertical: 8,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipRamadan: {
    backgroundColor: "#E8F5E9",
    borderColor: "#C8E6C9",
  },
  categoryChipRamadanActive: {
    backgroundColor: "#1B4332",
    borderColor: "#1B4332",
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  categoryTextActive: {
    color: Colors.white,
  },
  categoryTextRamadan: {
    color: "#1B4332",
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  menuCard: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  menuCardRamadan: {
    borderWidth: 1,
    borderColor: "#C8E6C9",
  },
  menuImage: {
    width: 100,
    height: 100,
  },
  menuInfo: {
    flex: 1,
    padding: 12,
    justifyContent: "space-between",
  },
  menuHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  menuName: {
    fontSize: 15,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
    flex: 1,
  },
  vegBadge: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#2ECC71",
    justifyContent: "center",
    alignItems: "center",
  },
  ramadanBadge: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#1B4332",
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
  },
  menuDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginTop: 4,
  },
  menuFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  menuPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
  },
  menuMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  menuRating: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  spiceRow: {
    flexDirection: "row",
    marginLeft: 4,
  },
  addBtn: {
    position: "absolute",
    right: 10,
    bottom: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnActive: {
    backgroundColor: Colors.accent,
  },
  addBtnCount: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.white,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textLight,
  },
});
