import { useMemo, useState } from "react";
import { medicationPresets } from "../data/medicationPresets";
import { drugCatalog, getDrugById, getDrugByName, drugMatchesQuery } from "../data/drugCatalog";
import { fishCatalog, getFishById } from "../data/fishCatalog";
import { getMedicationPalette, getMedicationPaletteForName } from "../utils/medColors";

function getStarterDrug() {
  return getDrugById(medicationPresets[0]?.drugId) || drugCatalog[0];
}

function sortDrugMatches(query) {
  const q = query.trim().toLowerCase();
  const matches = drugCatalog.filter((drug) => drugMatchesQuery(drug, query));

  if (!q) return matches.slice(0, 12);

  return matches.sort((a, b) => {
    const aGeneric = a.genericName.toLowerCase();
    const bGeneric = b.genericName.toLowerCase();
    const aBrand = a.brandNames.some((brand) => brand.toLowerCase().startsWith(q));
    const bBrand = b.brandNames.some((brand) => brand.toLowerCase().startsWith(q));

    const aScore = aGeneric === q ? 0 : aGeneric.startsWith(q) ? 1 : aBrand ? 2 : 3;
    const bScore = bGeneric === q ? 0 : bGeneric.startsWith(q) ? 1 : bBrand ? 2 : 3;
    return aScore - bScore || a.genericName.localeCompare(b.genericName);
  }).slice(0, 12);
}

export default function MedicationBuilder({ onAddMedication, existingMedications = [] }) {
  const starterDrug = getStarterDrug();
  const [name, setName] = useState(starterDrug?.genericName || medicationPresets[0]?.name || "Abacavir");
  const [intervalHours, setIntervalHours] = useState(starterDrug?.defaultIntervalHours || medicationPresets[0]?.intervalHours || 24);
  const [selectedDrugId, setSelectedDrugId] = useState(starterDrug?.id || null);
  const [fishId, setFishId] = useState(starterDrug?.defaultFishId || "betta");
  const [fishManuallyOverridden, setFishManuallyOverridden] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [colorKey, setColorKey] = useState(() => getMedicationPaletteForName(starterDrug?.genericName || "starter").id);

  const selectedDrug = useMemo(() => {
    return getDrugById(selectedDrugId) || getDrugByName(name);
  }, [name, selectedDrugId]);

  const assignedFish = useMemo(() => {
    return getFishById(selectedDrug?.defaultFishId || fishId);
  }, [selectedDrug, fishId]);

  const selectedFish = useMemo(() => getFishById(fishId), [fishId]);
  const drugMatches = useMemo(() => sortDrugMatches(name), [name]);

  function pickNextFish(currentId = fishId) {
    const currentIndex = fishCatalog.findIndex((fish) => fish.id === currentId);
    const nextIndex = currentIndex >= 0 ? currentIndex + 1 : existingMedications.length + 1;
    const nextFish = fishCatalog[nextIndex % fishCatalog.length];
    if (nextFish) {
      setFishId(nextFish.id);
      setFishManuallyOverridden(false);
    }
  }

  function surpriseFish() {
    const usedIds = new Set(existingMedications.map((med) => med.fishId));
    const unusedFish = fishCatalog.find((fish) => !usedIds.has(fish.id) && fish.id !== fishId);
    if (unusedFish) {
      setFishId(unusedFish.id);
      setFishManuallyOverridden(true);
      return;
    }
    const currentIndex = fishCatalog.findIndex((fish) => fish.id === fishId);
    const nextFish = fishCatalog[(currentIndex + 1) % fishCatalog.length];
    if (nextFish) {
      setFishId(nextFish.id);
      setFishManuallyOverridden(true);
    }
  }

  function applyDrug(drug, { forceAssignedFish = true } = {}) {
    if (!drug) return;
    setSelectedDrugId(drug.id);
    setName(drug.genericName);
    setIntervalHours(drug.defaultIntervalHours);
    setColorKey(getMedicationPaletteForName(drug.genericName).id);
    if (forceAssignedFish || !fishManuallyOverridden) {
      setFishId(drug.defaultFishId);
      setFishManuallyOverridden(false);
    }
    setSearchOpen(false);
  }

  function applyPreset(preset) {
    const drug = getDrugById(preset.drugId) || getDrugByName(preset.name);
    if (drug) {
      applyDrug(drug, { forceAssignedFish: true });
      return;
    }
    setSelectedDrugId(null);
    setName(preset.name);
    setIntervalHours(preset.intervalHours);
    setColorKey(getMedicationPaletteForName(preset.name).id);
    setFishId(preset.fishId);
    setFishManuallyOverridden(false);
    setSearchOpen(false);
  }

  function handleNameChange(value) {
    setName(value);
    setSearchOpen(true);

    const exactDrug = getDrugByName(value);
    if (exactDrug) {
      setSelectedDrugId(exactDrug.id);
      setIntervalHours(exactDrug.defaultIntervalHours);
      setColorKey(getMedicationPaletteForName(exactDrug.genericName).id);
      if (!fishManuallyOverridden) setFishId(exactDrug.defaultFishId);
    } else {
      setSelectedDrugId(null);
    }
  }

  function handleFishChoice(nextFishId) {
    setFishId(nextFishId);
    setFishManuallyOverridden(true);
  }

  function useAssignedFish() {
    if (!selectedDrug) return;
    setFishId(selectedDrug.defaultFishId);
    setFishManuallyOverridden(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const cleanName = name.trim();
    const hours = Number(intervalHours);
    const drug = selectedDrug || getDrugByName(cleanName);

    if (!cleanName || !Number.isFinite(hours) || hours <= 0) return;

    const finalFishId = fishManuallyOverridden ? fishId : (drug?.defaultFishId || fishId);
    const finalFish = getFishById(finalFishId);

    onAddMedication({
      id: `${(drug?.genericName || cleanName).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      drugId: drug?.id || null,
      name: drug?.genericName || cleanName,
      brandNames: drug?.brandNames || [],
      category: drug?.category || "Custom medication",
      intervalHours: hours,
      fishId: finalFishId,
      colorKey,
      pillColors: getMedicationPalette(colorKey),
      note: drug?.cabinetNote || `${finalFish.name} is now responsible for ${cleanName}.`,
      nextDoseAt: Date.now()
    });

    pickNextFish(finalFishId);
  }

  return (
    <section className="panel builder-panel">
      <div className="panel-heading">
        <p className="eyebrow">Medication setup</p>
        <h2>Type a medication, then choose its fish.</h2>
      </div>

      <div className="preset-row">
        {medicationPresets.slice(0, 5).map((preset) => (
          <button key={preset.name} type="button" onClick={() => applyPreset(preset)}>
            {preset.name}
          </button>
        ))}
      </div>

      <form className="builder-form" onSubmit={handleSubmit}>
        <label className="combo-label">
          Medication name
          <input
            value={name}
            onFocus={() => setSearchOpen(true)}
            onChange={(event) => handleNameChange(event.target.value)}
            placeholder="Type generic or brand name…"
            autoComplete="off"
          />
          {searchOpen && drugMatches.length > 0 && (
            <div className="combo-menu">
              {drugMatches.map((drug) => {
                const fish = getFishById(drug.defaultFishId);
                return (
                  <button key={drug.id} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => applyDrug(drug, { forceAssignedFish: true })}>
                    <strong>{drug.genericName}</strong>
                    <span>{drug.brandNames.slice(0, 3).join(", ") || drug.category}</span>
                    <small>Assigned guardian: {fish.name}</small>
                  </button>
                );
              })}
            </div>
          )}
        </label>

        <label>
          Dose interval, hours
          <input
            type="number"
            min="0.25"
            step="0.25"
            value={intervalHours}
            onChange={(event) => setIntervalHours(event.target.value)}
          />
        </label>

        <label>
          Fish guardian
          <select value={fishId} onChange={(event) => handleFishChoice(event.target.value)}>
            {fishCatalog.map((fish) => (
              <option key={fish.id} value={fish.id}>
                {fish.name} · {fish.wildLengthCm} cm-ish
              </option>
            ))}
          </select>
        </label>

        {selectedDrug && (
          <div className="assigned-fish-card">
            <strong>{selectedDrug.genericName} is assigned to {assignedFish.name}</strong>
            <span>{assignedFish.species} · wild-inspired scale: {assignedFish.wildLengthCm} cm reference</span>
            {fishManuallyOverridden ? (
              <button type="button" onClick={useAssignedFish}>Use assigned guardian</button>
            ) : (
              <small>Choosing this medication from the dropdown will automatically use its assigned fish.</small>
            )}
          </div>
        )}

        <div className="fish-picker-mini" aria-label="Choose a medication fish guardian">
          {fishCatalog.map((fish) => {
            const alreadyUsed = existingMedications.some((med) => med.fishId === fish.id);
            return (
              <button
                key={fish.id}
                type="button"
                className={`fish-chip ${fish.id === fishId ? "active" : ""}`}
                onClick={() => handleFishChoice(fish.id)}
                title={fish.personality}
              >
                <span>{fish.name}</span>
                <small>{alreadyUsed ? "already swimming" : `${fish.species} · ${fish.wildLengthCm} cm-ish`}</small>
              </button>
            );
          })}
        </div>

        <div className="selected-fish-summary">
          <strong>{selectedFish.name}</strong>
          <p>{selectedDrug ? `${selectedDrug.genericName} · ${selectedDrug.brandNames.slice(0, 2).join(", ")}` : selectedFish.medicineVibe}</p>
          <small>{selectedFish.scaleBasis}</small>
        </div>

        <button className="ghost-button full-width-button" type="button" onClick={surpriseFish}>
          Surprise me with a different fish
        </button>

        <button className="primary-button" type="submit">
          Add fish to tank
        </button>
      </form>
    </section>
  );
}
