export const TARGET_TYPES = {
  shahed: {
    id: "shahed",
    label: "Шахед",
    shortLabel: "Shahed",
    mapIcon: "target-shahed",
    color: "#fff8e6",
    haloColor: "#ffcf5c",
  },
  jetShahed: {
    id: "jetShahed",
    label: "Реактивний",
    shortLabel: "Jet",
    mapIcon: "target-jet-shahed",
    color: "#ff9d5f",
    haloColor: "#ff6f2a",
  },
  recon: {
    id: "recon",
    label: "Розвідник",
    shortLabel: "Recon",
    mapIcon: "target-recon",
    color: "#98eeff",
    haloColor: "#3ed9ff",
  },
  missile: {
    id: "missile",
    label: "Ракета",
    shortLabel: "Missile",
    mapIcon: "target-missile",
    color: "#ff637f",
    haloColor: "#ff315a",
  },
} as const;

export type TargetTypeId = keyof typeof TARGET_TYPES;

export const TARGET_TYPE_OPTIONS = Object.values(TARGET_TYPES);
