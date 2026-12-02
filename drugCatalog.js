// Starter medication index for the prototype.
// Source note: the first assignments are seeded from the visible top of the
// Merck Manual Professional "Drug Names, Generic and Brand" page. The app does
// not bundle a full copy of Merck/Elsevier's database; it only carries a small
// starter subset plus source metadata so a licensed/open importer can be added later.

export const MERCK_SOURCE = {
  label: "Merck Manual Professional / Elsevier Gold Standard drug-name list",
  url: "https://www.merckmanuals.com/professional/drug-names-generic-and-brand",
  accessNote:
    "Starter prototype subset only. Do not treat this as a complete prescribing or interaction database.",
};

export const drugCatalog = [
  {
    id: "abacavir",
    genericName: "Abacavir",
    brandNames: ["Ziagen", "Ziagen Solution"],
    defaultIntervalHours: 24,
    defaultFishId: "betta",
    cabinetNote: "A tiny palace guardian for a serious antiviral name. Verify the real schedule from the prescription label.",
    category: "Antiviral",
    source: "merck-seed",
  },
  {
    id: "abacavir-dolutegravir-lamivudine",
    genericName: "Abacavir/Dolutegravir/Lamivudine",
    brandNames: ["Triumeq", "Triumeq PD"],
    defaultIntervalHours: 24,
    defaultFishId: "bream",
    cabinetNote: "A three-name cathedral bottle. Combination medicines need extra label fidelity.",
    category: "Combination antiviral",
    source: "merck-seed",
  },
  {
    id: "abacavir-lamivudine",
    genericName: "Abacavir/Lamivudine",
    brandNames: ["Epzicom"],
    defaultIntervalHours: 24,
    defaultFishId: "classic",
    cabinetNote: "Paired-dose fish. Good test case for combo names and brand/generic search.",
    category: "Combination antiviral",
    source: "merck-seed",
  },
  {
    id: "abacavir-lamivudine-zidovudine",
    genericName: "Abacavir/Lamivudine/Zidovudine",
    brandNames: ["Trizivir"],
    defaultIntervalHours: 24,
    defaultFishId: "roundfish",
    cabinetNote: "Triple-compound bottle. The app should keep the name readable, not cute it into nonsense.",
    category: "Combination antiviral",
    source: "merck-seed",
  },
  {
    id: "abaloparatide",
    genericName: "Abaloparatide",
    brandNames: ["TYMLOS"],
    defaultIntervalHours: 24,
    defaultFishId: "shark",
    cabinetNote: "Needle-spire bottle energy. This one is a reminder that route/frequency matter later.",
    category: "Bone medication",
    source: "merck-seed",
  },
  {
    id: "abatacept",
    genericName: "Abatacept",
    brandNames: ["Orencia", "Orencia ClickJect"],
    defaultIntervalHours: 168,
    defaultFishId: "neon_tetra",
    cabinetNote: "Weekly-ish placeholder interval for demo only. Real biologic schedules vary and must be confirmed.",
    category: "Immunomodulator",
    source: "merck-seed",
  },
  {
    id: "abemaciclib",
    genericName: "Abemaciclib",
    brandNames: ["VERZENIO"],
    defaultIntervalHours: 12,
    defaultFishId: "oranda",
    cabinetNote: "Ornate high-alert bottle. Future versions should display serious warning-source sections carefully.",
    category: "Oncology medication",
    source: "merck-seed",
  },
  {
    id: "abiraterone",
    genericName: "Abiraterone",
    brandNames: ["Yonsa", "ZYTIGA"],
    defaultIntervalHours: 24,
    defaultFishId: "remora",
    cabinetNote: "Regal remora assignment. Future version can add food/timing notes from official labels.",
    category: "Oncology medication",
    source: "merck-seed",
  },
  {
    id: "abobotulinumtoxina",
    genericName: "AbobotulinumtoxinA",
    brandNames: ["Dysport"],
    defaultIntervalHours: 2160,
    defaultFishId: "silver",
    cabinetNote: "Long-cycle placeholder. Infrequent clinic-administered medicines need a different timer style.",
    category: "Neuromuscular agent",
    source: "merck-seed",
  },
  {
    id: "abrocitinib",
    genericName: "Abrocitinib",
    brandNames: ["CIBINQO"],
    defaultIntervalHours: 24,
    defaultFishId: "shark",
    cabinetNote: "The shark gets the sharp JAK-inhibitor bottle. Good candidate for warning glyphs later.",
    category: "Anti-inflammatory / dermatology",
    source: "merck-seed",
  },
  {
    id: "acetaminophen",
    genericName: "Acetaminophen",
    brandNames: ["Tylenol", "Panadol", "Feverall"],
    defaultIntervalHours: 6,
    defaultFishId: "neon_tetra",
    cabinetNote: "Common pain/fever bottle. Add max-daily-dose warnings only from official sources later.",
    category: "Pain/fever reliever",
    source: "merck-visible",
  },
  {
    id: "acyclovir",
    genericName: "Acyclovir",
    brandNames: ["Sitavig", "Zovirax"],
    defaultIntervalHours: 8,
    defaultFishId: "bream",
    cabinetNote: "Useful for testing generic/brand lookup and multiple daily intervals.",
    category: "Antiviral",
    source: "merck-visible",
  },
  {
    id: "albuterol",
    genericName: "Albuterol",
    brandNames: ["ProAir HFA", "Proventil HFA", "Ventolin HFA"],
    defaultIntervalHours: 6,
    defaultFishId: "silver",
    cabinetNote: "As-needed style bottle. Eventually this should support PRN meds differently from fixed schedules.",
    category: "Respiratory medication",
    source: "merck-visible",
  },
  {
    id: "atorvastatin",
    genericName: "Atorvastatin",
    brandNames: ["Atorvaliq", "Lipitor"],
    defaultIntervalHours: 24,
    defaultFishId: "oranda",
    cabinetNote: "Classic daily maintenance bottle. Good for cabinet browsing and timer rituals.",
    category: "Cholesterol medication",
    source: "merck-visible",
  },
  {
    id: "azithromycin",
    genericName: "Azithromycin",
    brandNames: ["Zithromax", "Zithromax Z-Pak", "Zmax"],
    defaultIntervalHours: 24,
    defaultFishId: "classic",
    cabinetNote: "Short-course antibiotic style bottle. Future version should support course length and end dates.",
    category: "Antibiotic",
    source: "merck-visible",
  },
  {
    id: "ibuprofen",
    genericName: "Ibuprofen",
    brandNames: ["Advil", "Motrin"],
    defaultIntervalHours: 6,
    defaultFishId: "neon_tetra",
    cabinetNote: "Manually added common OTC seed for the prototype dropdown. Verify any warning text from official labels later.",
    category: "Pain/inflammation reliever",
    source: "prototype-seed",
  },
  {
    id: "amoxicillin",
    genericName: "Amoxicillin",
    brandNames: ["Amoxil"],
    defaultIntervalHours: 12,
    defaultFishId: "bream",
    cabinetNote: "Manually added common antibiotic seed for testing reminders and courses.",
    category: "Antibiotic",
    source: "prototype-seed",
  },
];

export function getDrugById(id) {
  return drugCatalog.find((drug) => drug.id === id) || null;
}

export function drugMatchesQuery(drug, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [drug.genericName, ...drug.brandNames, drug.category].join(" ").toLowerCase();
  return haystack.includes(q);
}

export function getDrugByName(name) {
  const clean = name.trim().toLowerCase();
  return drugCatalog.find((drug) => {
    if (drug.genericName.toLowerCase() === clean) return true;
    return drug.brandNames.some((brand) => brand.toLowerCase() === clean);
  }) || null;
}
