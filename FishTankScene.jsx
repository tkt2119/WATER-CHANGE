import { Canvas } from "@react-three/fiber";
import { Environment, Html, OrbitControls } from "@react-three/drei";
import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import { getFishById } from "../data/fishCatalog";
import { getHealthState } from "../utils/time";
import MedicineFish from "./MedicineFish";
import PillDrop from "./PillDrop";
import TankEnvironment from "./TankEnvironment";
import FeedingSparkles from "./FeedingSparkles";

function TankLights() {
  return (
    <>
      <ambientLight intensity={1.45} color="#dff7ff" />
      <hemisphereLight skyColor="#b8f1ff" groundColor="#21160f" intensity={1.15} />
      <directionalLight position={[0, 2.8, 6.5]} intensity={2.25} color="#fff4cf" />
      <directionalLight position={[-4.5, 1.5, 4.2]} intensity={1.25} color="#7dd3fc" />
      <directionalLight position={[4.5, 1.2, 3.8]} intensity={0.85} color="#f7b267" />
      <pointLight position={[0, 0.4, 3.4]} intensity={1.85} distance={8} color="#e0fbff" />
      <pointLight position={[-3.8, -0.8, 2.6]} intensity={0.75} distance={6} color="#5eead4" />
      <pointLight position={[3.8, -0.9, 2.6]} intensity={0.72} distance={6} color="#facc15" />
      <spotLight position={[0, 4.8, 3.5]} angle={0.5} penumbra={0.9} intensity={2.2} color="#fff7d6" />
    </>
  );
}

function LoadingTank() {
  return (
    <Html center>
      <div className="loading-tank-card">
        Summoning the fish relics…
      </div>
    </Html>
  );
}

export default function FishTankScene({
  medications,
  now,
  selectedMedId,
  feedingMedId,
  glowingMedId,
  queuedFeedMedId,
  onFishClick,
  onFeedingComplete,
  movementMode = "specimen"
}) {
  const fishPositions = useRef(new Map());
  const [feedingPosition, setFeedingPosition] = useState(null);

  const homes = useMemo(() => {
    const count = Math.max(medications.length, 1);
    return medications.map((med, index) => {
      const fish = getFishById(med.fishId);
      const size = fish.displaySize || 1;
      const columns = Math.min(5, Math.max(1, count));
      const col = index % columns;
      const row = Math.floor(index / columns);
      const spread = Math.min(8.25, Math.max(2.6, columns * 1.62));
      let x = columns === 1 ? 0 : -spread / 2 + (spread / Math.max(columns - 1, 1)) * col;
      const yBands = [-0.9, 0.1, 1.02, -0.28];
      let y = yBands[row % yBands.length];
      const zBands = [0.75, -0.25, 1.15, -0.88];
      let z = zBands[index % zBands.length];

      x = Math.min(4.2 - size * 0.32, Math.max(-4.2 + size * 0.32, x));
      y = Math.min(1.55 - size * 0.24, Math.max(-1.48 + size * 0.24, y));
      z = Math.min(1.52 - size * 0.2, Math.max(-1.48 + size * 0.2, z));

      return [x, y, z];
    });
  }, [medications]);

  const handlePositionUpdate = useCallback((medId, position) => {
    fishPositions.current.set(medId, position);
    if (medId === feedingMedId) setFeedingPosition(position);
  }, [feedingMedId]);

  const feedingFallback = useMemo(() => {
    const index = medications.findIndex((med) => med.id === feedingMedId);
    return index >= 0 ? homes[index] : null;
  }, [feedingMedId, homes, medications]);

  const currentFeedingPosition = feedingPosition || feedingFallback;

  return (
    <div className="tank-shell">
      <Canvas
        camera={{ position: [0, 0.18, 9.7], fov: 40, near: 0.05, far: 90 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={["#061623"]} />
        <fog attach="fog" args={["#061623", 15.5, 26]} />
        <Suspense fallback={<LoadingTank />}>
          <TankLights />
          <TankEnvironment />

          {medications.map((med, index) => {
            const fish = getFishById(med.fishId);
            const health = getHealthState(med, now);
            return (
              <MedicineFish
                key={med.id}
                med={med}
                fish={fish}
                health={health}
                index={index}
                home={homes[index]}
                isBeingFed={feedingMedId === med.id}
                isGlowing={glowingMedId === med.id}
                isSelected={selectedMedId === med.id || queuedFeedMedId === med.id}
                onClick={() => onFishClick?.(med)}
                onPositionUpdate={handlePositionUpdate}
                movementMode={movementMode}
              />
            );
          })}

          {feedingMedId && currentFeedingPosition && (
            <>
              <PillDrop target={currentFeedingPosition} colors={medications.find((med) => med.id === feedingMedId)?.pillColors} onComplete={onFeedingComplete} />
              <FeedingSparkles position={currentFeedingPosition} />
            </>
          )}

          <Environment preset="warehouse" />
          <OrbitControls
            makeDefault
            enablePan={false}
            enableZoom
            enableRotate
            target={[0, 0.0, 0.15]}
            minDistance={5.8}
            maxDistance={16.0}
            minPolarAngle={Math.PI / 5.2}
            maxPolarAngle={Math.PI / 1.45}
            rotateSpeed={0.58}
            zoomSpeed={0.68}
          />
        </Suspense>
      </Canvas>

      <div className="movement-badge" aria-label="movement mode">
        {movementMode === "specimen" ? "Specimen mode" : movementMode === "hover" ? "Gentle hover mode" : "Soft swim mode"} · drag to rotate · scroll to zoom
      </div>

      <div className="profile-badge" aria-label="view mode">
        Showcase aquarium · health stages active
      </div>

      {medications.length === 0 && (
        <div className="empty-tank-message">
          <p>Pick a medication-fish pairing to populate the tank.</p>
          <span>The aquarium is waiting.</span>
        </div>
      )}
    </div>
  );
}
