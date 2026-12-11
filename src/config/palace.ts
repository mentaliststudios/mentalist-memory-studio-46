import type { RoomId } from "@/components/art/roomGeometry";
import type { Accent } from "@/lib/accents";

export interface PalaceEnvironment {
  id: RoomId;
  name: string;
  greatFor: string;
  accent: Accent;
  /** Suggested first room and route of stops, offered when a palace has no rooms yet. */
  starter: { roomName: string; roomType: string; stops: string[] };
}

export const palaceEnvironments: PalaceEnvironment[] = [
  {
    id: "bedroom",
    name: "Bedroom",
    greatFor: "Your very first palace — you know every corner.",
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
    accent: "brand",
    starter: {
      roomName: "Hallway",
      roomType: "hallway",
      stops: ["Front door", "Coat rack", "Mirror", "First door", "Staircase", "Last door"],
    },
  },
  {
    id: "bathroom",
    name: "Bathroom",
    greatFor: "Short facts and daily habits — small room, sharp images.",
    accent: "sun",
    starter: {
      roomName: "Bathroom",
      roomType: "bathroom",
      stops: ["Door", "Mirror", "Sink", "Bathtub", "Shower", "Towel rack"],
    },
  },
  {
    id: "garden",
    name: "Garden",
    greatFor: "Nature, biology and anything with a natural order.",
    accent: "mint",
    starter: {
      roomName: "Garden",
      roomType: "garden",
      stops: ["Gate", "Flower bed", "Tree", "Bench", "Fountain", "Shed"],
    },
  },
  {
    id: "classroom",
    name: "Classroom",
    greatFor: "Study topics, dates and definitions for exams.",
    accent: "blush",
    starter: {
      roomName: "Classroom",
      roomType: "classroom",
      stops: ["Door", "Blackboard", "Teacher's desk", "Front row", "Window", "Back shelf"],
    },
  },
];

export const futurePalaceTemplates = [
  "Your school",
  "Daily commute",
  "Favorite park",
  "A city you love",
];
