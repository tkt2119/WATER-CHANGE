import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import { AdditiveBlending, Box3, Color, DoubleSide, LoopOnce, LoopRepeat, SRGBColorSpace, Vector3 } from "three";
import { SkeletonUtils } from "three-stdlib";

function getAction(actions, preferredName) {
  if (preferredName && actions[preferredName]) return actions[preferredName];
  const firstName = Object.keys(actions)[0];
  return firstName ? actions[firstName] : null;
}

function materialList(material) {
  if (!material) return [];
  return Array.isArray(material) ? material : [material];
}

function prepareClone(scene) {
  const clone = SkeletonUtils.clone(scene);

  clone.traverse((child) => {
    child.frustumCulled = false;

    if (child.isMesh || child.isSkinnedMesh) {
      child.frustumCulled = false;
      child.renderOrder = 40;
      child.castShadow = true;
      child.receiveShadow = true;

      if (child.material) {
        const clonedMaterial = Array.isArray(child.material)
          ? child.material.map((mat) => mat.clone())
          : child.material.clone();

        child.material = clonedMaterial;
        materialList(child.material).forEach((mat) => {
          mat.side = DoubleSide;
          mat.depthTest = true;
          mat.depthWrite = mat.opacity < 0.995 || mat.transparent ? false : true;
          mat.transparent = mat.transparent || mat.opacity < 0.995;
          mat.opacity = mat.opacity ?? 1;
          if (mat.map) mat.map.colorSpace = SRGBColorSpace;
          if (mat.emissiveMap) mat.emissiveMap.colorSpace = SRGBColorSpace;
          if (mat.color) mat.userData.originalColor = mat.color.clone();
          if (mat.emissive) mat.userData.originalEmissive = mat.emissive.clone();
          mat.userData.originalOpacity = mat.opacity ?? 1;
          mat.userData.originalRoughness = mat.roughness ?? 0.7;
          mat.needsUpdate = true;
        });
      }
    }
  });

  return clone;
}

function axisRotation(axis = "z", flip = false) {
  const sign = flip ? -1 : 1;
  if (axis === "x") return [0, flip ? Math.PI : 0, 0];
  if (axis === "y") return [0, 0, -Math.PI / 2 * sign];
  return [0, Math.PI / 2 * sign, 0];
}

function getModelFit(clonedScene, fish) {
  clonedScene.updateMatrixWorld(true);
  const box = new Box3().setFromObject(clonedScene);
  const size = new Vector3();
  const center = new Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDimension = Math.max(size.x, size.y, size.z, 0.0001);
  const targetSize = fish.displaySize ?? 1;
  const visibilityBoost = fish.visibilityBoost ?? 1;
  const fitScale = fish.fitScale ?? (targetSize * visibilityBoost) / maxDimension;

  return {
    centerOffset: [-center.x, -center.y, -center.z],
    fitScale,
    size: [size.x, size.y, size.z]
  };
}

const HEALTH_PROFILE = {
  thriving: {
    speed: 1,
    radius: 1,
    bob: 1,
    tilt: 0,
    driftY: 0,
    desaturate: 0,
    brightness: 1,
    opacity: 1,
    halo: "#7dd3fc",
    aura: "#ffe992",
    ring: "#fff2a8",
    emissive: "#fdf1b4",
    emissiveStrength: 0.22
  },
  late: {
    speed: 0.9,
    radius: 0.88,
    bob: 0.9,
    tilt: 0.08,
    driftY: -0.04,
    desaturate: 0.14,
    brightness: 0.94,
    opacity: 1,
    halo: "#cde35e",
    aura: "#f7d778",
    ring: "#f6db8b",
    emissive: "#f7d778",
    emissiveStrength: 0.14
  },
  unwell: {
    speed: 0.72,
    radius: 0.54,
    bob: 0.62,
    tilt: 0.22,
    driftY: -0.16,
    desaturate: 0.34,
    brightness: 0.82,
    opacity: 0.98,
    halo: "#f59e0b",
    aura: "#fbbf24",
    ring: "#f59e0b",
    emissive: "#d9a441",
    emissiveStrength: 0.08
  },
  critical: {
    speed: 0.38,
    radius: 0.18,
    bob: 0.25,
    tilt: 0.58,
    driftY: -0.26,
    desaturate: 0.58,
    brightness: 0.66,
    opacity: 0.92,
    halo: "#ef4444",
    aura: "#fb7185",
    ring: "#f87171",
    emissive: "#7f1d1d",
    emissiveStrength: 0.06
  },
  dead: {
    speed: 0.06,
    radius: 0.02,
    bob: 0.04,
    tilt: 1.42,
    driftY: 1.34,
    desaturate: 0.82,
    brightness: 0.58,
    opacity: 0.78,
    halo: "#fca5a5",
    aura: "#cbd5e1",
    ring: "#fecaca",
    emissive: "#000000",
    emissiveStrength: 0
  }
};

function GlowAura({ active, color = "#ffe992", ring = "#fff2a8" }) {
  const group = useRef();

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    const pulse = 1 + Math.sin(t * 7) * 0.06;
    group.current.scale.setScalar(pulse);
    group.current.children.forEach((child, index) => {
      if (child.material) {
        child.material.opacity = active ? (index === 0 ? 0.18 : 0.42) : 0;
      }
    });
  });

  if (!active) return null;

  return (
    <group ref={group} renderOrder={55}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1.25, 64, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.18} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={[0, -0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 0.94, 96]} />
        <meshBasicMaterial color={ring} transparent opacity={0.42} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function DebugHalo({ selected, color = "#7dd3fc", critical = false }) {
  return (
    <group>
      <mesh position={[0, 0, -0.08]}>
        <sphereGeometry args={[selected ? 1.15 : 0.95, 48, 24]} />
        <meshBasicMaterial color={selected ? "#fff0a6" : color} transparent opacity={selected ? 0.11 : 0.055} depthWrite={false} />
      </mesh>
      {(selected || critical) && (
        <mesh position={[0, -0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.78, 80]} />
          <meshBasicMaterial color={critical ? color : "#fde68a"} transparent opacity={critical ? 0.7 : 0.72} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

export default function MedicineFish({
  med,
  fish,
  health,
  index = 0,
  home = [0, 0, 0],
  isBeingFed = false,
  isGlowing = false,
  isSelected = false,
  onClick,
  onPositionUpdate,
  movementMode = "specimen"
}) {
  const swimRoot = useRef();
  const modelRoot = useRef();
  const activeAction = useRef(null);

  const { scene, animations } = useGLTF(fish.modelPath);

  const clonedScene = useMemo(() => prepareClone(scene), [scene]);
  const fit = useMemo(() => getModelFit(clonedScene, fish), [clonedScene, fish]);
  const profileRotation = fish.profileRotation || axisRotation(fish.lengthAxis, fish.flipProfile);
  const healthProfile = HEALTH_PROFILE[health?.key || "thriving"];

  const { actions } = useAnimations(animations, swimRoot);

  useEffect(() => {
    const baseAction = getAction(actions, fish.animationName);
    if (!baseAction) return;

    baseAction.reset();
    baseAction.enabled = true;
    baseAction.setLoop(LoopRepeat, Infinity);
    baseAction.timeScale = (fish.animationSpeed || 1.15) * healthProfile.speed;
    baseAction.fadeIn(0.2).play();
    activeAction.current = baseAction;

    return () => {
      baseAction.fadeOut(0.2);
    };
  }, [actions, fish.animationName, fish.animationSpeed, healthProfile.speed]);

  useEffect(() => {
    if (!isBeingFed || !fish.feedingAnimationName || !actions[fish.feedingAnimationName]) return;

    const previous = activeAction.current;
    const feeding = actions[fish.feedingAnimationName];

    previous?.fadeOut(0.1);
    feeding.reset();
    feeding.enabled = true;
    feeding.clampWhenFinished = true;
    feeding.setLoop(LoopOnce, 1);
    feeding.fadeIn(0.1).play();

    const timeout = window.setTimeout(() => {
      feeding.fadeOut(0.18);
      const baseAction = getAction(actions, fish.animationName);
      if (baseAction) {
        baseAction.reset().setLoop(LoopRepeat, Infinity).fadeIn(0.18).play();
        baseAction.timeScale = (fish.animationSpeed || 1.15) * healthProfile.speed;
        activeAction.current = baseAction;
      }
    }, fish.feedingAnimationMs || 1000);

    return () => window.clearTimeout(timeout);
  }, [actions, fish.animationName, fish.feedingAnimationName, fish.feedingAnimationMs, isBeingFed, healthProfile.speed]);

  useEffect(() => {
    const gray = new Color("#9ca3af");
    const emissiveColor = new Color(healthProfile.emissive);

    clonedScene.traverse((child) => {
      if (!(child.isMesh || child.isSkinnedMesh) || !child.material) return;

      materialList(child.material).forEach((mat) => {
        if (mat.color && mat.userData.originalColor) {
          mat.color.copy(mat.userData.originalColor).lerp(gray, healthProfile.desaturate);
          mat.color.multiplyScalar(healthProfile.brightness);
        }
        if (mat.emissive) {
          if (mat.userData.originalEmissive) {
            mat.emissive.copy(mat.userData.originalEmissive).multiplyScalar(0.1);
          } else {
            mat.emissive.set("#000000");
          }
          mat.emissive.lerp(emissiveColor, healthProfile.emissiveStrength);
        }
        mat.opacity = Math.min(1, (mat.userData.originalOpacity ?? 1) * healthProfile.opacity);
        mat.transparent = mat.transparent || mat.opacity < 0.995;
        if ("roughness" in mat) {
          mat.roughness = Math.min(1, (mat.userData.originalRoughness ?? 0.7) + healthProfile.desaturate * 0.35);
        }
        mat.needsUpdate = true;
      });
    });
  }, [clonedScene, healthProfile]);

  useFrame(({ clock }) => {
    if (!swimRoot.current || !modelRoot.current) return;

    const t = clock.getElapsedTime();
    const phase = index * 1.73;
    let x = home[0];
    let y = home[1];
    let z = home[2];
    let yaw = fish.facingYaw ?? 0;

    if (health?.dead) {
      x += Math.sin(t * 0.12 + phase) * 0.06;
      y = 1.46;
      z += Math.cos(t * 0.18 + phase) * 0.05;
      yaw = Math.PI / 2;
    } else {
      if (movementMode === "hover") {
        y += Math.sin(t * (fish.swimSpeed || 0.65) * healthProfile.speed + phase) * ((fish.verticalBob || 0.15) * 0.55 * healthProfile.bob);
        z += Math.cos(t * 0.42 + phase) * 0.05 * healthProfile.radius;
      }

      if (movementMode === "swim") {
        const speed = (fish.swimSpeed || 0.65) * healthProfile.speed;
        const radius = (fish.swimRadius || 1.25) * healthProfile.radius;
        x += Math.sin(t * speed + phase) * radius;
        y += Math.sin(t * speed * 1.45 + phase) * ((fish.verticalBob || 0.15) * 1.15 * healthProfile.bob);
        z += Math.cos(t * speed * 0.88 + phase) * ((fish.depthRadius || 0.58) * healthProfile.radius);
        const movingRight = Math.cos(t * speed + phase) > 0;
        yaw = movingRight ? 0 : Math.PI;
      }

      y += healthProfile.driftY;
    }

    const size = fish.displaySize || 1;
    x = clamp(x, -4.28 + size * 0.26, 4.28 - size * 0.26);
    y = clamp(y, -1.55 + size * 0.22, 1.62 - size * 0.22);
    z = clamp(z, -1.55 + size * 0.18, 1.62 - size * 0.18);

    swimRoot.current.position.set(x, y, z);
    swimRoot.current.rotation.set(0, yaw, 0);

    modelRoot.current.rotation.set(
      profileRotation[0],
      profileRotation[1],
      profileRotation[2] + healthProfile.tilt
    );

    const selectedPulse = isSelected ? 1 + Math.sin(t * 5) * 0.035 : 1;
    const fedPulse = isBeingFed ? 1 + Math.sin(t * 12) * 0.07 : 1;
    const deadScale = health?.dead ? 0.96 : 1;
    swimRoot.current.scale.setScalar(selectedPulse * fedPulse * deadScale);

    onPositionUpdate?.(med.id, [x, y, z]);
  });

  const auraActive = isGlowing || (health?.key === "thriving" && isSelected);

  return (
    <group
      ref={swimRoot}
      renderOrder={40}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "default";
      }}
    >
      <DebugHalo selected={isSelected || isBeingFed || isGlowing} color={healthProfile.halo} critical={health?.key === "critical" || health?.dead} />
      <GlowAura active={auraActive} color={healthProfile.aura} ring={healthProfile.ring} />
      <group ref={modelRoot} rotation={profileRotation} scale={fit.fitScale} renderOrder={40}>
        <primitive object={clonedScene} position={fit.centerOffset} />
      </group>
    </group>
  );
}
