import type { GameState } from "./economy";

export const GUIDE_STEPS = ["welcome", "buy", "install", "controls", "race", "dyno", "drivetrain", "paint", "career", "saving", "done"] as const;
export type GuideStep = (typeof GUIDE_STEPS)[number];

/** Only actual purchases, fitted hardware and a recorded win complete practical lessons. */
export function resolvedGuideStep(game: GameState): GuideStep {
  let step = game.guideStep;
  if (step === "buy" && game.owned.includes("turbo-t25")) step = "install";
  if (step === "install" && game.build.turbo === "turbo-t25") step = "controls";
  if (step === "race" && (game.tutorial === "done" || (game.raceWins["r1"] ?? 0) > 0)) step = "dyno";
  return step;
}

export function advanceGuide(game: GameState): GameState {
  const step = resolvedGuideStep(game);
  if (step === "buy" || step === "install" || step === "race" || step === "done") return { ...game, guideStep: step };
  const next = GUIDE_STEPS[GUIDE_STEPS.indexOf(step) + 1] ?? "done";
  return { ...game, guideStep: step === "welcome" && game.tutorial === "done" ? "controls" : next };
}