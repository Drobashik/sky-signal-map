import { parseAirTarget, type AirTarget } from "../model/airTarget";

export interface TargetStorage {
  load: () => AirTarget[];
  save: (targets: readonly AirTarget[]) => void;
}

const TARGETS_STORAGE_KEY = "sky-signal-map:targets";

type StorageProvider = () => Storage | null;

const getBrowserStorage: StorageProvider = () =>
  typeof window === "undefined" ? null : window.localStorage;

export const createLocalTargetStorage = (
  getStorage: StorageProvider = getBrowserStorage,
): TargetStorage => ({
  load: () => {
    try {
      const rawTargets = getStorage()?.getItem(TARGETS_STORAGE_KEY);
      if (!rawTargets) return [];

      const parsedTargets: unknown = JSON.parse(rawTargets);
      if (!Array.isArray(parsedTargets)) return [];

      return parsedTargets
        .map(parseAirTarget)
        .filter((target): target is AirTarget => Boolean(target));
    } catch (error) {
      console.warn("Unable to read stored air targets", error);
      return [];
    }
  },
  save: (targets) => {
    try {
      getStorage()?.setItem(TARGETS_STORAGE_KEY, JSON.stringify(targets));
    } catch (error) {
      console.warn("Unable to save air targets", error);
    }
  },
});

export const localTargetStorage = createLocalTargetStorage();
