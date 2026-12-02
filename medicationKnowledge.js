// Educational starter layer for the prototype cabinet.
// This is not a complete medication database, interaction checker, or medical advice.
// Source URLs point users toward official/patient-friendly references.

const fallback = {
  overview: "This medication is in the starter name list, but detailed education has not been loaded yet.",
  usedFor: ["Ask your clinician/pharmacist what this medication is for in your specific case."],
  commonSideEffects: ["Check the prescription label or official patient information."],
  seriousWarnings: ["Seek urgent help for trouble breathing, swelling of face/lips/tongue/throat, severe rash, fainting, or other alarming symptoms."],
  interactionNotes: ["Tell your clinician/pharmacist about all prescription drugs, OTC medicines, vitamins, supplements, and recreational substances."],
  ritualVow: "Return to the label. Keep the current steady.",
  sourceLabel: "Starter placeholder",
  sourceUrl: "https://medlineplus.gov/druginformation.html",
  lastReviewed: "Prototype note"
};

export const medicationKnowledge = {
  acetaminophen: {
    overview: "Pain and fever reliever. This starter card is educational and does not include individualized maximum-dose guidance.",
    usedFor: ["Pain", "Fever"],
    commonSideEffects: ["Usually tolerated when taken as directed", "Nausea or stomach discomfort can occur"],
    seriousWarnings: ["Too much acetaminophen can cause serious liver injury", "Avoid doubling up with other products that also contain acetaminophen unless a clinician says to"],
    interactionNotes: ["Ask a clinician/pharmacist before using with heavy alcohol use, liver disease, or other liver-stressing medications"],
    ritualVow: "Do not confuse relief with excess. Count what enters the water.",
    sourceLabel: "MedlinePlus / DailyMed-style starter note",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a681004.html",
    lastReviewed: "Prototype starter card"
  },
  ibuprofen: {
    overview: "NSAID pain/inflammation reliever. Helpful for pain, fever, and inflammation, but not gentle on every body.",
    usedFor: ["Pain", "Fever", "Inflammation"],
    commonSideEffects: ["Upset stomach", "Heartburn", "Dizziness"],
    seriousWarnings: ["Can increase bleeding/stomach-ulcer risk", "Can affect kidneys or blood pressure in some people", "Seek help for black/tarry stool, chest pain, trouble breathing, severe allergic reaction, or severe abdominal pain"],
    interactionNotes: ["Ask before combining with blood thinners, other NSAIDs, steroids, kidney-affecting meds, lithium, methotrexate, or heavy alcohol use"],
    ritualVow: "Take the fire down without setting the house on fire.",
    sourceLabel: "MedlinePlus starter note",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a682159.html",
    lastReviewed: "Prototype starter card"
  },
  amoxicillin: {
    overview: "Penicillin-type antibiotic used for certain bacterial infections. Finish/stop only as directed by a clinician.",
    usedFor: ["Bacterial infections when prescribed"],
    commonSideEffects: ["Nausea", "Vomiting", "Diarrhea"],
    seriousWarnings: ["Seek urgent help for allergic reaction symptoms such as hives, swelling, wheezing, or trouble breathing", "Watery/bloody diarrhea or stomach cramps can happen during treatment or even later"],
    interactionNotes: ["Tell your clinician/pharmacist about blood thinners, allergies to penicillins/cephalosporins, kidney disease, and all other medications"],
    ritualVow: "Complete the course; do not abandon the bridge halfway across.",
    sourceLabel: "MedlinePlus Amoxicillin",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a685001.html",
    lastReviewed: "Prototype starter card"
  },
  azithromycin: {
    overview: "Macrolide antibiotic used for certain bacterial infections. Often prescribed as a short course.",
    usedFor: ["Bacterial infections when prescribed"],
    commonSideEffects: ["Nausea", "Diarrhea", "Stomach pain"],
    seriousWarnings: ["Can affect heart rhythm in some people", "Seek help for severe diarrhea, allergic reaction, fainting, or irregular heartbeat symptoms"],
    interactionNotes: ["Ask before combining with other QT-prolonging medicines, some heart rhythm medicines, warfarin, or other interacting drugs"],
    ritualVow: "Short course, clear bell: finish what was begun.",
    sourceLabel: "MedlinePlus starter note",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a697037.html",
    lastReviewed: "Prototype starter card"
  },
  albuterol: {
    overview: "Bronchodilator/rescue inhaler medication used to open airways. Frequent need can mean the condition needs reassessment.",
    usedFor: ["Wheezing/bronchospasm", "Asthma or COPD symptoms when prescribed"],
    commonSideEffects: ["Shakiness", "Nervousness", "Headache", "Fast heartbeat"],
    seriousWarnings: ["Seek urgent help if breathing worsens, symptoms do not improve, or lips/face turn blue/gray"],
    interactionNotes: ["Tell your clinician about heart conditions, thyroid disease, blood pressure issues, and stimulant or beta-blocker medications"],
    ritualVow: "Open the gate. Breathe before the panic becomes doctrine.",
    sourceLabel: "MedlinePlus starter note",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a607004.html",
    lastReviewed: "Prototype starter card"
  },
  atorvastatin: {
    overview: "Statin medication used to lower cholesterol and reduce cardiovascular risk over time.",
    usedFor: ["High cholesterol", "Cardiovascular risk reduction when prescribed"],
    commonSideEffects: ["Diarrhea", "Upset stomach", "Muscle or joint pain"],
    seriousWarnings: ["Unexplained muscle pain/weakness, dark urine, or unusual tiredness should be discussed promptly", "Liver enzyme changes can occur"],
    interactionNotes: ["Some antivirals/antifungals, cyclosporine, gemfibrozil, and other medications may increase muscle-injury risk"],
    ritualVow: "Small daily protection; a wall built one stone at a time.",
    sourceLabel: "DailyMed Atorvastatin",
    sourceUrl: "https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=atorvastatin",
    lastReviewed: "Prototype starter card"
  },
  acyclovir: {
    overview: "Antiviral medication used for herpesvirus infections when prescribed.",
    usedFor: ["Herpesvirus infections when prescribed"],
    commonSideEffects: ["Nausea", "Diarrhea", "Headache"],
    seriousWarnings: ["Confusion, decreased urination, severe rash, or signs of allergic reaction should be assessed promptly"],
    interactionNotes: ["Tell your clinician about kidney disease and other kidney-affecting medications"],
    ritualVow: "Hold the flare at the edge. Keep the spell consistent.",
    sourceLabel: "MedlinePlus starter note",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a681045.html",
    lastReviewed: "Prototype starter card"
  },
  abacavir: {
    overview: "Antiretroviral medication. This is a high-stakes medication whose real schedule and warnings must come from the label/clinician.",
    usedFor: ["HIV treatment as part of a prescribed regimen"],
    commonSideEffects: ["Nausea", "Headache", "Tiredness can occur"],
    seriousWarnings: ["Abacavir has an important hypersensitivity warning; do not restart after suspected reaction unless instructed by a clinician"],
    interactionNotes: ["Medication adherence and combination regimen accuracy are critical; verify with clinician/pharmacist"],
    ritualVow: "Do not improvise with the sacred schedule.",
    sourceLabel: "MedlinePlus/DailyMed starter note",
    sourceUrl: "https://medlineplus.gov/druginfo/meds/a699012.html",
    lastReviewed: "Prototype starter card"
  }
};

export function getMedicationKnowledge(drugId, name) {
  if (drugId && medicationKnowledge[drugId]) return medicationKnowledge[drugId];

  const normalized = (name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (normalized && medicationKnowledge[normalized]) return medicationKnowledge[normalized];

  return fallback;
}
