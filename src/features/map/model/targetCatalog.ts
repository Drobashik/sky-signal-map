import type { TargetTypeId } from "./airTarget";

type TargetTypeDefinition = {
  id: TargetTypeId;
  label: string;
  shortLabel: string;
  mapIcon: string;
  mapScale: number;
  color: string;
  lightColor: string;
  haloColor: string;
  lightHaloColor: string;
};

export const TARGET_TYPES = {
  shahed: {
    id: "shahed",
    label: "Шахед",
    shortLabel: "Shahed",
    mapIcon: "target-shahed",
    mapScale: 1,
    color: "#fffaf0",
    lightColor: "#18160f",
    haloColor: "#e8bd4f",
    lightHaloColor: "#8a681d",
  },
  jetShahed: {
    id: "jetShahed",
    label: "Реактивний",
    shortLabel: "Jet",
    mapIcon: "target-jet-shahed",
    mapScale: 1.03,
    color: "#ffe9dd",
    lightColor: "#2b1710",
    haloColor: "#e7ad73",
    lightHaloColor: "#835d3d",
  },
  recon: {
    id: "recon",
    label: "Розвідник",
    shortLabel: "Recon",
    mapIcon: "target-recon",
    mapScale: 1.2,
    color: "#effcff",
    lightColor: "#111d21",
    haloColor: "#62d7ef",
    lightHaloColor: "#19758a",
  },
  ballistic: {
    id: "ballistic",
    label: "Балістична",
    shortLabel: "Балістична",
    mapIcon: "target-ballistic",
    mapScale: 1.28,
    color: "#f6f8f3",
    lightColor: "#101411",
    haloColor: "#ff6a5d",
    lightHaloColor: "#a93630",
  },
  missile: {
    id: "missile",
    label: "Крилата",
    shortLabel: "Крилата",
    mapIcon: "target-missile",
    mapScale: 1.18,
    color: "#f3f6ff",
    lightColor: "#11151d",
    haloColor: "#8ca9ff",
    lightHaloColor: "#405f9e",
  },
} as const satisfies Record<TargetTypeId, TargetTypeDefinition>;

export const TARGET_TYPE_OPTIONS = Object.values(TARGET_TYPES);
