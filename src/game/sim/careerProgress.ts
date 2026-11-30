import { CHALLENGES } from "./challenges";
import { RACE_EVENTS } from "./race";
import { completedCareerContracts } from "./careerRewards";

interface Rank {
  at: number;
  name: string;
}

export interface CareerProgress {
  completed: number;
  total: number;
  rank: string;
  nextRank: string | null;
  nextRankAt: number | null;
  progressToNextRank: number;
}

const BUILDER_RANKS: Rank[] = [
  { at: 0, name: "Apprentice" },
  { at: 5, name: "Mechanic" },
  { at: 15, name: "Tuner" },
  { at: 25, name: "Builder" },
  { at: 35, name: "Engineer" },
  { at: 50, name: "Master Builder" },
];

const RACING_RANKS: Rank[] = [
  { at: 0, name: "Street Rookie" },
  { at: 1, name: "Club Racer" },
  { at: 3, name: "Bracket Regular" },
  { at: 6, name: "Pro Street" },
  { at: 9, name: "Elite" },
  { at: 12, name: "Legend" },
];

function trackProgress(completed: number, total: number, ranks: Rank[]): CareerProgress {
  const count = Math.max(0, Math.min(total, completed));
  let rankIndex = 0;
  for (let i = 1; i < ranks.length; i++) {
    if (count < ranks[i]!.at) break;
    rankIndex = i;
  }
  const current = ranks[rankIndex]!;
  const next = ranks[rankIndex + 1] ?? null;
  const progressToNextRank = next ? (count - current.at) / (next.at - current.at) : 1;
  return {
    completed: count,
    total,
    rank: current.name,
    nextRank: next?.name ?? null,
    nextRankAt: next?.at ?? null,
    progressToNextRank,
  };
}

export function builderCareerProgress(progress: Record<string, unknown>): CareerProgress {
  return trackProgress(completedCareerContracts(progress), CHALLENGES.length, BUILDER_RANKS);
}

export function racingCareerProgress(wins: Record<string, number>): CareerProgress {
  const completed = RACE_EVENTS.filter((event) => (wins[event.id] ?? 0) > 0).length;
  return trackProgress(completed, RACE_EVENTS.length, RACING_RANKS);
}
