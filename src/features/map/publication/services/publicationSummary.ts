import type { AirTarget } from "../../model/airTarget";
import { TARGET_TYPE_IDS } from "../../model/airTarget";
import type {
  PublicationSummary,
  PublicationTargetCount,
} from "../model/publicationSummary";

const getTargetCounts = (
  targets: readonly AirTarget[],
): PublicationTargetCount[] =>
  TARGET_TYPE_IDS.map((type) => ({
    count: targets.filter((target) => target.type === type).length,
    type,
  }))
    .filter(({ count }) => count > 0)
    .sort((left, right) => right.count - left.count);

export const createPublicationSummary = (
  targets: readonly AirTarget[],
): PublicationSummary => ({
  targetCounts: getTargetCounts(targets),
  total: targets.length,
});
