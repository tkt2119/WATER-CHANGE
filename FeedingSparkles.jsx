import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending } from "three";

export default function FeedingSparkles({ position = [0, 0, 0] }) {
  const group = useRef();
  const dots = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        angle: (i / 18) * Math.PI * 2,
        radius: 0.1 + Math.random() * 0.55,
        speed: 1 + Math.random() * 1.6,
        size: 0.018 + Math.random() * 0.026
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    group.current.children.forEach((child, i) => {
      const dot = dots[i];
      const orbit = dot.radius + Math.sin(t * dot.speed + i) * 0.08;
      child.position.x = Math.cos(dot.angle + t * 1.4) * orbit;
      child.position.y = Math.sin(t * 2 + i) * 0.2;
      child.position.z = Math.sin(dot.angle + t * 1.4) * orbit;
    });
  });

  return (
    <group ref={group} position={position}>
      {dots.map((dot) => (
        <mesh key={dot.id}>
          <sphereGeometry args={[dot.size, 8, 8]} />
          <meshBasicMaterial color="#fff4b8" transparent opacity={0.75} blending={AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );
}
