import { drugCatalog } from "./drugCatalog";

// One starter medication assigned to each uploaded GLB fish.
// These first ten are seeded from the visible top of the Merck drug-name list.
export const medicationPresets = drugCatalog.slice(0, 10).map((drug) => ({
  name: drug.genericName,
  intervalHours: drug.defaultIntervalHours,
  fishId: drug.defaultFishId,
  drugId: drug.id,
  note: drug.cabinetNote,
}));
