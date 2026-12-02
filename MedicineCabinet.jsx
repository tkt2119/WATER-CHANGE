import { useMemo, useState } from "react";
import { drugCatalog, drugMatchesQuery, MERCK_SOURCE } from "../data/drugCatalog";
import { getFishById } from "../data/fishCatalog";
import { getMedicationKnowledge } from "../data/medicationKnowledge";
import { getMedicationPaletteForName } from "../utils/medColors";
import ApothecaryScene from "./ApothecaryScene";

function InfoList({ title, items = [] }) {
  return (
    <div className="cabinet-info-box">
      <strong>{title}</strong>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Bottle({ drug, active, assigned, onClick }) {
  const knowledge = getMedicationKnowledge(drug.id, drug.genericName);

  return (
    <button
      type="button"
      className={`pill-bottle knowledge-bottle ${active ? "active" : ""}`}
      onClick={onClick}
    >
      <div className="bottle-cap" />
      <div className="bottle-body">
        <div className="bottle-label">
          <strong>{drug.genericName}</strong>
          <span>{drug.brandNames.slice(0, 2).join(", ") || drug.category}</span>
        </div>
        <small>{assigned ? "in aquarium" : knowledge.usedFor?.slice(0, 2).join(" · ") || drug.category}</small>
      </div>
    </button>
  );
}

export default function MedicineCabinet({ medications = [], onAddMedication, onSelectMedication }) {
  const [query, setQuery] = useState("");
  const [selectedDrugId, setSelectedDrugId] = useState(drugCatalog[0]?.id || null);

  const filtered = useMemo(
    () => drugCatalog.filter((drug) => drugMatchesQuery(drug, query)),
    [query]
  );

  const selectedDrug = drugCatalog.find((drug) => drug.id === selectedDrugId) || filtered[0] || drugCatalog[0];
  const assignedMedication = selectedDrug
    ? medications.find((med) => med.drugId === selectedDrug.id || med.name.toLowerCase() === selectedDrug.genericName.toLowerCase())
    : null;
  const fish = selectedDrug ? getFishById(selectedDrug.defaultFishId) : null;
  const knowledge = selectedDrug ? getMedicationKnowledge(selectedDrug.id, selectedDrug.genericName) : null;

  function addSelectedDrug() {
    if (!selectedDrug || assignedMedication) {
      if (assignedMedication) onSelectMedication?.(assignedMedication);
      return;
    }

    const palette = getMedicationPaletteForName(selectedDrug.genericName);

    onAddMedication?.({
      id: `${selectedDrug.id}-${Date.now()}`,
      drugId: selectedDrug.id,
      name: selectedDrug.genericName,
      intervalHours: selectedDrug.defaultIntervalHours,
      fishId: selectedDrug.defaultFishId,
      note: knowledge?.ritualVow || selectedDrug.cabinetNote,
      brandNames: selectedDrug.brandNames,
      category: selectedDrug.category,
      colorKey: palette.id,
      pillColors: palette,
      nextDoseAt: Date.now(),
    });
  }

  return (
    <section className="cabinet-page ritual-cabinet-page">
      <div className="cabinet-hero panel">
        <div>
          <p className="eyebrow">Medicine cabinet</p>
          <h2>Apothecary shelf, label knowledge, and safety drawers.</h2>
          <p>
            The cabinet is the sober layer: names, uses, common effects, warnings, interactions, sources, and the button that consecrates a bottle into the aquarium.
          </p>
        </div>
        <div className="source-card">
          <strong>Data note</strong>
          <span>{MERCK_SOURCE.label}</span>
          <small>Medication education is a small starter layer from public health-style sources, not a complete label database.</small>
        </div>
      </div>

      <ApothecaryScene />

      <div className="cabinet-grid-layout knowledge-cabinet-layout">
        <section className="panel cabinet-browser">
          <div className="panel-heading row-heading">
            <div>
              <p className="eyebrow">Bottle shelf</p>
              <h2>Search medications</h2>
            </div>
            <span className="count-pill">{filtered.length} bottles</span>
          </div>

          <label className="cabinet-search-label">
            Type a generic or brand name
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try acetaminophen, Tylenol, Lipitor…"
            />
          </label>

          <div className="bottle-shelf">
            {filtered.map((drug) => {
              const assigned = medications.some((med) => med.drugId === drug.id || med.name.toLowerCase() === drug.genericName.toLowerCase());
              return (
                <Bottle
                  key={drug.id}
                  drug={drug}
                  active={selectedDrug?.id === drug.id}
                  assigned={assigned}
                  onClick={() => setSelectedDrugId(drug.id)}
                />
              );
            })}
          </div>
        </section>

        <aside className="panel bottle-detail-panel medication-knowledge-panel">
          {selectedDrug && knowledge ? (
            <>
              <p className="eyebrow">Medication card</p>
              <h2>{selectedDrug.genericName}</h2>
              <div className="cabinet-tags">
                <span>{selectedDrug.category}</span>
                <span>{selectedDrug.brandNames.join(", ") || "Generic"}</span>
                <span>Reminder: every {selectedDrug.defaultIntervalHours}h placeholder</span>
              </div>

              <p className="med-overview">{knowledge.overview}</p>

              <div className="knowledge-grid">
                <InfoList title="Used for" items={knowledge.usedFor} />
                <InfoList title="Common side effects" items={knowledge.commonSideEffects} />
                <InfoList title="Important warnings" items={knowledge.seriousWarnings} />
                <InfoList title="Interaction notes" items={knowledge.interactionNotes} />
              </div>

              <div className="vow-card cabinet-vow">
                <span>Ritual line</span>
                <p>“{knowledge.ritualVow}”</p>
              </div>

              <dl className="detail-list cabinet-detail-list">
                <div>
                  <dt>Source</dt>
                  <dd><a href={knowledge.sourceUrl} target="_blank" rel="noreferrer">{knowledge.sourceLabel}</a></dd>
                </div>
                <div>
                  <dt>Assigned guardian</dt>
                  <dd>{fish?.name || "—"} <small className="muted">(shown after adding to tank)</small></dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>{assignedMedication ? "Already swimming" : "Cabinet only"}</dd>
                </div>
                <div>
                  <dt>Safety note</dt>
                  <dd>Verify against the prescription label or pharmacist.</dd>
                </div>
              </dl>

              <button type="button" className="primary-button full-width-button" onClick={addSelectedDrug}>
                {assignedMedication ? "Open this fish in aquarium" : "Consecrate this bottle to the aquarium"}
              </button>
            </>
          ) : (
            <p className="muted">Select a bottle to see its card.</p>
          )}
        </aside>
      </div>
    </section>
  );
}
