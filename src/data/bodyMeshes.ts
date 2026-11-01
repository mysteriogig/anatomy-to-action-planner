// Mesh-to-muscle mapping for the 3D body model.
//
// The first-draft body is a clearly identified STYLIZED PLACEHOLDER built from
// procedural region meshes — one mesh per mapped muscle region, so tap-to-select
// works for real. It is NOT a photorealistic segmented anatomical model. The
// loader architecture below is deliberately shaped so a segmented GLB
// (BodyParts3D / Z-Anatomy derived) can replace `BODY_MESHES` without any
// interface redesign: every mesh carries { id, muscleId, side, region }.
//
// Coordinates: body stands upright, y is up, feet near y=0, head near y=7.

export type MeshSide = "left" | "right" | "center";
export type MeshLayer = "superficial" | "deep";
export type MeshShape = "sphere" | "capsule";

export interface BodyMeshDef {
  /** mesh_id in the spec's mapping format, e.g. "muscle_pec_major_left" */
  id: string;
  /** canonical muscle id (MUS-xxxxx); undefined for structural meshes */
  muscleId?: string;
  side: MeshSide;
  layer: MeshLayer;
  region: string;
  shape: MeshShape;
  /** sphere: [radius]; capsule: [radius, length] (length excludes caps) */
  args: [number, number?];
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
}

const R = (x: number, z: number) => (x === 1 ? z : x === -1 ? -z : 0);
const L = (x: number, z: number) => (x === -1 ? z : x === 1 ? -z : 0);

function pair(
  base: Omit<BodyMeshDef, "id" | "side" | "position" | "rotation">,
  x: number,
  y: number,
  z: number,
  rotZ = 0,
  idName: string,
): BodyMeshDef[] {
  return ([-1, 1] as const).map((sx) => ({
    ...base,
    id: `muscle_${idName}_${sx === -1 ? "left" : "right"}`,
    side: sx === -1 ? "left" : "right",
    position: [sx * x, y, z] as [number, number, number],
    rotation: [0, 0, sx * rotZ] as [number, number, number],
  }));
}

const UPPER_ARM_ROT = 18.6 * (Math.PI / 180);
const FOREARM_ROT = 13.6 * (Math.PI / 180);

export const BODY_MESHES: BodyMeshDef[] = [
  // ── Structural (non-selectable) ─────────────────────────────
  { id: "struct_head", side: "center", layer: "superficial", region: "head", shape: "sphere", args: [0.42], position: [0, 6.55, 0] },
  { id: "struct_neck", side: "center", layer: "superficial", region: "neck", shape: "capsule", args: [0.16, 0.3], position: [0, 6.05, 0] },
  { id: "struct_torso", side: "center", layer: "superficial", region: "torso", shape: "sphere", args: [1], position: [0, 4.7, 0], scale: [0.72, 1.1, 0.4] },
  { id: "struct_pelvis", side: "center", layer: "superficial", region: "pelvis", shape: "sphere", args: [1], position: [0, 3.35, 0], scale: [0.62, 0.42, 0.4] },
  ...pair({ layer: "superficial", region: "shoulder", shape: "sphere", args: [0.34] }, 0.93, 5.6, 0, 0, "shoulder_joint"),
  ...pair({ layer: "superficial", region: "upper-arm", shape: "capsule", args: [0.26, 1.0] }, 0, 0, 0, 0, "arm_base").map((m, i) => ({
    ...m,
    position: [(i === 0 ? -1 : 1) * 1.14, 5.0, 0] as [number, number, number],
    rotation: [0, 0, R(i === 0 ? -1 : 1, UPPER_ARM_ROT)] as [number, number, number],
  })),
  ...pair({ layer: "superficial", region: "forearm", shape: "capsule", args: [0.2, 0.85] }, 0, 0, 0, 0, "forearm_base").map((m, i) => ({
    ...m,
    position: [(i === 0 ? -1 : 1) * 1.44, 3.98, 0] as [number, number, number],
    rotation: [0, 0, R(i === 0 ? -1 : 1, FOREARM_ROT)] as [number, number, number],
  })),
  ...pair({ layer: "superficial", region: "hand", shape: "sphere", args: [0.17] }, 1.56, 3.32, 0, 0, "hand"),
  ...pair({ layer: "superficial", region: "thigh", shape: "capsule", args: [0.3, 1.35] }, 0.42, 2.5, 0, 0, "thigh_base"),
  ...pair({ layer: "superficial", region: "knee", shape: "sphere", args: [0.2] }, 0.42, 1.72, 0, 0, "knee"),
  ...pair({ layer: "superficial", region: "shin", shape: "capsule", args: [0.22, 0.9] }, 0.42, 1.15, 0, 0, "shin_base"),
  ...pair({ layer: "superficial", region: "foot", shape: "sphere", args: [1], scale: [0.17, 0.12, 0.4] }, 0.42, 0.09, 0.2, 0, "foot"),

  // ── CHEST ───────────────────────────────────────────────────
  ...pair({ muscleId: "MUS-00001", layer: "superficial", region: "chest", shape: "sphere", args: [1], scale: [0.55, 0.42, 0.3] }, 0.5, 5.1, 0.28, 0, "pec_major"),
  ...pair({ muscleId: "MUS-00002", layer: "deep", region: "chest", shape: "sphere", args: [1], scale: [0.38, 0.28, 0.18] }, 0.45, 5.18, 0.16, 0, "pec_minor"),
  ...pair({ muscleId: "MUS-00003", layer: "superficial", region: "ribs", shape: "sphere", args: [1], scale: [0.26, 0.5, 0.24] }, 0.74, 4.55, 0.08, 16, "serratus"),

  // ── CORE ────────────────────────────────────────────────────
  { id: "muscle_rectus_abdominis_center", muscleId: "MUS-00020", side: "center", layer: "superficial", region: "abs", shape: "sphere", args: [1], position: [0, 4.35, 0.27], scale: [0.44, 0.72, 0.2] },
  { id: "muscle_transverse_abdominis_center", muscleId: "MUS-00023", side: "center", layer: "deep", region: "abs", shape: "sphere", args: [1], position: [0, 4.25, 0.08], scale: [0.42, 0.58, 0.14] },
  ...pair({ muscleId: "MUS-00021", layer: "superficial", region: "obliques", shape: "sphere", args: [1], scale: [0.24, 0.58, 0.26] }, 0.6, 4.15, 0.06, 0, "external_oblique"),
  ...pair({ muscleId: "MUS-00022", layer: "deep", region: "obliques", shape: "sphere", args: [1], scale: [0.2, 0.48, 0.18] }, 0.62, 4.15, -0.04, 0, "internal_oblique"),

  // ── SHOULDERS ───────────────────────────────────────────────
  ...pair({ muscleId: "MUS-00004", layer: "superficial", region: "deltoid", shape: "sphere", args: [0.29] }, 0.84, 5.44, 0.3, 0, "deltoid_anterior"),
  ...pair({ muscleId: "MUS-00005", layer: "superficial", region: "deltoid", shape: "sphere", args: [0.4] }, 0.95, 5.55, 0, 0, "deltoid_lateral"),
  ...pair({ muscleId: "MUS-00006", layer: "superficial", region: "deltoid", shape: "sphere", args: [0.29] }, 0.84, 5.44, -0.3, 0, "deltoid_posterior"),
  ...pair({ muscleId: "MUS-00007", layer: "deep", region: "rotator-cuff", shape: "sphere", args: [0.24] }, 0.94, 5.58, -0.14, 0, "rotator_cuff"),

  // ── BACK ────────────────────────────────────────────────────
  { id: "muscle_trapezius_center", muscleId: "MUS-00008", side: "center", layer: "superficial", region: "upper-back", shape: "sphere", args: [1], position: [0, 5.68, -0.26], scale: [0.78, 0.52, 0.26] },
  ...pair({ muscleId: "MUS-00010", layer: "deep", region: "mid-back", shape: "sphere", args: [1], scale: [0.3, 0.34, 0.14] }, 0.44, 5.42, -0.2, 0, "rhomboid_major"),
  ...pair({ muscleId: "MUS-00011", layer: "deep", region: "mid-back", shape: "sphere", args: [1], scale: [0.2, 0.2, 0.12] }, 0.38, 5.66, -0.2, 0, "rhomboid_minor"),
  ...pair({ muscleId: "MUS-00009", layer: "superficial", region: "mid-back", shape: "sphere", args: [1], scale: [0.5, 0.82, 0.24] }, 0.6, 4.6, -0.3, 8, "latissimus"),
  ...pair({ muscleId: "MUS-00012", layer: "superficial", region: "mid-back", shape: "sphere", args: [0.22] }, 0.78, 5.08, -0.3, 0, "teres_major"),
  ...pair({ muscleId: "MUS-00013", layer: "superficial", region: "lower-back", shape: "capsule", args: [0.13, 0.85] }, 0.2, 4.4, -0.32, 0, "erector_spinae"),

  // ── ARMS ────────────────────────────────────────────────────
  ...pair({ muscleId: "MUS-00014", layer: "superficial", region: "upper-arm", shape: "capsule", args: [0.21, 0.68] }, 0, 0, 0, 0, "biceps").map((m, i) => ({
    ...m,
    position: [(i === 0 ? -1 : 1) * 1.11, 5.0, 0.12] as [number, number, number],
    rotation: [0, 0, R(i === 0 ? -1 : 1, UPPER_ARM_ROT)] as [number, number, number],
  })),
  ...pair({ muscleId: "MUS-00015", layer: "deep", region: "upper-arm", shape: "capsule", args: [0.17, 0.55] }, 0, 0, 0, 0, "brachialis").map((m, i) => ({
    ...m,
    position: [(i === 0 ? -1 : 1) * 1.12, 5.0, 0.03] as [number, number, number],
    rotation: [0, 0, R(i === 0 ? -1 : 1, UPPER_ARM_ROT)] as [number, number, number],
  })),
  ...pair({ muscleId: "MUS-00017", layer: "superficial", region: "upper-arm", shape: "capsule", args: [0.21, 0.68] }, 0, 0, 0, 0, "triceps").map((m, i) => ({
    ...m,
    position: [(i === 0 ? -1 : 1) * 1.11, 5.0, -0.12] as [number, number, number],
    rotation: [0, 0, R(i === 0 ? -1 : 1, UPPER_ARM_ROT)] as [number, number, number],
  })),
  ...pair({ muscleId: "MUS-00016", layer: "superficial", region: "forearm", shape: "capsule", args: [0.15, 0.62] }, 0, 0, 0, 0, "brachioradialis").map((m, i) => ({
    ...m,
    position: [(i === 0 ? -1 : 1) * 1.39, 4.12, 0.08] as [number, number, number],
    rotation: [0, 0, R(i === 0 ? -1 : 1, FOREARM_ROT)] as [number, number, number],
  })),
  ...pair({ muscleId: "MUS-00018", layer: "superficial", region: "forearm", shape: "capsule", args: [0.16, 0.62] }, 0, 0, 0, 0, "forearm_flexors").map((m, i) => ({
    ...m,
    position: [(i === 0 ? -1 : 1) * 1.43, 3.95, 0.15] as [number, number, number],
    rotation: [0, 0, R(i === 0 ? -1 : 1, FOREARM_ROT)] as [number, number, number],
  })),
  ...pair({ muscleId: "MUS-00019", layer: "superficial", region: "forearm", shape: "capsule", args: [0.16, 0.62] }, 0, 0, 0, 0, "forearm_extensors").map((m, i) => ({
    ...m,
    position: [(i === 0 ? -1 : 1) * 1.43, 3.95, -0.13] as [number, number, number],
    rotation: [0, 0, R(i === 0 ? -1 : 1, FOREARM_ROT)] as [number, number, number],
  })),

  // ── GLUTES ──────────────────────────────────────────────────
  ...pair({ muscleId: "MUS-00024", layer: "superficial", region: "glutes", shape: "sphere", args: [1], scale: [0.46, 0.44, 0.4] }, 0.4, 3.38, -0.3, 0, "glute_max"),
  ...pair({ muscleId: "MUS-00025", layer: "superficial", region: "glutes", shape: "sphere", args: [1], scale: [0.3, 0.28, 0.26] }, 0.58, 3.64, -0.16, 0, "glute_medius"),
  ...pair({ muscleId: "MUS-00026", layer: "deep", region: "glutes", shape: "sphere", args: [1], scale: [0.24, 0.2, 0.18] }, 0.53, 3.54, -0.1, 0, "glute_minimus"),
  ...pair({ muscleId: "MUS-00038", layer: "superficial", region: "abductors", shape: "capsule", args: [0.13, 0.45] }, 0.68, 3.28, 0.08, 10, "hip_abductors"),

  // ── LEGS ────────────────────────────────────────────────────
  ...pair({ muscleId: "MUS-00037", layer: "superficial", region: "adductors", shape: "capsule", args: [0.16, 0.75] }, 0.3, 2.95, 0.02, 0, "hip_adductors"),
  ...pair({ muscleId: "MUS-00027", layer: "superficial", region: "quads", shape: "capsule", args: [0.24, 1.1] }, 0.42, 2.55, 0.2, 0, "rectus_femoris"),
  ...pair({ muscleId: "MUS-00028", layer: "superficial", region: "quads", shape: "capsule", args: [0.21, 1.05] }, 0.62, 2.55, 0.02, 0, "vastus_lateralis"),
  ...pair({ muscleId: "MUS-00029", layer: "superficial", region: "quads", shape: "capsule", args: [0.19, 0.95] }, 0.25, 2.42, 0.12, 0, "vastus_medialis"),
  ...pair({ muscleId: "MUS-00030", layer: "deep", region: "quads", shape: "capsule", args: [0.17, 0.95] }, 0.42, 2.6, 0.06, 0, "vastus_intermedius"),
  ...pair({ muscleId: "MUS-00031", layer: "superficial", region: "hamstrings", shape: "capsule", args: [0.21, 1.05] }, 0.58, 2.5, -0.2, 0, "biceps_femoris"),
  ...pair({ muscleId: "MUS-00032", layer: "superficial", region: "hamstrings", shape: "capsule", args: [0.17, 1.0] }, 0.3, 2.5, -0.2, 0, "semitendinosus"),
  ...pair({ muscleId: "MUS-00033", layer: "deep", region: "hamstrings", shape: "capsule", args: [0.15, 0.85] }, 0.34, 2.5, -0.14, 0, "semimembranosus"),
  ...pair({ muscleId: "MUS-00034", layer: "superficial", region: "calves", shape: "sphere", args: [1], scale: [0.28, 0.5, 0.28] }, 0.45, 1.35, -0.28, 0, "gastrocnemius"),
  ...pair({ muscleId: "MUS-00035", layer: "superficial", region: "calves", shape: "sphere", args: [1], scale: [0.22, 0.32, 0.24] }, 0.45, 0.95, -0.22, 0, "soleus"),
  ...pair({ muscleId: "MUS-00036", layer: "superficial", region: "shin", shape: "capsule", args: [0.11, 0.5] }, 0.4, 1.25, 0.2, 0, "tibialis_anterior"),
];

/** Human-readable anatomical location per mesh region (used on detail pages). */
export const REGION_LABELS: Record<string, string> = {
  chest: "Upper torso, front of the rib cage",
  ribs: "Lateral rib cage, beneath the armpit line",
  abs: "Anterior trunk, from pelvis to rib cage",
  obliques: "Sides of the trunk, flanking the abdominals",
  deltoid: "Capping the shoulder joint",
  "rotator-cuff": "Deep inside the shoulder girdle",
  "upper-back": "Base of the skull to mid-spine, back of the torso",
  "mid-back": "Mid and lower back, from armpit to waistline",
  "lower-back": "Either side of the lumbar spine",
  "upper-arm": "Between shoulder and elbow",
  forearm: "Between elbow and wrist",
  glutes: "Posterior pelvis",
  abductors: "Outer hip, front of the iliac crest",
  adductors: "Inner thigh, from groin to mid-femur",
  quads: "Front of the thigh, hip to knee",
  hamstrings: "Back of the thigh, hip to knee",
  calves: "Back of the lower leg, knee to Achilles",
  shin: "Front of the lower leg along the tibia",
  shoulder: "Shoulder girdle",
  torso: "Central trunk",
  pelvis: "Hip region",
  head: "Head",
  neck: "Neck",
  hand: "Hand",
  thigh: "Thigh",
  knee: "Knee joint",
  foot: "Foot",
};
