import { create } from "zustand";
import {
  addCredits,
  AD_REWARD,
  buyPart,
  finishTutorial,
  recordFreeRace,
  recordRace,
  type RaceOutcome,
  deserialize,
  installPart,
  newGame,
  recordDynoRun,
  sellPart,
  serialize,
  setCosmetics,
  setTune,
  startResearch,
  submitChallenge,
  type GameState,
  type SubmitOutcome,
} from "./sim/economy";
import { simulate } from "./sim/engine";
import { findPart } from "./sim/parts";
import { uiSound } from "./uiSound";
import { raceSound } from "./raceSound";
import { getGamePlatform } from "./platform";
import { trackTutorialAbandoned } from "./telemetry";
import type { RaceDistance } from "./sim/race";
import type { Units } from "./units";
import type { Cosmetics } from "./sim/cosmetics";
import type { SimResult, SlotId, Tune } from "./sim/types";
import { advanceGuide, type GuideStep } from "./sim/onboarding";

export type Tab = "workshop" | "dyno" | "drivetrain" | "paint" | "race" | "career";
/** Tabs that open after the Street Rival intro race is won. */
export const TUTORIAL_LOCKED_TABS: Tab[] = ["dyno", "drivetrain", "career"];

/** What the drag strip screen is racing: a career event, or a free run against any unlocked rival. */
export interface RaceConfig {
  eventId: string | null;
  rivalId: string;
  distance: RaceDistance;
}
export type Quality = "ultra" | "high" | "medium" | "low";
export interface Settings {
  quality: Quality;
  /** Automatically choose a safe tier for this device and lower it if performance drops. */
  qualityAuto: boolean;
  sound: boolean;
  volume: number;
  /** Clicks and workshop sound effects. */
  uiSound: boolean;
  units: Units;
  /** Shift automatically at the ideal point in races. */
  autoShift: boolean;
  /** Skip the pre-race controls guide on future races. */
  raceControlsHintDismissed: boolean;
}
export type CameraView = "exterior" | "bay" | "dyno" | "paint" | "install" | SlotId;

/** A bought part traveling from the bench onto the car. */
export interface PartSwap {
  slot: SlotId;
  oldId: string;
  newId: string;
  started: number;
}

const SAVE_KEY = "automech.save.v1";
const SETTINGS_KEY = "automech.settings.v1";
// Medium is the normal default; first-run low-memory devices are assigned Low automatically.
const DEFAULT_SETTINGS: Settings = { quality: "medium", qualityAuto: true, sound: true, volume: 0.7, uiSound: true, units: defaultUnits(), autoShift: false, raceControlsHintDismissed: false };

/** US, Liberia and Myanmar browsers default to imperial; everyone else metric. */
function defaultUnits(): Units {
  try {
    const lang = typeof navigator === "undefined" ? "" : navigator.language || "";
    return /-(US|LR|MM)$/i.test(lang) ? "imperial" : "metric";
  } catch {
    return "metric";
  }
}

/** Conservative first-run tier for memory- and CPU-constrained Chromebooks/laptops. */
export function recommendedQuality(
  deviceMemoryGb: number | undefined,
  cpuCores: number | undefined,
): Quality {
  if ((deviceMemoryGb !== undefined && deviceMemoryGb <= 4) || (cpuCores !== undefined && cpuCores <= 2)) {
    return "low";
  }
  return "medium";
}

function loadSettings(): Settings {
  try {
    const raw = JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? "null") as Partial<Settings> | null;
    const fallbackQuality = recommendedQuality(
      typeof navigator !== "undefined" && "deviceMemory" in navigator && typeof navigator.deviceMemory === "number"
        ? navigator.deviceMemory
        : undefined,
      typeof navigator !== "undefined" && typeof navigator.hardwareConcurrency === "number"
        ? navigator.hardwareConcurrency
        : undefined,
    );
    if (!raw) return { ...DEFAULT_SETTINGS, quality: fallbackQuality };
    const validQuality = raw.quality === "low" || raw.quality === "medium" || raw.quality === "high" || raw.quality === "ultra";
    const legacyManualQuality = raw.quality === "low" || raw.quality === "high" || raw.quality === "ultra";
    const qualityAuto = typeof raw.qualityAuto === "boolean" ? raw.qualityAuto : !legacyManualQuality;
    return {
      quality: qualityAuto ? fallbackQuality : validQuality ? raw.quality : fallbackQuality,
      qualityAuto,
      sound: typeof raw.sound === "boolean" ? raw.sound : DEFAULT_SETTINGS.sound,
      volume: typeof raw.volume === "number" && raw.volume >= 0 && raw.volume <= 1 ? raw.volume : DEFAULT_SETTINGS.volume,
      uiSound: typeof raw.uiSound === "boolean" ? raw.uiSound : DEFAULT_SETTINGS.uiSound,
      units: raw.units === "imperial" || raw.units === "metric" ? raw.units : DEFAULT_SETTINGS.units,
      autoShift: typeof raw.autoShift === "boolean" ? raw.autoShift : DEFAULT_SETTINGS.autoShift,
      raceControlsHintDismissed: typeof raw.raceControlsHintDismissed === "boolean" ? raw.raceControlsHintDismissed : DEFAULT_SETTINGS.raceControlsHintDismissed,
    };
  } catch {
    const memory = typeof navigator !== "undefined" && "deviceMemory" in navigator && typeof navigator.deviceMemory === "number"
      ? navigator.deviceMemory
      : undefined;
    const cores = typeof navigator !== "undefined" && typeof navigator.hardwareConcurrency === "number"
      ? navigator.hardwareConcurrency
      : undefined;
    return { ...DEFAULT_SETTINGS, quality: recommendedQuality(memory, cores) };
  }
}

interface Store {
  game: GameState;
  loaded: boolean;
  tab: Tab;
  selectedSlot: SlotId;
  view: CameraView;
  hoodOpen: boolean;
  hoveredSlot: SlotId | null;
  /** Result of the previous completed dyno run, for before/after comparison. */
  baseline: SimResult | null;
  lastResult: SimResult | null;
  settings: Settings;
  /** True while a dyno pull is running; the UI locks part changes. */
  dynoRunning: boolean;
  load: () => Promise<void>;
  setSettings: (s: Partial<Settings>) => void;
  setDynoRunning: (r: boolean) => void;
  updateCosmetics: (c: Partial<Cosmetics>) => void;
  resetSave: () => void;
  setTab: (t: Tab) => void;
  selectSlot: (s: SlotId, focus?: boolean) => void;
  setView: (v: CameraView) => void;
  setHoodOpen: (o: boolean) => void;
  setHovered: (s: SlotId | null) => void;
  buy: (id: string) => void;
  research: (projectId: string) => boolean;
  sell: (id: string) => void;
  install: (id: string) => void;
  updateTune: (t: Partial<Tune>) => void;
  completeDynoRun: () => void;
  submit: (challengeId: string) => SubmitOutcome;
  /** Drag strip screen; null when not racing. */
  race: RaceConfig | null;
  /** Live bench-to-bay install. The build updates when the new part lands. */
  partSwap: PartSwap | null;
  startRace: (cfg: RaceConfig) => void;
  exitRace: () => void;
  /** Record a finished run; pays purses and counts as a measured run of the current build. */
  finishRace: (cfg: RaceConfig, result: { won: boolean; totalS: number | null; foul: boolean }) => RaceOutcome | null;
  /** Credits from a rewarded ad (or a doubled purse). */
  grantCredits: (amount: number) => void;
  watchAdReward: () => void;
  skipTutorial: () => void;
  setGuideStep: (guideStep: GuideStep) => void;
  nextGuideStep: () => void;
}

function persist(game: GameState) {
  const raw = serialize(game);
  void getGamePlatform()
    .save(SAVE_KEY, raw)
    .catch((error: unknown) => console.error("Game save failed:", error));
}

export const useGame = create<Store>((set, get) => {
  const commit = (game: GameState) => {
    set({ game });
    persist(game);
  };
  return {
    game: newGame(),
    loaded: false,
    tab: "workshop",
    selectedSlot: "intake",
    view: "exterior",
    hoodOpen: false,
    hoveredSlot: null,
    baseline: null,
    lastResult: null,
    settings: DEFAULT_SETTINGS,
    dynoRunning: false,
    setSettings: (partial) => {
      const settings = { ...get().settings, ...partial };
      set({ settings });
      uiSound.configure({ enabled: settings.sound && settings.uiSound, volume: settings.volume });
      raceSound.configure({ enabled: settings.sound, volume: settings.volume });
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      } catch {
        /* ignore */
      }
    },
    setDynoRunning: (dynoRunning) => set({ dynoRunning }),
    updateCosmetics: (c) => {
      uiSound.spray();
      commit(setCosmetics(get().game, c));
    },
    load: async () => {
      const raw = await getGamePlatform().load(SAVE_KEY);
      const game = deserialize(raw);
      const lastResult = game.lastRunKey ? simulate(game.build, game.tune) : null;
      const settings = loadSettings();
      uiSound.configure({ enabled: settings.sound && settings.uiSound, volume: settings.volume });
      raceSound.configure({ enabled: settings.sound, volume: settings.volume });
      set({ game, loaded: true, lastResult, settings, tab: game.tutorial === "done" ? "workshop" : "workshop", selectedSlot: game.tutorial === "done" ? "intake" : "turbo" });
    },
    resetSave: () => {
      const game = newGame();
      commit(game);
      set({ baseline: null, lastResult: null, tab: "workshop", view: "exterior", hoodOpen: false, hoveredSlot: null, race: null, partSwap: null, selectedSlot: "turbo" });
    },
    setTab: (tab) => {
      if (get().dynoRunning && tab !== get().tab) return;
      if (get().game.tutorial !== "done" && TUTORIAL_LOCKED_TABS.includes(tab)) return uiSound.deny();
      if (tab !== get().tab) uiSound.tab(tab);
      if (tab === "paint") {
        set({ tab, view: "paint", hoodOpen: false });
        return;
      }
      const cur = get().view;
        const view: CameraView = tab === "dyno" ? "dyno" : tab === "drivetrain" ? "drivetrain" : tab === "workshop" ? (cur === "dyno" || cur === "drivetrain" ? "bay" : cur) : "exterior";
      set({ tab, view, hoodOpen: view !== "exterior" ? true : get().hoodOpen });
    },
    selectSlot: (selectedSlot, focus = true) => {
      if (get().dynoRunning) return;
      if (selectedSlot !== get().selectedSlot) uiSound.select(selectedSlot);
      set(focus ? { selectedSlot, view: selectedSlot, hoodOpen: true, tab: "workshop" } : { selectedSlot });
    },
    setView: (view) => {
      if (view !== get().view) uiSound.look();
      set({ view, hoodOpen: view === "exterior" ? get().hoodOpen : view === "paint" ? false : true });
    },
    setHoodOpen: (hoodOpen) => {
      if (hoodOpen !== get().hoodOpen) uiSound.hood(hoodOpen);
      set({ hoodOpen });
    },
    setHovered: (hoveredSlot) => {
      if (hoveredSlot && hoveredSlot !== get().hoveredSlot) uiSound.peek(hoveredSlot);
      set({ hoveredSlot });
    },
    buy: (id) => {
      const next = buyPart(get().game, id);
      if (next === get().game) return uiSound.deny();
      uiSound.buy();
      commit(next);
    },
    research: (projectId) => {
      const current = get().game;
      const next = startResearch(current, projectId);
      if (next === current) {
        uiSound.deny();
        return false;
      }
      uiSound.buy();
      commit(next);
      return true;
    },
    sell: (id) => {
      const next = sellPart(get().game, id);
      if (next === get().game) return uiSound.deny();
      uiSound.sell();
      commit(next);
    },
    install: (id) => {
      if (get().dynoRunning || get().partSwap) return uiSound.deny();
      const game = get().game;
      const part = findPart(id);
      if (!part || !game.owned.includes(id)) return uiSound.deny();
      if (game.build[part.slot] === id) return uiSound.deny();
      const next = installPart(game, id);
      if (next === game) return uiSound.deny();
      uiSound.install(part.slot);
      const started = performance.now();
      set({
        partSwap: { slot: part.slot, oldId: game.build[part.slot], newId: id, started },
        tab: "workshop",
        view: "install",
        hoodOpen: true,
        selectedSlot: part.slot,
      });
      window.setTimeout(() => {
        const live = get();
        if (live.partSwap?.started !== started) return;
        commit(next);
        set({ partSwap: null, view: part.slot });
      }, 2400);
    },
    updateTune: (t) => {
      if (get().dynoRunning) return;
      commit(setTune(get().game, t));
    },
    completeDynoRun: () => {
      const { game, lastResult } = get();
      const result = simulate(game.build, game.tune);
      commit(recordDynoRun(game));
      set({ baseline: lastResult, lastResult: result });
    },
    submit: (challengeId) => {
      const out = submitChallenge(get().game, challengeId);
      if (out.evaluation?.grade) uiSound.gradeAward(out.evaluation.grade);
      else uiSound.deny();
      if (out.state !== get().game) commit(out.state);
      return out;
    },
    race: null,
    partSwap: null,
    startRace: (race) => {
      if (get().dynoRunning) return uiSound.deny();
      set({ race });
    },
    exitRace: () => {
      raceSound.stopAll();
      set({ race: null });
    },
    finishRace: (cfg, result) => {
      let game = get().game;
      let out: RaceOutcome | null = null;
      if (!result.foul) {
        // A completed run measures the current build like a track test.
        game = recordDynoRun(game);
        set({ baseline: get().lastResult, lastResult: simulate(game.build, game.tune) });
      }
      if (cfg.eventId) {
        out = recordRace(game, cfg.eventId, { won: result.won && !result.foul, totalS: result.foul ? null : result.totalS });
        game = out.state;
      } else if (!result.foul) {
        game = recordFreeRace(game, `free:${cfg.rivalId}:${cfg.distance}`, result.totalS);
      }
      commit(game);
      return out;
    },
    grantCredits: (amount) => {
      const next = addCredits(get().game, amount);
      if (next === get().game) return;
      raceSound.cash();
      commit(next);
    },
    watchAdReward: () => get().grantCredits(AD_REWARD),
    skipTutorial: () => {
      trackTutorialAbandoned(get().game, "skipped");
      commit(finishTutorial(get().game));
    },
    setGuideStep: (guideStep) => commit({ ...get().game, guideStep }),
    nextGuideStep: () => commit(advanceGuide(get().game)),
  };
});
