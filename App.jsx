import { useEffect, useMemo, useRef, useState } from "react";
import FishTankScene from "./components/FishTankScene";
import MedicationBuilder from "./components/MedicationBuilder";
import MedicationDock from "./components/MedicationDock";
import FishDetail from "./components/FishDetail";
import FishLibrary from "./components/FishLibrary";
import MedicineCabinet from "./components/MedicineCabinet";
import { fishCatalog, getFishById } from "./data/fishCatalog";
import { medicationPresets } from "./data/medicationPresets";
import { getHealthState, hoursToMs } from "./utils/time";
import { getMedicationPalette, getMedicationPaletteForName } from "./utils/medColors";
import {
  playCrunchSound,
  playFeedChime,
  playFishSound,
  playPillBottleSound,
  startAmbientSound,
  stopAmbientSound,
  unlockAudio
} from "./utils/audio";

const STORAGE_KEY = "medicine-aquarium-state-v16-pyjama-shark-bubble";

const starterMedications = [
  ...medicationPresets.slice(0, 3).map((preset, index) => ({
    id: `${preset.drugId || preset.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-starter-${index}`,
    drugId: preset.drugId || null,
    name: preset.name,
    intervalHours: preset.intervalHours,
    fishId: fishCatalog.some((fish) => fish.id === preset.fishId) ? preset.fishId : fishCatalog[index % fishCatalog.length].id,
    note: preset.note,
    colorKey: getMedicationPalette(index).id,
    pillColors: getMedicationPalette(index),
    nextDoseAt: Date.now() + index * 18 * 60 * 1000,
    deathCount: 0,
    revivalCount: 0
  })),
  {
    id: "pyjama-shark-bubble-starter",
    drugId: "albuterol",
    name: "Albuterol",
    brandNames: ["ProAir HFA", "Ventolin HFA"],
    category: "Respiratory medication",
    intervalHours: 6,
    fishId: "pyjama_shark",
    note: "The uploaded pyjama shark guardian uses the new big-bubble sound when selected or fed.",
    colorKey: getMedicationPalette(3).id,
    pillColors: getMedicationPalette(3),
    nextDoseAt: Date.now() + 54 * 60 * 1000,
    deathCount: 0,
    revivalCount: 0
  }
];

function sanitizeStoredState(state) {
  if (!state) return null;
  const validFishIds = new Set(fishCatalog.map((fish) => fish.id));
  const medications = Array.isArray(state.medications)
    ? state.medications
        .filter((med) => med && med.id && med.name)
        .map((med, index) => ({
          ...med,
          fishId: validFishIds.has(med.fishId)
            ? med.fishId
            : fishCatalog[index % fishCatalog.length].id,
          colorKey: med.colorKey || getMedicationPaletteForName(med.name).id,
          pillColors: med.pillColors || getMedicationPalette(med.colorKey || getMedicationPaletteForName(med.name).id),
          deathCount: med.deathCount || 0,
          revivalCount: med.revivalCount || 0
        }))
    : null;

  if (!medications?.length) return null;

  return {
    ...state,
    medications,
    selectedMedId: medications.some((med) => med.id === state.selectedMedId)
      ? state.selectedMedId
      : medications[0].id
  };
}

function loadStoredState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return sanitizeStoredState(JSON.parse(raw));
  } catch {
    return null;
  }
}

function getReplacementFishId(currentFishId) {
  const currentIndex = fishCatalog.findIndex((fish) => fish.id === currentFishId);
  if (currentIndex < 0) return fishCatalog[0]?.id || currentFishId;
  return fishCatalog[(currentIndex + 1) % fishCatalog.length]?.id || currentFishId;
}

function DeathModal({ medication, onClose, onReplace }) {
  if (!medication) return null;
  const fish = getFishById(medication.fishId);

  return (
    <div className="death-overlay" role="dialog" aria-modal="true" aria-labelledby="death-title">
      <div className="death-modal">
        <p className="eyebrow">Missed dosage consequence</p>
        <h2 id="death-title">THE FISH DIED.</h2>
        <p className="death-copy">
          You missed too many doses for <strong>{medication.name}</strong>. {fish.name} has drifted past the point of recovery.
        </p>
        <div className="death-card">
          <strong>{fish.name}</strong>
          <span>{fish.species}</span>
          <small>Choose a new guardian to begin the covenant again.</small>
        </div>
        <div className="death-actions">
          <button type="button" className="primary-button" onClick={() => onReplace(medication.id)}>
            Choose a new guardian
          </button>
          <button type="button" className="ghost-button" onClick={onClose}>
            I understand
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const stored = loadStoredState();
  const [medications, setMedications] = useState(stored?.medications || starterMedications);
  const [selectedMedId, setSelectedMedId] = useState(stored?.selectedMedId || starterMedications[0]?.id || null);
  const [feedingMedId, setFeedingMedId] = useState(null);
  const [queuedFeedMedId, setQueuedFeedMedId] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [movementMode, setMovementMode] = useState(stored?.movementMode || "swim");
  const [activePage, setActivePage] = useState(stored?.activePage || "aquarium");
  const [libraryFishId, setLibraryFishId] = useState("betta");
  const [ambientStarted, setAmbientStarted] = useState(false);
  const [glowingMedId, setGlowingMedId] = useState(null);
  const [deathModalMedId, setDeathModalMedId] = useState(null);
  const glowTimeoutRef = useRef(null);
  const bottleTimeoutRef = useRef(null);
  const ambientStartedRef = useRef(false);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000 * 20);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ medications, selectedMedId, movementMode, activePage })
    );
  }, [medications, selectedMedId, movementMode, activePage]);

  const selectedMedication = useMemo(
    () => medications.find((med) => med.id === selectedMedId) || null,
    [medications, selectedMedId]
  );

  const deathModalMedication = useMemo(
    () => medications.find((med) => med.id === deathModalMedId) || null,
    [medications, deathModalMedId]
  );

  useEffect(() => {
    const newlyDead = medications.find((med) => {
      const health = getHealthState(med, now);
      return health.dead && !med.deathAcknowledgedAt;
    });

    if (!newlyDead || deathModalMedId) return;

    setSelectedMedId(newlyDead.id);
    setActivePage("aquarium");
    setDeathModalMedId(newlyDead.id);
    setMedications((current) =>
      current.map((med) =>
        med.id === newlyDead.id
          ? {
              ...med,
              deathAcknowledgedAt: Date.now(),
              deathCount: (med.deathCount || 0) + 1
            }
          : med
      )
    );
  }, [medications, now, deathModalMedId]);

  useEffect(() => {
    function beginAmbient() {
      if (ambientStartedRef.current) return;
      ambientStartedRef.current = true;
      unlockAudio();
      startAmbientSound({ volume: 0.16 });
      setAmbientStarted(true);
    }

    window.addEventListener("pointerdown", beginAmbient, { once: true });
    window.addEventListener("touchstart", beginAmbient, { once: true, passive: true });
    window.addEventListener("keydown", beginAmbient, { once: true });

    return () => {
      window.removeEventListener("pointerdown", beginAmbient);
      window.removeEventListener("touchstart", beginAmbient);
      window.removeEventListener("keydown", beginAmbient);
      stopAmbientSound();
      if (bottleTimeoutRef.current) window.clearTimeout(bottleTimeoutRef.current);
    };
  }, []);

  function cycleMovementMode() {
    setMovementMode((mode) => {
      if (mode === "specimen") return "hover";
      if (mode === "hover") return "swim";
      return "specimen";
    });
  }

  function handleAddMedication(newMed) {
    unlockAudio();
    const safeFishId = fishCatalog.some((fish) => fish.id === newMed.fishId)
      ? newMed.fishId
      : fishCatalog[medications.length % fishCatalog.length].id;

    const palette = getMedicationPalette(newMed.colorKey || getMedicationPaletteForName(newMed.name).id);

    const medToAdd = {
      ...newMed,
      id: newMed.id || `${newMed.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      fishId: safeFishId,
      colorKey: palette.id,
      pillColors: palette,
      deathCount: 0,
      revivalCount: 0
    };

    setMedications((current) => [...current, medToAdd]);
    setSelectedMedId(medToAdd.id);
    setActivePage("aquarium");
    playFishSound(getFishById(medToAdd.fishId), { volume: 0.34 });
  }

  function handleSelectMedication(med) {
    unlockAudio();
    setSelectedMedId(med.id);
    playFishSound(getFishById(med.fishId), { volume: 0.38 });
  }

  function handleFeed(medId) {
    const med = medications.find((item) => item.id === medId);
    if (!med || queuedFeedMedId || feedingMedId) return;

    const health = getHealthState(med, now);
    if (health.dead) {
      setSelectedMedId(medId);
      setDeathModalMedId(medId);
      return;
    }

    unlockAudio();
    setSelectedMedId(medId);
    setQueuedFeedMedId(medId);
    playPillBottleSound({ volume: 0.54 });

    bottleTimeoutRef.current = window.setTimeout(() => {
      setQueuedFeedMedId(null);
      setFeedingMedId(medId);
      playFishSound(getFishById(med.fishId), { volume: 0.34 });
    }, 520);
  }

  function handleFeedingComplete() {
    if (!feedingMedId) return;

    setMedications((current) =>
      current.map((med) =>
        med.id === feedingMedId
          ? {
              ...med,
              lastFedAt: Date.now(),
              nextDoseAt: Date.now() + hoursToMs(med.intervalHours)
            }
          : med
      )
    );

    playCrunchSound({ volume: 0.72 });
    window.setTimeout(() => playFeedChime({ volume: 0.18 }), 220);
    setGlowingMedId(feedingMedId);
    if (glowTimeoutRef.current) window.clearTimeout(glowTimeoutRef.current);
    glowTimeoutRef.current = window.setTimeout(() => setGlowingMedId(null), 1000);

    setFeedingMedId(null);
    setNow(Date.now());
  }

  function handleRemoveMedication(medId) {
    setMedications((current) => current.filter((med) => med.id !== medId));
    if (selectedMedId === medId) setSelectedMedId(null);
    if (feedingMedId === medId) setFeedingMedId(null);
    if (queuedFeedMedId === medId) setQueuedFeedMedId(null);
    if (deathModalMedId === medId) setDeathModalMedId(null);
  }

  function handleReplaceGuardian(medId) {
    unlockAudio();
    setMedications((current) =>
      current.map((med) =>
        med.id === medId
          ? {
              ...med,
              fishId: getReplacementFishId(med.fishId),
              nextDoseAt: Date.now() + hoursToMs(med.intervalHours),
              lastFedAt: Date.now(),
              revivalCount: (med.revivalCount || 0) + 1,
              deathAcknowledgedAt: null
            }
          : med
      )
    );
    setDeathModalMedId(null);
    setSelectedMedId(medId);
    const refreshed = medications.find((med) => med.id === medId);
    const newFishId = refreshed ? getReplacementFishId(refreshed.fishId) : fishCatalog[0].id;
    playFishSound(getFishById(newFishId), { volume: 0.42 });
    setNow(Date.now());
  }

  function resetTank() {
    unlockAudio();
    setMedications(starterMedications.map((med, index) => ({
      ...med,
      nextDoseAt: Date.now() + index * 18 * 60 * 1000,
      deathCount: 0,
      revivalCount: 0,
      deathAcknowledgedAt: null
    })));
    setSelectedMedId(starterMedications[0]?.id || null);
    setFeedingMedId(null);
    setQueuedFeedMedId(null);
    setMovementMode("swim");
    setActivePage("aquarium");
    setDeathModalMedId(null);
  }

  return (
    <main className="app-shell clean-layout-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Illuminated dosing bestiary</p>
          <h1>Medicine Aquarium</h1>
          <p>
            Each medication becomes a living fish and a small covenant of care. The aquarium holds the ritual; the cabinet holds the medication knowledge.
          </p>
        </div>
        <div className="hero-actions">
          <div className={`ambient-pill ${ambientStarted ? "active" : "armed"}`}>
            Ambient water: {ambientStarted ? "playing" : "auto-starts on first click"}
          </div>
          <button type="button" className="ghost-button" onClick={cycleMovementMode}>
            Fish motion: {movementMode === "specimen" ? "still specimen" : movementMode === "hover" ? "gentle hover" : "soft swim"}
          </button>
          <button type="button" className="ghost-button" onClick={resetTank}>
            Reset altar
          </button>
        </div>
      </section>

      <nav className="page-tabs" aria-label="App pages">
        <button type="button" className={activePage === "aquarium" ? "active" : ""} onClick={() => setActivePage("aquarium")}>
          Aquarium
        </button>
        <button type="button" className={activePage === "cabinet" ? "active" : ""} onClick={() => setActivePage("cabinet")}>
          Medicine cabinet
        </button>
      </nav>

      {activePage === "aquarium" ? (
        <>
          <section className="tank-layout">
            <div className="tank-column">
              <FishTankScene
                medications={medications}
                now={now}
                selectedMedId={selectedMedId}
                feedingMedId={feedingMedId}
                queuedFeedMedId={queuedFeedMedId}
                glowingMedId={glowingMedId}
                onFishClick={handleSelectMedication}
                onFeedingComplete={handleFeedingComplete}
                movementMode={movementMode}
              />
            </div>

            <FishDetail
              medication={selectedMedication}
              now={now}
              onFeed={handleFeed}
              onClose={() => setSelectedMedId(null)}
            />
          </section>

          <section className="lower-layout">
            <MedicationBuilder onAddMedication={handleAddMedication} existingMedications={medications} />
            <MedicationDock
              medications={medications}
              now={now}
              selectedMedId={selectedMedId}
              queuedFeedMedId={queuedFeedMedId}
              onSelect={handleSelectMedication}
              onFeed={handleFeed}
              onRemove={handleRemoveMedication}
            />
          </section>

          <FishLibrary
            selectedFishId={libraryFishId}
            onSelectFish={(fishId) => {
              unlockAudio();
              setLibraryFishId(fishId);
              playFishSound(getFishById(fishId), { volume: 0.38 });
            }}
          />
        </>
      ) : (
        <MedicineCabinet
          medications={medications}
          onAddMedication={handleAddMedication}
          onSelectMedication={(med) => {
            handleSelectMedication(med);
            setActivePage("aquarium");
          }}
        />
      )}

      <footer className="footer-note">
        <p>
          Prototype only. This is a playful reminder interface, not medical advice. Keep following your prescription label or clinician instructions.
        </p>
        <p>
          Ambient aquarium audio starts after the first browser interaction. Bottle shake plays before the pill drops; crunch plays when the fish eats; the fish glows for one second. Miss enough intervals and the guardian fish can die.
        </p>
        <p>
          3D credits: “Bottles” by A9908244, CC BY 4.0. Fish model credits remain in the prototype source/assets notes.
        </p>
      </footer>

      <DeathModal
        medication={deathModalMedication}
        onClose={() => setDeathModalMedId(null)}
        onReplace={handleReplaceGuardian}
      />
    </main>
  );
}
