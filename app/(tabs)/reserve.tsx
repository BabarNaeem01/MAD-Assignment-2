import React, { useState } from "react";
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
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useApp } from "@/lib/store";
import { TIME_SLOTS, PARTY_SIZES } from "@/lib/data";

export default function ReserveScreen() {
  const insets = useSafeAreaInsets();
  const { isLoggedIn, makeReservation } = useApp();

  const today = new Date();
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    return d;
  });

  const [selectedDate, setSelectedDate] = useState(0);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState(2);
  const [selectedSeating, setSelectedSeating] = useState<"indoor" | "outdoor" | "private">("indoor");
  const [isBooking, setIsBooking] = useState(false);

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const handleBook = async () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    if (!selectedTime) {
      Alert.alert("Select Time", "Please select a time slot for your reservation.");
      return;
    }
    setIsBooking(true);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const dateStr = dates[selectedDate].toISOString().split("T")[0];
    await makeReservation(dateStr, selectedTime, selectedSize, selectedSeating);
    setIsBooking(false);
    Alert.alert(
      "Reservation Confirmed",
      `Table for ${selectedSize} on ${monthNames[dates[selectedDate].getMonth()]} ${dates[selectedDate].getDate()} at ${selectedTime}.`,
      [{ text: "OK" }]
    );
  };

  const seatings: { key: "indoor" | "outdoor" | "private"; icon: string; label: string }[] = [
    { key: "indoor", icon: "home-outline", label: "Indoor" },
    { key: "outdoor", icon: "sunny-outline", label: "Outdoor" },
    { key: "private", icon: "wine-outline", label: "Private" },
  ];

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      <View style={[styles.header, { paddingTop: (insets.top || webTopInset) + 12 }]}>
        <Text style={styles.title}>Reserve a Table</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Date</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateRow}>
          {dates.map((date, index) => (
            <Pressable
              key={index}
              style={[styles.dateCard, selectedDate === index && styles.dateCardActive]}
              onPress={() => {
                setSelectedDate(index);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
            >
              <Text style={[styles.dayName, selectedDate === index && styles.dateTextActive]}>
                {dayNames[date.getDay()]}
              </Text>
              <Text style={[styles.dayNum, selectedDate === index && styles.dateTextActive]}>
                {date.getDate()}
              </Text>
              <Text style={[styles.monthName, selectedDate === index && styles.dateTextActive]}>
                {monthNames[date.getMonth()]}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Time</Text>
        <View style={styles.timeGrid}>
          {TIME_SLOTS.map((time) => (
            <Pressable
              key={time}
              style={[styles.timeChip, selectedTime === time && styles.timeChipActive]}
              onPress={() => {
                setSelectedTime(time);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
            >
              <Text style={[styles.timeText, selectedTime === time && styles.timeTextActive]}>
                {time}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Party Size</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sizeRow}>
          {PARTY_SIZES.map((size) => (
            <Pressable
              key={size}
              style={[styles.sizeChip, selectedSize === size && styles.sizeChipActive]}
              onPress={() => {
                setSelectedSize(size);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
            >
              <Ionicons
                name="people"
                size={16}
                color={selectedSize === size ? Colors.white : Colors.textSecondary}
              />
              <Text style={[styles.sizeText, selectedSize === size && styles.sizeTextActive]}>
                {size}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Seating Preference</Text>
        <View style={styles.seatingRow}>
          {seatings.map((s) => (
            <Pressable
              key={s.key}
              style={[styles.seatingCard, selectedSeating === s.key && styles.seatingCardActive]}
              onPress={() => {
                setSelectedSeating(s.key);
                if (Platform.OS !== "web") Haptics.selectionAsync();
              }}
            >
              <Ionicons
                name={s.icon as any}
                size={24}
                color={selectedSeating === s.key ? Colors.primary : Colors.textSecondary}
              />
              <Text style={[styles.seatingText, selectedSeating === s.key && styles.seatingTextActive]}>
                {s.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        style={[styles.bookBtn, isBooking && styles.bookBtnDisabled]}
        onPress={handleBook}
        disabled={isBooking}
      >
        <Ionicons name="calendar-outline" size={20} color={Colors.white} />
        <Text style={styles.bookBtnText}>
          {isBooking ? "Booking..." : "Confirm Reservation"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "PlayfairDisplay_600SemiBold",
    color: Colors.text,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  dateRow: {
    paddingHorizontal: 20,
    gap: 10,
  },
  dateCard: {
    width: 64,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateCardActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dayName: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  dayNum: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  monthName: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  dateTextActive: {
    color: Colors.white,
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    gap: 8,
  },
  timeChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  timeChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  timeText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  timeTextActive: {
    color: Colors.white,
  },
  sizeRow: {
    paddingHorizontal: 20,
    gap: 10,
  },
  sizeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sizeChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  sizeText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  sizeTextActive: {
    color: Colors.white,
  },
  seatingRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
  },
  seatingCard: {
    flex: 1,
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  seatingCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surfaceAlt,
  },
  seatingText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  seatingTextActive: {
    color: Colors.primary,
  },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 28,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.primary,
  },
  bookBtnDisabled: {
    opacity: 0.6,
  },
  bookBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
});
