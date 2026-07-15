import type { TargetTypeId } from "../../model/airTarget";

export type PublicationTargetCount = {
  count: number;
  type: TargetTypeId;
};

export type PublicationLocationSummary = {
  counts: PublicationTargetCount[];
  name: string;
  total: number;
};

export type PublicationSummary = {
  regions: PublicationLocationSummary[];
  targetCounts: PublicationTargetCount[];
  total: number;
};

export const EMPTY_PUBLICATION_SUMMARY: PublicationSummary = {
  regions: [],
  targetCounts: [],
  total: 0,
};
