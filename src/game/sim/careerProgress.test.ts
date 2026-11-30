import { describe, expect, it } from "vitest";
import { builderCareerProgress, racingCareerProgress } from "./careerProgress";

describe("career track progress", () => {
  it("derives builder rank and progress from completed contracts", () => {
    expect(builderCareerProgress({}).rank).toBe("Apprentice");
    expect(
      builderCareerProgress({ c1: "bronze", c2: "silver", c3: "gold" }).progressToNextRank,
    ).toBeCloseTo(0.6);
    expect(
      builderCareerProgress(
        Object.fromEntries(Array.from({ length: 50 }, (_, index) => [`c${index + 1}`, "bronze"])),
      ),
    ).toMatchObject({ rank: "Master Builder", nextRank: null, progressToNextRank: 1 });
  });

  it("counts unique race events and caps progress at the final rank", () => {
    expect(racingCareerProgress({ r1: 3, r2: 1 })).toMatchObject({
      completed: 2,
      rank: "Club Racer",
      nextRank: "Bracket Regular",
      progressToNextRank: 0.5,
    });
    const allWins = Object.fromEntries(
      Array.from({ length: 14 }, (_, index) => [`r${index + 1}`, 1]),
    );
    expect(racingCareerProgress(allWins)).toMatchObject({
      completed: 14,
      rank: "Legend",
      nextRank: null,
      progressToNextRank: 1,
    });
  });
});
