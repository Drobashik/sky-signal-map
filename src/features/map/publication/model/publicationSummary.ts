import type { TargetTypeId } from "../../model/airTarget";

export type PublicationTargetCount = {
  count: number;
  type: TargetTypeId;
};

export type PublicationSummary = {
  targetCounts: PublicationTargetCount[];
  total: number;
};
