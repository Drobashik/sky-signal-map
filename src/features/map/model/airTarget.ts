export const TARGET_TYPE_IDS = [
  "shahed",
  "jetShahed",
  "recon",
  "missile",
  "ballistic",
] as const;

export type TargetTypeId = (typeof TARGET_TYPE_IDS)[number];

export type TargetCoordinates = [number, number];

export type TargetPositionUpdate = {
  id: string;
  coordinates: TargetCoordinates;
};

export type AirTarget = {
  id: string;
  type: TargetTypeId;
  coordinates: TargetCoordinates;
  direction: number;
  createdAt: number;
};

export type NewAirTarget = Pick<
  AirTarget,
  "type" | "coordinates" | "direction"
>;

export const normalizeDirection = (value: number) =>
  ((Math.round(value) % 360) + 360) % 360;

const createTargetId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `target-${Date.now()}-${Math.round(Math.random() * 100000)}`;
};

export const createAirTarget = (target: NewAirTarget): AirTarget => ({
  ...target,
  id: createTargetId(),
  direction: normalizeDirection(target.direction),
  createdAt: Date.now(),
});

const isTargetTypeId = (value: unknown): value is TargetTypeId =>
  typeof value === "string" &&
  TARGET_TYPE_IDS.some((targetType) => targetType === value);

const isTargetCoordinates = (value: unknown): value is TargetCoordinates => {
  if (!Array.isArray(value) || value.length !== 2) return false;

  const [longitude, latitude] = value;
  return (
    typeof longitude === "number" &&
    typeof latitude === "number" &&
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  );
};

export const parseAirTarget = (value: unknown): AirTarget | null => {
  if (!value || typeof value !== "object") return null;

  const target = value as Partial<AirTarget>;
  if (typeof target.id !== "string" || !target.id) return null;
  if (!isTargetTypeId(target.type)) return null;
  if (!isTargetCoordinates(target.coordinates)) return null;
  if (typeof target.direction !== "number" || !Number.isFinite(target.direction)) {
    return null;
  }

  return {
    id: target.id,
    type: target.type,
    coordinates: target.coordinates,
    direction: normalizeDirection(target.direction),
    createdAt:
      typeof target.createdAt === "number" && Number.isFinite(target.createdAt)
        ? target.createdAt
        : Date.now(),
  };
};
