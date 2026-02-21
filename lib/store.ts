import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";
import { CartItem, MenuItem, Order, Reservation, UserRole, ADMIN_CREDENTIALS, MANAGER_CREDENTIALS } from "./data";
import * as Crypto from "expo-crypto";

interface User {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
}

interface AppState {
  user: User | null;
  cart: CartItem[];
  orders: Order[];
  reservations: Reservation[];
  isLoggedIn: boolean;
}

interface AppContextValue extends AppState {
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, phone: string, password: string) => Promise<boolean>;
  logout: () => void;
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
  placeOrder: (paymentMethod: "jazzcash" | "easypaisa" | "cod") => Promise<Order | null>;
  makeReservation: (date: string, time: string, partySize: number, seating: "indoor" | "outdoor" | "private") => Promise<Reservation>;
  cancelReservation: (id: string) => void;
  updateOrderStatus: (orderId: string, status: Order["status"]) => void;
  loadStoredData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  USER: "taj_user",
  ORDERS: "taj_orders",
  RESERVATIONS: "taj_reservations",
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const loadStoredData = useCallback(async () => {
    try {
      const [storedUser, storedOrders, storedReservations] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.ORDERS),
        AsyncStorage.getItem(STORAGE_KEYS.RESERVATIONS),
      ]);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
        setIsLoggedIn(true);
      }
      if (storedOrders) setOrders(JSON.parse(storedOrders));
      if (storedReservations) setReservations(JSON.parse(storedReservations));
    } catch (e) {
      console.error("Failed to load stored data", e);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      let role: UserRole = "customer";

      if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
        role = "admin";
      } else if (email === MANAGER_CREDENTIALS.email && password === MANAGER_CREDENTIALS.password) {
        role = "manager";
      }

      if (role !== "customer") {
        const newUser: User = { name: role === "admin" ? "Admin" : "Manager", email, phone: "", role };
        await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
        setUser(newUser);
        setIsLoggedIn(true);
        return true;
      }

      const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER);
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed.email === email) {
          setUser(parsed);
          setIsLoggedIn(true);
          return true;
        }
      }
      const newUser: User = { name: email.split("@")[0], email, phone: "", role: "customer" };
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
      setUser(newUser);
      setIsLoggedIn(true);
      return true;
    } catch {
      return false;
    }
  }, []);

  const register = useCallback(async (name: string, email: string, phone: string, _password: string): Promise<boolean> => {
    try {
      const newUser: User = { name, email, phone, role: "customer" };
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
      setUser(newUser);
      setIsLoggedIn(true);
      return true;
    } catch {
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
    setCart([]);
    AsyncStorage.removeItem(STORAGE_KEYS.USER);
  }, []);

  const addToCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItem.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItem.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setCart((prev) => prev.filter((c) => c.menuItem.id !== itemId));
  }, []);

  const updateCartQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((c) => c.menuItem.id !== itemId));
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.menuItem.id === itemId ? { ...c, quantity } : c))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const getCartTotal = useCallback(() => {
    return cart.reduce((sum, c) => sum + c.menuItem.price * c.quantity, 0);
  }, [cart]);

  const getCartCount = useCallback(() => {
    return cart.reduce((sum, c) => sum + c.quantity, 0);
  }, [cart]);

  const placeOrder = useCallback(async (paymentMethod: "jazzcash" | "easypaisa" | "cod"): Promise<Order | null> => {
    if (cart.length === 0) return null;
    const order: Order = {
      id: Crypto.randomUUID(),
      items: [...cart],
      total: cart.reduce((sum, c) => sum + c.menuItem.price * c.quantity, 0),
      status: "preparing",
      paymentMethod,
      createdAt: new Date().toISOString(),
    };
    const updatedOrders = [order, ...orders];
    setOrders(updatedOrders);
    setCart([]);
    await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));
    return order;
  }, [cart, orders]);

  const makeReservation = useCallback(async (date: string, time: string, partySize: number, seating: "indoor" | "outdoor" | "private"): Promise<Reservation> => {
    const reservation: Reservation = {
      id: Crypto.randomUUID(),
      date,
      time,
      partySize,
      seating,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };
    const updated = [reservation, ...reservations];
    setReservations(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
    return reservation;
  }, [reservations]);

  const cancelReservation = useCallback((id: string) => {
    const updated = reservations.map((r) =>
      r.id === id ? { ...r, status: "cancelled" as const } : r
    );
    setReservations(updated);
    AsyncStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(updated));
  }, [reservations]);

  const updateOrderStatus = useCallback((orderId: string, status: Order["status"]) => {
    const updated = orders.map((o) =>
      o.id === orderId ? { ...o, status } : o
    );
    setOrders(updated);
    AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
  }, [orders]);

  const value = useMemo(
    () => ({
      user,
      cart,
      orders,
      reservations,
      isLoggedIn,
      login,
      register,
      logout,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      getCartTotal,
      getCartCount,
      placeOrder,
      makeReservation,
      cancelReservation,
      updateOrderStatus,
      loadStoredData,
    }),
    [user, cart, orders, reservations, isLoggedIn, login, register, logout, addToCart, removeFromCart, updateCartQuantity, clearCart, getCartTotal, getCartCount, placeOrder, makeReservation, cancelReservation, updateOrderStatus, loadStoredData]
  );

  return React.createElement(AppContext.Provider, { value }, children);
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
