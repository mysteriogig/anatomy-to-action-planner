import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { BODY_MESHES, type BodyMeshDef } from "@/data/bodyMeshes";
import { PRIORITY_META, type PriorityLevel, type Sex } from "@/stores/user";

export type ViewerMode = "select" | "heatmap" | "activation";

export interface ActivationMap {
  primary: Set<string>;
  secondary: Set<string>;
  stabilizer: Set<string>;
}

export interface BodyModelProps {
  mode: ViewerMode;
  selectedMuscleId?: string | null | undefined;
  hoveredMuscleId?: string | null | undefined;
  priorities?: Record<string, PriorityLevel> | undefined;
  activation?: ActivationMap | null | undefined;
  showDeep?: boolean | undefined;
  isolated?: boolean | undefined;
  sex?: Sex | undefined;
  pulsePrimary?: boolean | undefined;
  onSelect?: ((muscleId: string | null) => void) | undefined;
  onHover?: ((muscleId: string | null) => void) | undefined;
}

// Palette (hex mirrors of the design tokens for direct material use).
const C_BASE = "#9E4A52";
const C_BASE_DEEP = "#6E2F3A";
const C_STRUCT = "#2A3442";
const C_SELECTED = "#FFB547";
const C_HOVER = "#FFD08A";
const C_PRIMARY = "#FFB547";
const C_SECONDARY = "#5B9CFF";
const C_STABILIZER = "#38B985";
const C_UNASSIGNED = "#39434F";

const PRIORITY_COLORS: Record<PriorityLevel, string> = {
  critical: "#E56C72",
  high: "#FFB547",
  medium: "#5B9CFF",
  low: "#38B985",
  unassigned: C_UNASSIGNED,
};

function meshColor(def: BodyMeshDef, props: BodyModelProps): { color: string; emissive: number } {
  const { mode, selectedMuscleId, hoveredMuscleId, priorities, activation } = props;
  if (!def.muscleId) return { color: C_STRUCT, emissive: 0 };
  if (mode === "select") {
    if (def.muscleId === selectedMuscleId) return { color: C_SELECTED, emissive: 0.55 };
    if (def.muscleId === hoveredMuscleId) return { color: C_HOVER, emissive: 0.3 };
    return { color: def.layer === "deep" ? C_BASE_DEEP : C_BASE, emissive: 0 };
  }
  if (mode === "heatmap") {
    const level = priorities?.[def.muscleId] ?? "unassigned";
    return { color: PRIORITY_COLORS[level], emissive: level === "critical" ? 0.35 : level === "high" ? 0.25 : 0.05 };
  }
  // activation
  if (activation?.primary.has(def.muscleId)) return { color: C_PRIMARY, emissive: 0.5 };
  if (activation?.secondary.has(def.muscleId)) return { color: C_SECONDARY, emissive: 0.25 };
  if (activation?.stabilizer.has(def.muscleId)) return { color: C_STABILIZER, emissive: 0.15 };
  return { color: def.layer === "deep" ? C_BASE_DEEP : C_BASE, emissive: 0 };
}

export function BodyModel(props: BodyModelProps) {
  const {
    mode,
    selectedMuscleId,
    hoveredMuscleId,
    showDeep = true,
    isolated = false,
    sex = "male",
    pulsePrimary = false,
    onSelect,
    onHover,
  } = props;

  const meshes = useMemo(() => {
    const visible = isolated && selectedMuscleId
      ? BODY_MESHES.filter((m) => !m.muscleId || m.muscleId === selectedMuscleId)
      : BODY_MESHES;
    return visible.map((def) => {
      let scale = def.scale ?? ([1, 1, 1] as [number, number, number]);
      // Subtle proportion change for the female model (visualization only —
      // it never restricts the exercise catalogue).
      if (sex === "female") {
        scale = [...scale] as [number, number, number];
        if (def.region === "torso") scale[0] *= 0.9;
        if (def.region === "pelvis" || def.region === "glutes") scale[0] *= 1.08;
        if (def.region === "deltoid" || def.region === "shoulder") scale[0] *= 0.92;
        if (def.id === "struct_torso") scale[0] *= 0.92;
        if (def.id === "struct_pelvis") scale[0] *= 1.08;
      }
      const { color, emissive } = meshColor(def, props);
      const hidden =
        (def.layer === "deep" && !showDeep && def.muscleId !== selectedMuscleId) ||
        (isolated && !!selectedMuscleId && !!def.muscleId && def.muscleId !== selectedMuscleId);
      return { def, scale, color, emissive, hidden, dimmed: isolated && !!def.muscleId && def.muscleId !== selectedMuscleId };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, selectedMuscleId, hoveredMuscleId, showDeep, isolated, sex, props.priorities, props.activation]);

  const pulsingRefs = useRef<THREE.Mesh[]>([]);

  useFrame(({ clock }) => {
    if (!pulsePrimary || pulsingRefs.current.length === 0) return;
    const t = clock.getElapsedTime();
    for (const mesh of pulsingRefs.current) {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat?.emissive) mat.emissiveIntensity = 0.45 + 0.3 * (0.5 + 0.5 * Math.sin(t * 3.2));
    }
  });

  return (
    <group>
      {meshes.map(({ def, scale, color, emissive, hidden, dimmed }) => {
        const selectable = !!def.muscleId && mode === "select" && !hidden;
        const isPrimary = pulsePrimary && mode === "activation" && !!props.activation?.primary.has(def.muscleId ?? "");
        return (
          <mesh
            key={def.id}
            position={def.position}
            rotation={def.rotation ?? [0, 0, 0]}
            scale={scale}
            visible={!hidden}
            userData={{ muscleId: def.muscleId, meshId: def.id }}
            ref={isPrimary ? (m) => { if (m) pulsingRefs.current.push(m); } : undefined}
            onPointerDown={
              selectable
                ? (e: ThreeEvent<PointerEvent>) => {
                    e.stopPropagation();
                    onSelect?.(def.muscleId ?? null);
                  }
                : undefined
            }
            onPointerOver={
              selectable
                ? (e: ThreeEvent<PointerEvent>) => {
                    e.stopPropagation();
                    onHover?.(def.muscleId ?? null);
                    document.body.style.cursor = "pointer";
                  }
                : undefined
            }
            onPointerOut={
              selectable
                ? () => {
                    onHover?.(null);
                    document.body.style.cursor = "default";
                  }
                : undefined
            }
          >
            {def.shape === "sphere" ? (
              <sphereGeometry args={[def.args[0], 20, 14]} />
            ) : (
              <capsuleGeometry args={[def.args[0], def.args[1] ?? 1, 6, 14]} />
            )}
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={emissive}
              roughness={def.muscleId ? 0.55 : 0.8}
              metalness={0.08}
              transparent={dimmed}
              opacity={dimmed ? 0.12 : 1}
              depthWrite={!dimmed}
            />
          </mesh>
        );
      })}
    </group>
  );
}
