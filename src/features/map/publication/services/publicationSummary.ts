import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Polygon,
  Position,
} from "geojson";
import type { AirTarget } from "../../model/airTarget";
import { TARGET_TYPE_IDS } from "../../model/airTarget";
import { getUkraineRegionNameUk } from "../../model/ukraineRegion";
import type {
  PublicationLocationSummary,
  PublicationSummary,
  PublicationTargetCount,
} from "../model/publicationSummary";

type UkraineRegionProperties = {
  shapeName: string;
};

type UkraineRegionFeature = Feature<
  Polygon | MultiPolygon,
  UkraineRegionProperties
>;

let regionCollectionPromise:
  | Promise<FeatureCollection<Polygon | MultiPolygon, UkraineRegionProperties>>
  | undefined;

const loadRegionCollection = () => {
  regionCollectionPromise ??= fetch("/data/ukraine-regions.geojson").then(
    async (response) => {
      if (!response.ok) {
        throw new Error("Failed to load Ukraine regions for publication.");
      }

      return (await response.json()) as FeatureCollection<
        Polygon | MultiPolygon,
        UkraineRegionProperties
      >;
    },
  );

  return regionCollectionPromise;
};

const isPointInsideRing = (
  [longitude, latitude]: readonly number[],
  ring: Position[],
) => {
  let isInside = false;

  for (
    let currentIndex = 0, previousIndex = ring.length - 1;
    currentIndex < ring.length;
    previousIndex = currentIndex++
  ) {
    const [currentLongitude, currentLatitude] = ring[currentIndex];
    const [previousLongitude, previousLatitude] = ring[previousIndex];
    const crossesLatitude =
      currentLatitude > latitude !== previousLatitude > latitude;

    if (!crossesLatitude) continue;

    const crossingLongitude =
      ((previousLongitude - currentLongitude) *
        (latitude - currentLatitude)) /
        (previousLatitude - currentLatitude) +
      currentLongitude;

    if (longitude < crossingLongitude) {
      isInside = !isInside;
    }
  }

  return isInside;
};

const isPointInsidePolygon = (
  point: readonly number[],
  rings: Position[][],
) =>
  Boolean(rings[0]) &&
  isPointInsideRing(point, rings[0]) &&
  !rings.slice(1).some((hole) => isPointInsideRing(point, hole));

const regionContainsTarget = (
  region: UkraineRegionFeature,
  target: AirTarget,
) => {
  const { geometry } = region;

  if (geometry.type === "Polygon") {
    return isPointInsidePolygon(target.coordinates, geometry.coordinates);
  }

  return geometry.coordinates.some((polygon) =>
    isPointInsidePolygon(target.coordinates, polygon),
  );
};

const getTargetCounts = (
  targets: readonly AirTarget[],
): PublicationTargetCount[] =>
  TARGET_TYPE_IDS.map((type) => ({
    count: targets.filter((target) => target.type === type).length,
    type,
  }))
    .filter(({ count }) => count > 0)
    .sort((left, right) => right.count - left.count);

const createLocationSummaries = (
  targetsByLocation: Map<string, AirTarget[]>,
): PublicationLocationSummary[] =>
  [...targetsByLocation.entries()]
    .map(([name, targets]) => ({
      counts: getTargetCounts(targets),
      name,
      total: targets.length,
    }))
    .sort(
      (left, right) =>
        right.total - left.total || left.name.localeCompare(right.name, "uk"),
    );

const addTargetToLocation = (
  targetsByLocation: Map<string, AirTarget[]>,
  locationName: string,
  target: AirTarget,
) => {
  const locationTargets = targetsByLocation.get(locationName) ?? [];
  locationTargets.push(target);
  targetsByLocation.set(locationName, locationTargets);
};

export const createPublicationSummary = async (
  targets: readonly AirTarget[],
): Promise<PublicationSummary> => {
  const regionCollection = await loadRegionCollection();
  const targetsByRegion = new Map<string, AirTarget[]>();

  for (const target of targets) {
    const region = regionCollection.features.find((feature) =>
      regionContainsTarget(feature, target),
    );

    if (region) {
      addTargetToLocation(
        targetsByRegion,
        getUkraineRegionNameUk(region.properties.shapeName),
        target,
      );
    }
  }

  return {
    regions: createLocationSummaries(targetsByRegion),
    targetCounts: getTargetCounts(targets),
    total: targets.length,
  };
};

export const createPublicationSummaryWithoutLocations = (
  targets: readonly AirTarget[],
): PublicationSummary => ({
  regions: [],
  targetCounts: getTargetCounts(targets),
  total: targets.length,
});
