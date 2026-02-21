export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "appetizers" | "mains" | "desserts" | "drinks";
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
  createdAt: string;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "1",
    name: "Samosa",
    description: "Crispy pastry filled with spiced potatoes and peas, served with tamarind chutney",
    price: 6.99,
    category: "appetizers",
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400",
    isSpecial: false,
    spiceLevel: 1,
    isVegetarian: true,
    rating: 4.6,
  },
  {
    id: "2",
    name: "Chicken Tikka",
    description: "Tender chicken marinated in yogurt and spices, grilled in a tandoor oven",
    price: 9.99,
    category: "appetizers",
    image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400",
    isSpecial: true,
    spiceLevel: 2,
    isVegetarian: false,
    rating: 4.8,
  },
  {
    id: "3",
    name: "Paneer Pakora",
    description: "Cottage cheese fritters coated in spiced chickpea batter, deep fried to perfection",
    price: 7.99,
    category: "appetizers",
    image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400",
    isSpecial: false,
    spiceLevel: 1,
    isVegetarian: true,
    rating: 4.5,
  },
  {
    id: "4",
    name: "Butter Chicken",
    description: "Tender chicken in a rich, creamy tomato-based sauce with aromatic spices",
    price: 16.99,
    category: "mains",
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400",
    isSpecial: true,
    spiceLevel: 1,
    isVegetarian: false,
    rating: 4.9,
  },
  {
    id: "5",
    name: "Lamb Biryani",
    description: "Fragrant basmati rice layered with tender lamb, saffron, and caramelized onions",
    price: 18.99,
    category: "mains",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400",
    isSpecial: true,
    spiceLevel: 2,
    isVegetarian: false,
    rating: 4.9,
  },
  {
    id: "6",
    name: "Palak Paneer",
    description: "Fresh cottage cheese cubes simmered in a smooth spinach gravy with garlic and spices",
    price: 14.99,
    category: "mains",
    image: "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400",
    isSpecial: false,
    spiceLevel: 1,
    isVegetarian: true,
    rating: 4.7,
  },
  {
    id: "7",
    name: "Tandoori Roti",
    description: "Traditional whole wheat flatbread baked in a clay tandoor oven",
    price: 3.49,
    category: "mains",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400",
    isSpecial: false,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.4,
  },
  {
    id: "8",
    name: "Chicken Vindaloo",
    description: "A fiery Goan curry with chicken, vinegar, and a bold blend of spices",
    price: 15.99,
    category: "mains",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400",
    isSpecial: false,
    spiceLevel: 3,
    isVegetarian: false,
    rating: 4.6,
  },
  {
    id: "9",
    name: "Gulab Jamun",
    description: "Soft milk dumplings soaked in rose-flavored sugar syrup, served warm",
    price: 5.99,
    category: "desserts",
    image: "https://images.unsplash.com/photo-1666190077591-67327a820e15?w=400",
    isSpecial: false,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.8,
  },
  {
    id: "10",
    name: "Kheer",
    description: "Creamy rice pudding infused with cardamom, saffron, and garnished with nuts",
    price: 5.49,
    category: "desserts",
    image: "https://images.unsplash.com/photo-1571006682695-3e4f1f42dd29?w=400",
    isSpecial: true,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.7,
  },
  {
    id: "11",
    name: "Mango Lassi",
    description: "Refreshing yogurt-based smoothie blended with ripe alphonso mangoes",
    price: 4.99,
    category: "drinks",
    image: "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=400",
    isSpecial: false,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.8,
  },
  {
    id: "12",
    name: "Masala Chai",
    description: "Traditional spiced tea brewed with ginger, cardamom, cinnamon, and cloves",
    price: 3.99,
    category: "drinks",
    image: "https://images.unsplash.com/photo-1561336526-2914f13db510?w=400",
    isSpecial: false,
    spiceLevel: 0,
    isVegetarian: true,
    rating: 4.6,
  },
];

export const CATEGORIES = [
  { key: "all" as const, label: "All" },
  { key: "appetizers" as const, label: "Appetizers" },
  { key: "mains" as const, label: "Mains" },
  { key: "desserts" as const, label: "Desserts" },
  { key: "drinks" as const, label: "Drinks" },
];

export const TIME_SLOTS = [
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
  "1:00 PM", "1:30 PM", "2:00 PM", "5:00 PM",
  "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM",
  "7:30 PM", "8:00 PM", "8:30 PM", "9:00 PM",
];

export const PARTY_SIZES = [1, 2, 3, 4, 5, 6, 7, 8];
