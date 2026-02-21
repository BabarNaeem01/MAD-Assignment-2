export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "appetizers" | "mains" | "desserts" | "drinks" | "ramadan";
  image: string;
  isSpecial: boolean;
  spiceLevel: number;
  isVegetarian: boolean;
  rating: number;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Reservation {
  id: string;
  date: string;
  time: string;
  partySize: number;
  seating: "indoor" | "outdoor" | "private";
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: "preparing" | "ready" | "delivered" | "cancelled";
  paymentMethod: "jazzcash" | "easypaisa" | "cod";
  createdAt: string;
}

export type UserRole = "customer" | "manager" | "admin";

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "1",
    name: "Samosa",
    description: "Crispy pastry filled with spiced potatoes and peas, served with tamarind chutney",
    price: 250,
    category: "appetizers",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Samosa-Indian.jpg/1280px-Samosa-Indian.jpg",
    isSpecial: false,
    spiceLevel: 1,
    isVegetarian: true,
    rating: 4.6,
  },
  {
    id: "2",
    name: "Chicken Tikka",
    description: "Tender chicken marinated in yogurt and spices, grilled in a tandoor oven",
    price: 650,
    category: "appetizers",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Chicken_Tikka.jpg/1280px-Chicken_Tikka.jpg",
    isSpecial: true,
    spiceLevel: 2,
    isVegetarian: false,
    rating: 4.8,
  },
  {
    id: "3",
    name: "Pakora Platter",
    description: "Mixed vegetable fritters coated in spiced chickpea batter, deep fried golden",
    price: 350,
    category: "appetizers",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Pakora_on_a_plate.jpg/1280px-Pakora_on_a_plate.jpg",
    isSpecial: false,
    spiceLevel: 1,
    isVegetarian: true,
    rating: 4.5,
  },
  {
    id: "4",
    name: "Butter Chicken",
    description: "Tender chicken in a rich, creamy tomato-based sauce with aromatic spices",
    price: 1450,
    category: "mains",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Butter_Chicken_%2832922376498%29.jpg/1280px-Butter_Chicken_%2832922376498%29.jpg",
    isSpecial: true,
    spiceLevel: 1,
    isVegetarian: false,
    rating: 4.9,
  },
  {
    id: "5",
    name: "Lamb Biryani",
    description: "Fragrant basmati rice layered with tender lamb, saffron, and caramelized onions",
    price: 1650,
    category: "mains",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Hyderabadi_Biryani.jpg/1280px-Hyderabadi_Biryani.jpg",
    isSpecial: true,
    spiceLevel: 2,
    isVegetarian: false,
    rating: 4.9,
  },
  {
    id: "6",
    name: "Palak Paneer",
    description: "Fresh cottage cheese cubes simmered in a smooth spinach gravy with garlic and spices",
    price: 1100,
    category: "mains",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Palak-Paneer.jpg/1280px-Palak-Paneer.jpg",
    isSpecial: false,
    spiceLevel: 1,
    isVegetarian: true,
    rating: 4.7,
  },
  {
    id: "7",
    name: "Tandoori Naan",
    description: "Traditional flatbread baked in a clay tandoor oven, brushed with butter",
    price: 120,
    category: "mains",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Naan_bread_-_tandoori.jpg/1280px-Naan_bread_-_tandoori.jpg",
    isSpecial: false,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.4,
  },
  {
    id: "8",
    name: "Chicken Karahi",
    description: "A fiery Peshawari-style chicken cooked in a wok with tomatoes, green chilies, and fresh spices",
    price: 1550,
    category: "mains",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Chicken_karahi.jpg/1280px-Chicken_karahi.jpg",
    isSpecial: false,
    spiceLevel: 3,
    isVegetarian: false,
    rating: 4.8,
  },
  {
    id: "9",
    name: "Nihari",
    description: "Slow-cooked beef stew simmered overnight with aromatic spices, garnished with ginger and cilantro",
    price: 1350,
    category: "mains",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Nihari_served_in_Lahore.jpg/1280px-Nihari_served_in_Lahore.jpg",
    isSpecial: true,
    spiceLevel: 2,
    isVegetarian: false,
    rating: 4.9,
  },
  {
    id: "10",
    name: "Gulab Jamun",
    description: "Soft milk dumplings soaked in rose-flavored sugar syrup, served warm",
    price: 350,
    category: "desserts",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Gulab_Jamun_%28Indian_Dessert%29.jpg/1280px-Gulab_Jamun_%28Indian_Dessert%29.jpg",
    isSpecial: false,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.8,
  },
  {
    id: "11",
    name: "Kheer",
    description: "Creamy rice pudding infused with cardamom, saffron, and garnished with nuts",
    price: 300,
    category: "desserts",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Kheer_or_Payasam.JPG/1280px-Kheer_or_Payasam.JPG",
    isSpecial: true,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.7,
  },
  {
    id: "12",
    name: "Mango Lassi",
    description: "Refreshing yogurt-based smoothie blended with ripe mangoes",
    price: 350,
    category: "drinks",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Mango_Lassi.jpg/800px-Mango_Lassi.jpg",
    isSpecial: false,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.8,
  },
  {
    id: "13",
    name: "Masala Chai",
    description: "Traditional spiced tea brewed with ginger, cardamom, cinnamon, and cloves",
    price: 150,
    category: "drinks",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/Masala_Chai.JPG/1280px-Masala_Chai.JPG",
    isSpecial: false,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.6,
  },
  {
    id: "r1",
    name: "Fruit Chaat",
    description: "A refreshing mix of seasonal fruits tossed with chaat masala, ideal for Iftar",
    price: 450,
    category: "ramadan",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Fruit_chat.jpg/1280px-Fruit_chat.jpg",
    isSpecial: true,
    spiceLevel: 1,
    isVegetarian: true,
    rating: 4.7,
  },
  {
    id: "r2",
    name: "Dahi Baray",
    description: "Lentil dumplings soaked in spiced yogurt with sweet and tangy chutneys, a Ramadan classic",
    price: 400,
    category: "ramadan",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Dahi_Bhalla_Chaat.jpg/1280px-Dahi_Bhalla_Chaat.jpg",
    isSpecial: true,
    spiceLevel: 1,
    isVegetarian: true,
    rating: 4.8,
  },
  {
    id: "r3",
    name: "Rooh Afza Sharbat",
    description: "Iconic rose-flavored drink mixed with cold milk or water, a beloved Iftar beverage",
    price: 200,
    category: "ramadan",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Rooh_Afza.jpg/800px-Rooh_Afza.jpg",
    isSpecial: true,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.9,
  },
  {
    id: "r4",
    name: "Chicken Haleem",
    description: "A hearty slow-cooked blend of wheat, lentils, and shredded chicken, rich in flavor and tradition",
    price: 850,
    category: "ramadan",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Hyderabadi_Haleem.jpg/1280px-Hyderabadi_Haleem.jpg",
    isSpecial: true,
    spiceLevel: 2,
    isVegetarian: false,
    rating: 4.9,
  },
  {
    id: "r5",
    name: "Dates & Milk Platter",
    description: "Premium Ajwa and Medjool dates served with chilled flavored milk for Sehri or Iftar",
    price: 550,
    category: "ramadan",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Dates_in_a_bowl.jpg/1280px-Dates_in_a_bowl.jpg",
    isSpecial: true,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.8,
  },
];

export const CATEGORIES = [
  { key: "all" as const, label: "All" },
  { key: "appetizers" as const, label: "Appetizers" },
  { key: "mains" as const, label: "Mains" },
  { key: "desserts" as const, label: "Desserts" },
  { key: "drinks" as const, label: "Drinks" },
  { key: "ramadan" as const, label: "Ramadan Special" },
];

export const TIME_SLOTS = [
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
  "1:00 PM", "1:30 PM", "2:00 PM", "5:00 PM",
  "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM",
  "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM",
];

export const PARTY_SIZES = [1, 2, 3, 4, 5, 6, 7, 8];

export const ADMIN_CREDENTIALS = { email: "admin@tajmahal.pk", password: "admin123" };
export const MANAGER_CREDENTIALS = { email: "manager@tajmahal.pk", password: "manager123" };

export function formatPrice(price: number): string {
  return `Rs. ${price.toLocaleString()}`;
}
