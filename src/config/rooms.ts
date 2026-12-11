/** Room types a palace can contain. The id is stored in palace_rooms.room_type. */
export const ROOM_TYPES = [
  { id: "bedroom", label: "Bedroom" },
  { id: "living-room", label: "Living room" },
  { id: "kitchen", label: "Kitchen" },
  { id: "office", label: "Office" },
  { id: "hallway", label: "Hallway" },
  { id: "bathroom", label: "Bathroom" },
  { id: "garden", label: "Garden" },
  { id: "classroom", label: "Classroom" },
  { id: "other", label: "Other" },
] as const;

export type RoomTypeId = (typeof ROOM_TYPES)[number]["id"];

export function roomTypeLabel(id: string): string {
  return ROOM_TYPES.find((type) => type.id === id)?.label ?? "Room";
}
