import { useEffect, useMemo, useState } from "react";
import type { AirTarget } from "../../model/airTarget";
import {
  EMPTY_PUBLICATION_SUMMARY,
  type PublicationSummary,
} from "../model/publicationSummary";
import {
  createPublicationSummary,
  createPublicationSummaryWithoutLocations,
} from "../services/publicationSummary";

export const usePublicationSummary = (targets: readonly AirTarget[]) => {
  const [resolvedState, setResolvedState] = useState<{
    summary: PublicationSummary;
    targets: readonly AirTarget[];
  } | null>(null);
  const immediateSummary = useMemo(
    () =>
      targets.length > 0
        ? createPublicationSummaryWithoutLocations(targets)
        : EMPTY_PUBLICATION_SUMMARY,
    [targets],
  );

  useEffect(() => {
    let isCancelled = false;

    if (targets.length === 0) return;

    createPublicationSummary(targets)
      .then((nextSummary) => {
        if (!isCancelled) {
          setResolvedState({ summary: nextSummary, targets });
        }
      })
      .catch((error: unknown) => {
        console.error("Unable to prepare publication locations", error);
        if (!isCancelled) {
          setResolvedState({
            summary: createPublicationSummaryWithoutLocations(targets),
            targets,
          });
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [targets]);

  const hasResolvedCurrentTargets = resolvedState?.targets === targets;

  return {
    isLoading: targets.length > 0 && !hasResolvedCurrentTargets,
    summary: hasResolvedCurrentTargets
      ? resolvedState.summary
      : immediateSummary,
  };
};
