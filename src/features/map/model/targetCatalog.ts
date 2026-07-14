import type { TargetTypeId } from "./airTarget";

type TargetTypeDefinition = {
  id: TargetTypeId;
  label: string;
  shortLabel: string;
  mapIcon: string;
  color: string;
  haloColor: string;
};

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
} as const satisfies Record<TargetTypeId, TargetTypeDefinition>;

export const TARGET_TYPE_OPTIONS = Object.values(TARGET_TYPES);
