export const medicationPalettes = [
  {
    id: "sunrise",
    name: "Sunrise",
    primary: "#ffec99",
    secondary: "#ff7aa8",
    glow: "#ffd6e6",
    accent: "#f59e0b"
  },
  {
    id: "mint",
    name: "Mint",
    primary: "#b7f7d1",
    secondary: "#34d399",
    glow: "#bbf7d0",
    accent: "#10b981"
  },
  {
    id: "lilac",
    name: "Lilac",
    primary: "#e9d5ff",
    secondary: "#a78bfa",
    glow: "#ddd6fe",
    accent: "#8b5cf6"
  },
  {
    id: "ocean",
    name: "Ocean",
    primary: "#bae6fd",
    secondary: "#38bdf8",
    glow: "#7dd3fc",
    accent: "#0284c7"
  },
  {
    id: "coral",
    name: "Coral",
    primary: "#fecaca",
    secondary: "#fb7185",
    glow: "#fecdd3",
    accent: "#e11d48"
  },
  {
    id: "amber",
    name: "Amber",
    primary: "#fde68a",
    secondary: "#d97706",
    glow: "#fef3c7",
    accent: "#b45309"
  },
  {
    id: "pearl",
    name: "Pearl",
    primary: "#f8fafc",
    secondary: "#cbd5e1",
    glow: "#e0f2fe",
    accent: "#94a3b8"
  },
  {
    id: "moss",
    name: "Moss",
    primary: "#d9f99d",
    secondary: "#65a30d",
    glow: "#bef264",
    accent: "#4d7c0f"
  },
  {
    id: "rose",
    name: "Rose",
    primary: "#fbcfe8",
    secondary: "#ec4899",
    glow: "#f9a8d4",
    accent: "#be185d"
  }
];

export function getMedicationPalette(idOrIndex = 0) {
  if (typeof idOrIndex === "string") {
    return medicationPalettes.find((palette) => palette.id === idOrIndex) || medicationPalettes[0];
  }

  return medicationPalettes[Math.abs(idOrIndex) % medicationPalettes.length];
}

export function getMedicationPaletteForName(name = "") {
  const chars = Array.from(name);
  const score = chars.reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return getMedicationPalette(score);
}
