import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Html, OrbitControls, useGLTF } from "@react-three/drei";
import { Suspense, useRef } from "react";
import { Clone } from "@react-three/drei";

function ShelfMaterial({ color = "#5a341d" }) {
  return <meshStandardMaterial color={color} roughness={0.78} metalness={0.06} />;
}

function ProceduralShelf() {
  return (
    <group position={[0, -0.95, 0]}>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[3.6, 0.18, 1.1]} />
        <ShelfMaterial color="#5a341d" />
      </mesh>
      <mesh position={[-1.55, -0.42, 0]}>
        <boxGeometry args={[0.22, 0.9, 1.0]} />
        <ShelfMaterial color="#3f2418" />
      </mesh>
      <mesh position={[1.55, -0.42, 0]}>
        <boxGeometry args={[0.22, 0.9, 1.0]} />
        <ShelfMaterial color="#3f2418" />
      </mesh>
      <mesh position={[0, 0.55, -0.42]}>
        <boxGeometry args={[3.35, 0.12, 0.12]} />
        <meshStandardMaterial color="#a66b2f" roughness={0.52} metalness={0.18} />
      </mesh>
      <mesh position={[0, -0.9, 0]}>
        <boxGeometry args={[3.9, 0.18, 1.2]} />
        <ShelfMaterial color="#2f1d15" />
      </mesh>
    </group>
  );
}

function CabinetModels() {
  const bottles = useGLTF("/models/cabinet/bottles.glb");
  const group = useRef();

  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.12) * 0.035;
  });

  return (
    <group ref={group}>
      <ProceduralShelf />
      <Clone object={bottles.scene} scale={2.1} position={[0.3, -0.62, 0.08]} rotation={[0, 0.1, 0]} />
    </group>
  );
}

function LoadingApothecary() {
  return (
    <Html center>
      <div className="loading-tank-card">Opening the apothecary shelf…</div>
    </Html>
  );
}

export default function ApothecaryScene() {
  return (
    <div className="apothecary-scene">
      <Canvas camera={{ position: [0, 0.95, 4.8], fov: 42, near: 0.05, far: 80 }} dpr={[1, 1.6]}>
        <color attach="background" args={["#100911"]} />
        <fog attach="fog" args={["#100911", 7, 13]} />
        <Suspense fallback={<LoadingApothecary />}>
          <ambientLight intensity={1.25} color="#ffe9bd" />
          <directionalLight position={[0, 4, 4]} intensity={2.1} color="#fff0c2" />
          <pointLight position={[-2.4, 1.4, 3]} intensity={1.2} color="#f59e0b" />
          <pointLight position={[2.4, 1.0, 2.6]} intensity={0.9} color="#67e8f9" />
          <CabinetModels />
          <Environment preset="warehouse" />
          <OrbitControls
            enablePan={false}
            enableZoom
            enableRotate
            minDistance={3.5}
            maxDistance={7}
            target={[0, 0.05, 0]}
            rotateSpeed={0.45}
            zoomSpeed={0.55}
          />
        </Suspense>
      </Canvas>
      <div className="apothecary-caption">Lightweight shelf · click bottles below for medication knowledge</div>
    </div>
  );
}

useGLTF.preload("/models/cabinet/bottles.glb");
