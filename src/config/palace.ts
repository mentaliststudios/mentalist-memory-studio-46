import bedroom from "@/assets/room-bedroom.webp";
import hallway from "@/assets/room-hallway.webp";
import kitchen from "@/assets/room-kitchen.webp";
import living from "@/assets/room-living.webp";
import office from "@/assets/room-office.webp";
import type { Accent } from "@/lib/accents";

export interface PalaceEnvironment {
  id: string;
  name: string;
  greatFor: string;
  image: string;
  accent: Accent;
  /** Suggested first room and route of stops, offered when a palace has no rooms yet. */
  starter: { roomName: string; roomType: string; stops: string[] };
}

export const palaceEnvironments: PalaceEnvironment[] = [
  {
    id: "bedroom",
    name: "Bedroom",
    greatFor: "Your very first palace — you know every corner.",
    image: bedroom,
    accent: "brand",
    starter: {
      roomName: "Bedroom",
      roomType: "bedroom",
      stops: ["Door", "Window", "Bed", "Desk", "Chair", "Television"],
    },
  },
  {
    id: "living-room",
    name: "Living Room",
    greatFor: "Lists, speeches and presentation points.",
    image: living,
    accent: "sun",
    starter: {
      roomName: "Living room",
      roomType: "living-room",
      stops: ["Front door", "Sofa", "Coffee table", "Television", "Bookshelf", "Window"],
    },
  },
  {
    id: "kitchen",
    name: "Kitchen",
    greatFor: "Shopping lists, recipes and step-by-step processes.",
    image: kitchen,
    accent: "mint",
    starter: {
      roomName: "Kitchen",
      roomType: "kitchen",
      stops: ["Doorway", "Refrigerator", "Stove", "Sink", "Counter", "Table"],
    },
  },
  {
    id: "office",
    name: "Office",
    greatFor: "Work facts, exam topics and vocabulary.",
    image: office,
    accent: "blush",
    starter: {
      roomName: "Office",
      roomType: "office",
      stops: ["Door", "Desk", "Computer", "Chair", "Bookshelf", "Window"],
    },
  },
  {
    id: "hallway",
    name: "Hallway",
    greatFor: "Long sequences — each door becomes a new room.",
    image: hallway,
    accent: "brand",
    starter: {
      roomName: "Hallway",
      roomType: "hallway",
      stops: ["Front door", "Coat rack", "Mirror", "First door", "Staircase", "Last door"],
    },
  },
];

export const futurePalaceTemplates = [
  "Your school",
  "Daily commute",
  "Favorite park",
  "A city you love",
];
