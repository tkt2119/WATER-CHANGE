import { fishCatalog } from "../data/fishCatalog";

export default function FishLibrary({ selectedFishId, onSelectFish }) {
  return (
    <section className="panel library-panel">
      <div className="panel-heading">
        <p className="eyebrow">Fish library</p>
        <h2>Choose the creature that carries the medication.</h2>
      </div>

      <div className="fish-grid">
        {fishCatalog.map((fish) => (
          <button
            key={fish.id}
            type="button"
            className={`fish-card ${selectedFishId === fish.id ? "active" : ""}`}
            onClick={() => onSelectFish(fish.id)}
          >
            <div className="fish-card-topline">
              <strong>{fish.name}</strong>
              <span>{fish.species}</span>
            </div>
            <p>{fish.personality}</p>
            <small>{fish.catchphrase}</small>
            <small className="sound-note">Sound: {fish.soundLabel || "soft bloop"}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
