import type { HologramSpreadType } from "../3d/HologramFallback";

export interface CardPopPalette {
  bg: string;
  text: string;
  mutedText: string;
  border: string;
  shadow: string;
  activeShadow: string;
  shapePrimary: string;
  shapeSecondary: string;
  badgeBg: string;
  badgeText: string;
}

export interface SpreadDefinition {
  id: HologramSpreadType;
  eyebrow: string;
  label: string;
  bgClass: string;
  theme: "light" | "dark";
  accentHex: string;
  secondaryHex: string;
  stageAccentA: string;
  stageAccentB: string;
  card: CardPopPalette;
}

export const SPREAD_DEFINITIONS: SpreadDefinition[] = [
  {
    id: "cover",
    eyebrow: "01 · Profile",
    label: "Overview",
    bgClass: "bg-[#FAF9F7]",
    theme: "light",
    accentHex: "#2563EB",
    secondaryHex: "#FACC15",
    stageAccentA: "#DBEAFE",
    stageAccentB: "#FEF08A",
    card: {
      bg: "#2563EB",
      text: "#FFFFFF",
      mutedText: "#DBEAFE",
      border: "#0F172A",
      shadow: "6px 6px 0px #0F172A",
      activeShadow: "8px 8px 0px #FACC15",
      shapePrimary: "#FACC15",
      shapeSecondary: "#FF5A36",
      badgeBg: "#FACC15",
      badgeText: "#0F172A",
    },
  },
  {
    id: "projects",
    eyebrow: "02 · Case Studies",
    label: "Projects",
    bgClass: "bg-[#0A1622]",
    theme: "dark",
    accentHex: "#34D399",
    secondaryHex: "#38BDF8",
    stageAccentA: "#11283D",
    stageAccentB: "#0F3830",
    card: {
      bg: "#34D399",
      text: "#0F172A",
      mutedText: "#064E3B",
      border: "#FFFFFF",
      shadow: "6px 6px 0px #38BDF8",
      activeShadow: "8px 8px 0px #FACC15",
      shapePrimary: "#38BDF8",
      shapeSecondary: "#FFFFFF",
      badgeBg: "#0F172A",
      badgeText: "#34D399",
    },
  },
  {
    id: "experience",
    eyebrow: "03 · Research & Work",
    label: "Experience",
    bgClass: "bg-[#FBF8F3]",
    theme: "light",
    accentHex: "#EA580C",
    secondaryHex: "#2563EB",
    stageAccentA: "#FFEDD5",
    stageAccentB: "#DBEAFE",
    card: {
      bg: "#FF5A36",
      text: "#0F172A",
      mutedText: "#431407",
      border: "#0F172A",
      shadow: "6px 6px 0px #0F172A",
      activeShadow: "8px 8px 0px #2563EB",
      shapePrimary: "#FFFBEB",
      shapeSecondary: "#2563EB",
      badgeBg: "#0F172A",
      badgeText: "#FFFBEB",
    },
  },
  {
    id: "credentials",
    eyebrow: "04 · Accreditation",
    label: "Credentials",
    bgClass: "bg-[#111318]",
    theme: "dark",
    accentHex: "#F59E0B",
    secondaryHex: "#10B981",
    stageAccentA: "#231F16",
    stageAccentB: "#152620",
    card: {
      bg: "#FDE047",
      text: "#0F172A",
      mutedText: "#422006",
      border: "#FFFFFF",
      shadow: "6px 6px 0px #F59E0B",
      activeShadow: "8px 8px 0px #10B981",
      shapePrimary: "#FB7185",
      shapeSecondary: "#10B981",
      badgeBg: "#0F172A",
      badgeText: "#FDE047",
    },
  },
  {
    id: "skills",
    eyebrow: "05 · Capabilities",
    label: "Skills",
    bgClass: "bg-[#F5FBF9]",
    theme: "light",
    accentHex: "#0F766E",
    secondaryHex: "#FACC15",
    stageAccentA: "#CCFBF1",
    stageAccentB: "#FEF08A",
    card: {
      bg: "#0F766E",
      text: "#FFFFFF",
      mutedText: "#CCFBF1",
      border: "#0F172A",
      shadow: "6px 6px 0px #0F172A",
      activeShadow: "8px 8px 0px #FACC15",
      shapePrimary: "#5EEAD4",
      shapeSecondary: "#FACC15",
      badgeBg: "#FACC15",
      badgeText: "#0F172A",
    },
  },
  {
    id: "contact",
    eyebrow: "06 · Colophon",
    label: "Contact",
    bgClass: "bg-[#10172A]",
    theme: "dark",
    accentHex: "#FB7185",
    secondaryHex: "#FACC15",
    stageAccentA: "#2A1525",
    stageAccentB: "#1D2847",
    card: {
      bg: "#FB7185",
      text: "#0F172A",
      mutedText: "#4C0519",
      border: "#FFFFFF",
      shadow: "6px 6px 0px #FFFFFF",
      activeShadow: "8px 8px 0px #FACC15",
      shapePrimary: "#FACC15",
      shapeSecondary: "#2563EB",
      badgeBg: "#0F172A",
      badgeText: "#FFFFFF",
    },
  },
];
