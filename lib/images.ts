import { ImageSource } from "expo-image";

const MENU_IMAGES: Record<string, ImageSource> = {
  "1": require("../assets/images/samosa.png"),
  "2": require("../assets/images/chicken-tikka.png"),
  "3": require("../assets/images/pakora.png"),
  "4": require("../assets/images/butter-chicken.png"),
  "5": require("../assets/images/biryani.png"),
  "6": require("../assets/images/palak-paneer.png"),
  "7": require("../assets/images/naan.png"),
  "8": require("../assets/images/chicken-karahi.png"),
  "9": require("../assets/images/nihari.png"),
  "10": require("../assets/images/gulab-jamun.png"),
  "11": require("../assets/images/kheer.png"),
  "12": require("../assets/images/mango-lassi.png"),
  "13": require("../assets/images/masala-chai.png"),
  "r1": require("../assets/images/fruit-chaat.png"),
  "r2": require("../assets/images/dahi-baray.png"),
  "r3": require("../assets/images/rooh-afza.png"),
  "r4": require("../assets/images/haleem.png"),
  "r5": require("../assets/images/dates-milk.png"),
};

export function getMenuImage(id: string): ImageSource {
  return MENU_IMAGES[id] || MENU_IMAGES["1"];
}
