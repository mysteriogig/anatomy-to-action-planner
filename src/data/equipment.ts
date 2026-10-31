// Equipment catalog for the seeded library.
// External source equipment names are normalized into these canonical ids.

export type EquipmentCategoryId =
  | "barbells"
  | "dumbbells"
  | "machines"
  | "cables"
  | "bodyweight"
  | "resistance"
  | "other";

export interface Equipment {
  id: string;
  name: string;
  category: EquipmentCategoryId;
  note?: string;
}

export const EQUIPMENT_CATEGORIES: Record<EquipmentCategoryId, string> = {
  barbells: "Barbells",
  dumbbells: "Dumbbells",
  machines: "Machines",
  cables: "Cable Systems",
  bodyweight: "Bodyweight",
  resistance: "Resistance Equipment",
  other: "Other",
};

export const EQUIPMENT: Equipment[] = [
  { id: "olympic_barbell", name: "Olympic Barbell", category: "barbells" },
  { id: "ez_curl_bar", name: "EZ Curl Bar", category: "barbells" },
  { id: "straight_bar", name: "Straight Bar", category: "barbells" },
  { id: "dumbbells", name: "Fixed Dumbbells", category: "dumbbells" },
  { id: "adjustable_dumbbells", name: "Adjustable Dumbbells", category: "dumbbells" },
  { id: "selectorized_machine", name: "Selectorized Machine", category: "machines" },
  { id: "plate_loaded_machine", name: "Plate-Loaded Machine", category: "machines" },
  { id: "smith_machine", name: "Smith Machine", category: "machines" },
  { id: "leg_press", name: "Leg Press", category: "machines" },
  { id: "chest_press_machine", name: "Chest Press Machine", category: "machines" },
  { id: "lat_pulldown_machine", name: "Lat Pulldown Machine", category: "machines" },
  { id: "cable_high", name: "High Pulley", category: "cables" },
  { id: "cable_low", name: "Low Pulley", category: "cables" },
  { id: "cable_adjustable", name: "Adjustable Pulley", category: "cables" },
  { id: "cable_crossover", name: "Cable Crossover", category: "cables" },
  { id: "pullup_bar", name: "Pull-Up Bar", category: "bodyweight" },
  { id: "dip_station", name: "Dip Station", category: "bodyweight" },
  { id: "bodyweight", name: "No Equipment (Bodyweight)", category: "bodyweight" },
  { id: "resistance_bands", name: "Resistance Bands", category: "resistance" },
  { id: "resistance_tubes", name: "Resistance Tubes", category: "resistance" },
  { id: "kettlebell", name: "Kettlebell", category: "resistance" },
  { id: "medicine_ball", name: "Medicine Ball", category: "resistance" },
  { id: "bench", name: "Bench", category: "other" },
  { id: "suspension_trainer", name: "Suspension Trainer", category: "other" },
  { id: "hyperextension_bench", name: "Hyperextension Bench", category: "other" },
];

const equipmentById = new Map(EQUIPMENT.map((e) => [e.id, e]));

export function getEquipment(id: string): Equipment | undefined {
  return equipmentById.get(id);
}

export function equipmentNames(ids: string[]): string {
  return ids.map((id) => equipmentById.get(id)?.name ?? id).join(", ");
}

/** Human-friendly category groupings for the equipment filter sheet. */
export const EQUIPMENT_CATEGORY_ORDER: EquipmentCategoryId[] = [
  "barbells",
  "dumbbells",
  "machines",
  "cables",
  "bodyweight",
  "resistance",
  "other",
];
