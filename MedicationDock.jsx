import { getFishById } from "../data/fishCatalog";
import { getDoseStatus, getHealthState } from "../utils/time";

export default function MedicationDock({ medications, now, selectedMedId, queuedFeedMedId, onSelect, onFeed, onRemove }) {
  if (medications.length === 0) {
    return (
      <section className="panel dock-panel">
        <div className="panel-heading">
          <p className="eyebrow">Tank residents</p>
          <h2>No fish yet.</h2>
        </div>
        <p className="muted">Add a medication and it will become a fish you can feed on schedule.</p>
      </section>
    );
  }

  return (
    <section className="panel dock-panel">
      <div className="panel-heading row-heading">
        <div>
          <p className="eyebrow">Tank residents</p>
          <h2>Medication list · {medications.length} fish</h2>
        </div>
      </div>

      <div className="med-list">
        {medications.map((med) => {
          const fish = getFishById(med.fishId);
          const status = getDoseStatus(med, now);
          const health = getHealthState(med, now);

          return (
            <article key={med.id} className={`med-card ${selectedMedId === med.id ? "active" : ""} ${health.dead ? "dead" : ""}`}>
              <button className="med-card-main" type="button" onClick={() => onSelect(med)}>
                <span className={`status-dot ${health.dead ? "dead" : status.isDue ? "due" : "waiting"}`} />
                <div>
                  <strong>{med.name}</strong>
                  <p>{fish.name} · every {med.intervalHours}h</p>
                  <small>{status.label} · {health.label} · next {status.nextDoseTime}</small>
                </div>
              </button>

              <div className="med-actions">
                <button type="button" className="feed-button" disabled={queuedFeedMedId === med.id || health.dead} onClick={() => onFeed(med.id)}>
                  {health.dead ? "Dead" : "Feed"}
                </button>
                <button type="button" className="ghost-button danger" onClick={() => onRemove(med.id)}>
                  Remove
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
