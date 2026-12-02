import { getFishById } from "../data/fishCatalog";
import { getDrugById } from "../data/drugCatalog";
import { getMedicationKnowledge } from "../data/medicationKnowledge";
import { getDoseStatus, getHealthState } from "../utils/time";

function MiniList({ items = [] }) {
  return (
    <ul className="mini-safety-list">
      {items.slice(0, 3).map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function FishDetail({ medication, now, onFeed, onClose }) {
  if (!medication) {
    return (
      <section className="panel detail-panel calm-detail">
        <p className="eyebrow">Covenant card</p>
        <h2>Click a fish in the tank.</h2>
        <p className="muted">The card will show clinical timing, creature temperament, the care vow, health state, and a small safety drawer.</p>
      </section>
    );
  }

  const fish = getFishById(medication.fishId);
  const status = getDoseStatus(medication, now);
  const health = getHealthState(medication, now);
  const drug = medication.drugId ? getDrugById(medication.drugId) : null;
  const knowledge = getMedicationKnowledge(medication.drugId, medication.name);

  return (
    <section className={`panel detail-panel covenant-card health-${health.key}`}>
      <div className="detail-topline">
        <div>
          <p className="eyebrow">Covenant card</p>
          <h2>{medication.name}</h2>
          <span>{fish.name} · {fish.species}</span>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close selected fish">
          ×
        </button>
      </div>

      <div className="vow-card">
        <span>Ritual vow</span>
        <p>“{knowledge.ritualVow || fish.catchphrase}”</p>
      </div>

      <div className={`health-banner ${health.key}`}>
        <strong>{health.label}</strong>
        <span>{health.warning}</span>
      </div>

      <div className="covenant-layers">
        <section>
          <h3>Clinical</h3>
          <dl className="detail-list">
            <div>
              <dt>Medication</dt>
              <dd>{medication.name}</dd>
            </div>
            <div>
              <dt>Interval</dt>
              <dd>Every {medication.intervalHours} hours</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{status.label}</dd>
            </div>
            <div>
              <dt>Next dose</dt>
              <dd>{status.nextDoseTime}</dd>
            </div>
            <div>
              <dt>Health stage</dt>
              <dd>{health.label}</dd>
            </div>
            <div>
              <dt>Lives lost</dt>
              <dd>{medication.deathCount || 0}</dd>
            </div>
          </dl>
        </section>

        <section>
          <h3>Creature</h3>
          <p className="detail-copy">{fish.personality}</p>
          <dl className="detail-list compact">
            <div>
              <dt>Sound</dt>
              <dd>{fish.soundLabel || "soft bloop"}</dd>
            </div>
            <div>
              <dt>Snack</dt>
              <dd>{fish.favoriteSnack}</dd>
            </div>
            <div>
              <dt>Resurrections</dt>
              <dd>{medication.revivalCount || 0}</dd>
            </div>
          </dl>
        </section>

        <details className="safety-drawer">
          <summary>Safety drawer</summary>
          <p>{knowledge.overview}</p>
          <div className="safety-grid">
            <div>
              <strong>Common</strong>
              <MiniList items={knowledge.commonSideEffects} />
            </div>
            <div>
              <strong>Watch for</strong>
              <MiniList items={knowledge.seriousWarnings} />
            </div>
          </div>
          <p className="source-line">
            Source: <a href={knowledge.sourceUrl} target="_blank" rel="noreferrer">{knowledge.sourceLabel}</a>
          </p>
        </details>
      </div>

      {health.dead && (
        <p className="tiny-warning high-warning">
          This guardian has died from missed doses. Use the modal to start again with a new fish.
        </p>
      )}
      {fish.licenseNote && <p className="tiny-warning">{fish.licenseNote}</p>}
      {fish.performanceNote && <p className="tiny-warning">{fish.performanceNote}</p>}

      <div className="detail-actions">
        <button type="button" className="primary-button" disabled={health.dead} onClick={() => onFeed(medication.id)}>
          {health.dead ? "Guardian lost" : `I took it — feed ${fish.name.split(" ")[0]}`}
        </button>
      </div>
    </section>
  );
}
