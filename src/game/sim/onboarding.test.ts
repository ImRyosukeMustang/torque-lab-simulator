import { describe, expect, it } from "vitest";
import { buyPart, deserialize, installPart, newGame, recordRace, serialize } from "./economy";
import { advanceGuide, GUIDE_STEPS, resolvedGuideStep } from "./onboarding";

describe("new-player onboarding", () => {
  it("starts every fresh career at the welcome lesson", () => {
    expect(newGame().guideStep).toBe("welcome");
    expect(deserialize(null).guideStep).toBe("welcome");
    expect(advanceGuide(newGame()).guideStep).toBe("buy");
  });

  it("requires buying and installing before teaching race controls", () => {
    const buying = { ...newGame(), guideStep: "buy" as const };
    expect(advanceGuide(buying).guideStep).toBe("buy");
    const bought = buyPart(buying, "turbo-t25");
    expect(bought.credits).toBe(600);
    expect(resolvedGuideStep(bought)).toBe("install");
    const installing = { ...bought, guideStep: "install" as const };
    expect(advanceGuide(installing).guideStep).toBe("install");
    expect(resolvedGuideStep(installPart(installing, "turbo-t25"))).toBe("controls");
  });

  it("keeps the first-race lesson until a recorded win", () => {
    const racing = { ...newGame(), guideStep: "race" as const };
    expect(advanceGuide(racing).guideStep).toBe("race");
    expect(resolvedGuideStep(recordRace(racing, "r1", { won: false, totalS: 19 }).state)).toBe("race");
    expect(resolvedGuideStep(recordRace(racing, "r1", { won: true, totalS: 16 }).state)).toBe("dyno");
  });

  it("resumes every saved lesson without changing credits or the car", () => {
    for (const guideStep of GUIDE_STEPS) {
      const game = { ...installPart(buyPart(newGame(), "turbo-t25"), "turbo-t25"), guideStep };
      expect(deserialize(serialize(game))).toEqual(game);
    }
  });

  it("migrates a customized v7 career without restarting the tutorial or losing progress", () => {
    const game = {
      ...newGame(), version: 7, credits: 8240, tutorial: "done" as const,
      progress: { c1: "gold" as const }, raceWins: { r1: 2 }, raceBest: { r1: 15.123 },
      researchPoints: 3, researched: ["aero-gt"],
      cosmetics: { ...newGame().cosmetics, paint: "#123456", underglow: true, underglowColor: "#abcdef" },
    };
    const { guideStep: _guideStep, ...legacy } = game;
    const loaded = deserialize(JSON.stringify(legacy));
    expect(loaded.guideStep).toBe("done");
    expect(loaded.credits).toBe(8240);
    expect(loaded.progress).toEqual({ c1: "gold" });
    expect(loaded.raceWins).toEqual({ r1: 2 });
    expect(loaded.raceBest).toEqual({ r1: 15.123 });
    expect(loaded.researchPoints).toBe(3);
    expect(loaded.cosmetics).toEqual(game.cosmetics);
  });

  it("replays controls for experienced players without changing their unlocks", () => {
    const returning = { ...newGame(), tutorial: "done" as const };
    expect(advanceGuide(returning).guideStep).toBe("controls");
    expect(advanceGuide(returning).tutorial).toBe("done");
    expect(advanceGuide({ ...returning, guideStep: "saving" }).guideStep).toBe("done");
  });
});