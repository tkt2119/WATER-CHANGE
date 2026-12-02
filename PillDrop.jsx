import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3 } from "three";

export default function PillDrop({ target = [0, 0, 0], colors, onComplete }) {
  const pill = useRef();
  const progress = useRef(0);
  const done = useRef(false);

  const start = useMemo(() => new Vector3(target[0] - 0.15, 2.3, target[2] + 0.1), [target]);
  const end = useMemo(() => new Vector3(target[0], target[1] + 0.18, target[2]), [target]);

  useFrame((_, delta) => {
    if (!pill.current || done.current) return;

    progress.current += delta / 1.15;
    const p = Math.min(progress.current, 1);
    const eased = 1 - Math.pow(1 - p, 3);

    pill.current.position.lerpVectors(start, end, eased);
    pill.current.rotation.x += delta * 7;
    pill.current.rotation.z += delta * 11;

    if (p >= 1) {
      done.current = true;
      onComplete?.();
    }
  });

  return (
    <group ref={pill}>
      <mesh position={[0, 0.08, 0]}>
        <capsuleGeometry args={[0.065, 0.16, 10, 18]} />
        <meshStandardMaterial color={colors?.primary || "#ffec99"} roughness={0.22} metalness={0.04} />
      </mesh>
      <mesh position={[0, -0.08, 0]}>
        <capsuleGeometry args={[0.065, 0.16, 10, 18]} />
        <meshStandardMaterial color={colors?.secondary || "#ff7aa8"} roughness={0.25} metalness={0.03} />
      </mesh>
      <pointLight intensity={0.9} distance={1.6} color={colors?.glow || "#ffd6e6"} />
    </group>
  );
}
