import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, useGLTF } from "@react-three/drei";
import { AdditiveBlending, DoubleSide } from "three";
import { tankConfig } from "../data/tankConfig";

const TANK = {
  width: 9.9,
  height: 4.9,
  depth: 4.5,
  halfWidth: 4.95,
  frontZ: 2.15,
  backZ: -2.15,
  floorY: -2.08,
  roofY: 2.22
};

function OptionalTankModel() {
  const { scene } = useGLTF(tankConfig.externalTankPath);
  if (!tankConfig.useExternalTankModel) return null;
  return <primitive object={scene} scale={1.4} position={[0, -1.25, 0]} />;
}

function GlassMaterial({ opacity = 0.08 }) {
  return (
    <meshPhysicalMaterial
      color="#bdefff"
      transparent
      opacity={opacity}
      roughness={0.02}
      metalness={0}
      transmission={0.42}
      side={DoubleSide}
      depthWrite={false}
    />
  );
}

function MetalMaterial({ color = "#c59b55", metalness = 0.38, roughness = 0.32 }) {
  return <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />;
}

function ShowcaseBackWall() {
  return (
    <group position={[0, 0, TANK.backZ - 0.05]} renderOrder={-50}>
      <mesh>
        <planeGeometry args={[TANK.width, TANK.height]} />
        <meshBasicMaterial color="#061623" side={DoubleSide} />
      </mesh>

      {/* Big soft museum-aquarium glow behind the fish. */}
      <mesh position={[0, 0.18, 0.02]} scale={[2.6, 1.25, 1]}>
        <circleGeometry args={[1.35, 96]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.13} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.18, 0.03]} scale={[3.15, 1.48, 1]}>
        <ringGeometry args={[0.9, 0.96, 128]} />
        <meshBasicMaterial color="#fde68a" transparent opacity={0.16} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
      </mesh>

      {/* Subtle side window glow, not bars. */}
      {[-3.95, 3.95].map((x, index) => (
        <mesh key={x} position={[x, 0.2, 0.025]} scale={[0.55, 1.72, 1]}>
          <circleGeometry args={[0.72, 64]} />
          <meshBasicMaterial color={index ? "#2dd4bf" : "#fbbf24"} transparent opacity={0.055} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function MinimalGlassTank() {
  const x = TANK.halfWidth;
  const front = TANK.frontZ;
  const back = TANK.backZ;

  return (
    <group>
      <ShowcaseBackWall />

      {/* Back and sides only. The front is optically open so the GLBs stay crisp. */}
      <mesh position={[0, 0, back]} renderOrder={-20}>
        <boxGeometry args={[TANK.width, TANK.height, 0.035]} />
        <GlassMaterial opacity={0.10} />
      </mesh>
      <mesh position={[-x, 0, 0]} renderOrder={-20}>
        <boxGeometry args={[0.035, TANK.height, TANK.depth]} />
        <GlassMaterial opacity={0.075} />
      </mesh>
      <mesh position={[x, 0, 0]} renderOrder={-20}>
        <boxGeometry args={[0.035, TANK.height, TANK.depth]} />
        <GlassMaterial opacity={0.075} />
      </mesh>

      {/* Thin display-case edges. No cage bars. */}
      {[-x, x].map((cx) => (
        <group key={`corner-${cx}`} position={[cx, 0, front]}>
          <mesh>
            <boxGeometry args={[0.075, TANK.height + 0.14, 0.09]} />
            <MetalMaterial color="#caa45a" />
          </mesh>
        </group>
      ))}
      {[TANK.floorY, TANK.roofY].map((cy) => (
        <mesh key={`front-edge-${cy}`} position={[0, cy, front]} renderOrder={5}>
          <boxGeometry args={[TANK.width + 0.12, 0.075, 0.09]} />
          <MetalMaterial color="#d7b362" />
        </mesh>
      ))}

      {/* Depth rails live at the far sides only. */}
      {[-x, x].map((cx) => (
        <group key={`depth-${cx}`}>
          {[TANK.floorY, TANK.roofY].map((cy) => (
            <mesh key={`${cx}-${cy}`} position={[cx, cy, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.028, TANK.depth, 16]} />
              <MetalMaterial color="#9b6b32" metalness={0.28} roughness={0.42} />
            </mesh>
          ))}
        </group>
      ))}

      <mesh position={[0, TANK.floorY - 0.04, 0]} receiveShadow>
        <boxGeometry args={[TANK.width, 0.12, TANK.depth]} />
        <meshStandardMaterial color="#2b231c" roughness={0.92} />
      </mesh>
    </group>
  );
}

function SandBed() {
  return (
    <group>
      <mesh position={[0, TANK.floorY + 0.045, 0]} receiveShadow>
        <boxGeometry args={[TANK.width * 0.94, 0.07, TANK.depth * 0.88]} />
        <meshStandardMaterial color="#9c7b4c" roughness={0.93} metalness={0.02} />
      </mesh>
      <mesh position={[0, TANK.floorY + 0.095, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[TANK.width * 0.88, TANK.depth * 0.78, 24, 10]} />
        <meshStandardMaterial color="#c49a62" roughness={0.86} transparent opacity={0.72} />
      </mesh>
    </group>
  );
}

function Pebbles() {
  const pebbles = useMemo(() => {
    const palette = ["#4b3521", "#73512e", "#b68a45", "#d8ba6a", "#2d3f36", "#5c6f6a"];
    return Array.from({ length: 130 }, (_, i) => {
      const side = i % 3 === 0 ? -1 : i % 3 === 1 ? 1 : 0;
      const edgeBias = side === 0 ? Math.random() * 2.1 - 1.05 : side * (2.15 + Math.random() * 2.1);
      return {
        id: i,
        x: edgeBias,
        z: -1.85 + Math.random() * 3.7,
        s: 0.025 + Math.random() * 0.07,
        y: TANK.floorY + 0.13 + Math.random() * 0.06,
        color: palette[i % palette.length]
      };
    });
  }, []);

  return (
    <group>
      {pebbles.map((p) => (
        <mesh key={p.id} position={[p.x, p.y, p.z]} scale={[1.25, 0.55, 0.9]}>
          <sphereGeometry args={[p.s, 8, 8]} />
          <meshStandardMaterial color={p.color} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function PlantCluster({ x, z, height = 1, count = 7, paletteOffset = 0 }) {
  const greens = ["#1f3d31", "#2f6440", "#47703e", "#6d7f3e", "#2f6a70", "#6fa152"];

  return (
    <Float speed={0.85 + Math.abs(x) * 0.03} rotationIntensity={0.08} floatIntensity={0.06}>
      <group position={[x, TANK.floorY + 0.08, z]}>
        {Array.from({ length: count }).map((_, blade) => (
          <mesh
            key={blade}
            position={[
              Math.sin(blade * 1.7) * 0.13,
              0.32 + blade * 0.08 * height,
              Math.cos(blade * 1.2) * 0.07
            ]}
            rotation={[0.14 + blade * 0.035, Math.sin(blade) * 0.18, blade * 0.16 - 0.34]}
          >
            <capsuleGeometry args={[0.02 + (blade % 3) * 0.004, (0.64 + blade * 0.15) * height, 6, 10]} />
            <meshStandardMaterial color={greens[(blade + paletteOffset) % greens.length]} roughness={0.68} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

function AquascapeEdges() {
  return (
    <group renderOrder={1}>
      {/* Objects sit at the edges/floor, leaving the center for fish models. */}
      <PlantCluster x={-4.2} z={-1.62} height={1.15} count={8} paletteOffset={0} />
      <PlantCluster x={-3.45} z={0.98} height={0.92} count={7} paletteOffset={2} />
      <PlantCluster x={-2.75} z={1.75} height={0.72} count={5} paletteOffset={1} />
      <PlantCluster x={3.95} z={-1.45} height={1.18} count={8} paletteOffset={3} />
      <PlantCluster x={3.18} z={0.88} height={0.88} count={6} paletteOffset={4} />
      <PlantCluster x={2.45} z={1.68} height={0.68} count={5} paletteOffset={5} />

      {/* Low objects only. */}
      <group position={[-1.55, TANK.floorY + 0.2, -1.65]} rotation={[0.15, -0.55, 0.08]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.26, 0.58, 24, 1, true]} />
          <meshStandardMaterial color="#a96b38" roughness={0.84} metalness={0.02} side={DoubleSide} />
        </mesh>
        <mesh position={[0.33, 0.02, 0.06]} rotation={[0, 0, 0.8]}>
          <torusGeometry args={[0.105, 0.022, 12, 32]} />
          <meshStandardMaterial color="#b8793f" roughness={0.84} />
        </mesh>
      </group>

      <group position={[1.35, TANK.floorY + 0.2, -1.72]} rotation={[0, 0.28, 0]}>
        <mesh position={[0, 0.11, 0]}>
          <boxGeometry args={[0.5, 0.2, 0.32]} />
          <meshStandardMaterial color="#6b3f1d" roughness={0.75} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.52, 24, 1, false, 0, Math.PI]} />
          <MetalMaterial color="#b98534" metalness={0.42} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.12, 0.17]}>
          <boxGeometry args={[0.105, 0.085, 0.03]} />
          <MetalMaterial color="#f1ca64" metalness={0.52} roughness={0.26} />
        </mesh>
      </group>

      {[-3.15, -2.25, 2.45, 3.5].map((x, idx) => (
        <group key={`coral-${x}`} position={[x, TANK.floorY + 0.18, idx % 2 ? -1.2 : 1.26]}>
          {[0, 1, 2, 3].map((branch) => (
            <mesh
              key={branch}
              position={[Math.sin(branch * 1.3) * 0.11, 0.14 + branch * 0.045, Math.cos(branch * 0.9) * 0.07]}
              rotation={[0.1, 0, -0.42 + branch * 0.22]}
            >
              <capsuleGeometry args={[0.022, 0.34 + branch * 0.045, 7, 10]} />
              <meshStandardMaterial color={idx % 2 ? "#d98b4d" : "#8bd3dd"} roughness={0.72} metalness={0.03} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Bubbles() {
  const group = useRef();
  const bubbles = useMemo(() => {
    return Array.from({ length: 82 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return {
        id: i,
        x: side * (3.35 + Math.random() * 1.2),
        z: -1.75 + Math.random() * 3.4,
        size: 0.012 + Math.random() * 0.045,
        speed: 0.16 + Math.random() * 0.42,
        offset: Math.random() * 10
      };
    });
  }, []);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    group.current.children.forEach((child, i) => {
      const bubble = bubbles[i];
      child.position.y = TANK.floorY + 0.2 + ((t * bubble.speed + bubble.offset) % 4.05);
      child.position.x = bubble.x + Math.sin(t * 0.85 + bubble.offset) * 0.045;
    });
  });

  return (
    <group ref={group} renderOrder={2}>
      {bubbles.map((bubble) => (
        <mesh key={bubble.id} position={[bubble.x, TANK.floorY + 0.2, bubble.z]}>
          <sphereGeometry args={[bubble.size, 12, 12]} />
          <meshBasicMaterial color="#dffaff" transparent opacity={0.3} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function GoldDust() {
  const group = useRef();
  const motes = useMemo(() => {
    return Array.from({ length: 46 }, (_, i) => ({
      id: i,
      x: -4.0 + Math.random() * 8.0,
      y: -1.2 + Math.random() * 3.0,
      z: -1.55 + Math.random() * 3.1,
      size: 0.006 + Math.random() * 0.018,
      speed: 0.12 + Math.random() * 0.22,
      offset: Math.random() * 20
    }));
  }, []);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    group.current.children.forEach((child, i) => {
      const mote = motes[i];
      child.position.y = mote.y + Math.sin(t * mote.speed + mote.offset) * 0.2;
      child.position.x = mote.x + Math.cos(t * mote.speed * 0.8 + mote.offset) * 0.05;
    });
  });

  return (
    <group ref={group} renderOrder={3}>
      {motes.map((mote) => (
        <mesh key={mote.id} position={[mote.x, mote.y, mote.z]}>
          <sphereGeometry args={[mote.size, 8, 8]} />
          <meshBasicMaterial color="#f8d879" transparent opacity={0.38} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function CausticLightRays() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.z = Math.sin(t * 0.06) * 0.025;
    ref.current.position.x = Math.sin(t * 0.05) * 0.12;
  });

  return (
    <group ref={ref} renderOrder={-2}>
      {[-3.0, -1.65, -0.3, 1.05, 2.4, 3.55].map((x, idx) => (
        <mesh key={x} position={[x, 0.1, -1.65 + idx * 0.04]} rotation={[0, 0, -0.2 + idx * 0.075]}>
          <planeGeometry args={[0.34, 4.2]} />
          <meshBasicMaterial color="#9be7ff" transparent opacity={0.035} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

function WaterGlow() {
  return (
    <group renderOrder={-10}>
      <mesh position={[0, 0.0, -1.55]}>
        <planeGeometry args={[8.9, 4.1]} />
        <meshBasicMaterial color="#0f4e6d" transparent opacity={0.18} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
      </mesh>
      <mesh position={[0, -0.1, -0.35]}>
        <planeGeometry args={[8.25, 3.45]} />
        <meshBasicMaterial color="#37d6d0" transparent opacity={0.035} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
      </mesh>
    </group>
  );
}

export default function TankEnvironment() {
  return (
    <group>
      {tankConfig.useExternalTankModel ? <OptionalTankModel /> : <MinimalGlassTank />}
      <WaterGlow />
      <CausticLightRays />
      <SandBed />
      <Pebbles />
      <AquascapeEdges />
      <Bubbles />
      <GoldDust />
    </group>
  );
}
