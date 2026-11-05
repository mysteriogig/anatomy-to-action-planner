import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, Lightformer } from "@react-three/drei";
import { BodyModel, type ActivationMap, type ViewerMode } from "./BodyModel";
import type { PriorityLevel, Sex } from "@/stores/user";

const VIEW_POSITIONS = {
  front: new THREE.Vector3(0, 3.1, 8.4),
  back: new THREE.Vector3(0, 3.1, -8.4),
  side: new THREE.Vector3(8.4, 3.1, 0.4),
} as const;
const TARGET = new THREE.Vector3(0, 3.3, 0);

function CameraRig({ view, resetToken }: { view: keyof typeof VIEW_POSITIONS; resetToken: number }) {
  const { camera, controls } = useThree() as any;
  const animating = useRef(true);

  useEffect(() => {
    animating.current = true;
  }, [view, resetToken]);

  useEffect(() => {
    if (!controls) return;
    const stop = () => (animating.current = false);
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener("start", stop);
  }, [controls]);

  useFrame(() => {
    if (!animating.current || !controls) return;
    const targetPos = VIEW_POSITIONS[view];
    camera.position.lerp(targetPos, 0.09);
    controls.target.lerp(TARGET, 0.09);
    if (camera.position.distanceTo(targetPos) < 0.05) animating.current = false;
    controls.update();
  });
  return null;
}

export interface BodyViewerProps {
  mode?: ViewerMode;
  /** select mode: wire to the anatomy store; activation mode: pass explicit ids */
  selectedMuscleId?: string | null;
  hoveredMuscleId?: string | null;
  onSelect?: (muscleId: string | null) => void;
  onHover?: (muscleId: string | null) => void;
  view?: keyof typeof VIEW_POSITIONS;
  resetToken?: number;
  priorities?: Record<string, PriorityLevel>;
  activation?: ActivationMap | null;
  showDeep?: boolean;
  isolated?: boolean;
  sex?: Sex;
  pulsePrimary?: boolean;
  className?: string;
  onReady?: () => void;
  onRequestReset?: () => void;
  label?: string;
}

/**
 * Interactive 3D body viewer.
 * First-draft model: stylized procedural placeholder body with one mesh per
 * mapped muscle region — tap-to-select works for real. A segmented anatomical
 * GLB (BodyParts3D / Z-Anatomy derived) can replace the mesh data later
 * without interface changes (see src/data/bodyMeshes.ts).
 */
export function BodyViewer({
  mode = "select",
  selectedMuscleId = null,
  hoveredMuscleId = null,
  onSelect,
  onHover,
  view = "front",
  resetToken = 0,
  priorities,
  activation,
  showDeep = true,
  isolated = false,
  sex = "male",
  pulsePrimary = false,
  className,
  onReady,
  onRequestReset,
  label = "Interactive 3D anatomy model",
}: BodyViewerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const ready = useRef(false);

  return (
    <div
      ref={wrapperRef}
      role="img"
      aria-label={label}
      className={className}
      data-testid="body-viewer"
      onDoubleClick={onRequestReset}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 3.1, 8.4], fov: 38, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: false }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color("#0D1015"));
          if (!ready.current) {
            ready.current = true;
            wrapperRef.current?.setAttribute("data-scene-ready", "");
            onReady?.();
          }
        }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 8, 5]} intensity={1.35} color="#F4F6F8" />
        <directionalLight position={[-5, 4, -6]} intensity={0.9} color="#5B9CFF" />
        <directionalLight position={[-3, 2, 4]} intensity={0.35} color="#9AA5B3" />
        <Environment resolution={64}>
          <Lightformer intensity={1.6} position={[0, 6, 4]} scale={[12, 6, 1]} />
          <Lightformer intensity={0.9} color="#8bb" position={[-6, 2, -2]} rotation-y={Math.PI / 2} scale={[16, 4, 1]} />
          <Lightformer intensity={0.7} color="#c98" position={[5, 1, -4]} rotation-y={-Math.PI / 2} scale={[12, 3, 1]} />
        </Environment>
        <BodyModel
          mode={mode}
          selectedMuscleId={selectedMuscleId}
          hoveredMuscleId={hoveredMuscleId}
          priorities={priorities}
          activation={activation}
          showDeep={showDeep}
          isolated={isolated}
          sex={sex}
          pulsePrimary={pulsePrimary}
          onSelect={onSelect}
          onHover={onHover}
        />
        <OrbitControls
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={3.5}
          maxDistance={14}
          minPolarAngle={Math.PI * 0.15}
          maxPolarAngle={Math.PI * 0.82}
          target={[0, 3.3, 0]}
        />
        <CameraRig view={view} resetToken={resetToken} />
      </Canvas>
    </div>
  );
}
