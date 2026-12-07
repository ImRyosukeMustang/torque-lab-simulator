import { setMasterMuted } from "./audioCore";
import { showMidgameAd } from "./crazygames";
import { getGamePlatform } from "./platform";

let raceAttempts = 0;
let raceBreakBusy = false;

/**
 * First race starts immediately. Later attempts ask the portal for a mid-game video, then start.
 * Skip when the player already watched a rewarded ad on the same results card.
 */
export async function beginRaceAttempt(start: () => void, opts?: { skipAd?: boolean }): Promise<boolean> {
  if (raceBreakBusy) return false;
  raceBreakBusy = true;
  raceAttempts += 1;
  try {
    if (raceAttempts > 1 && !opts?.skipAd) {
      const platform = getGamePlatform();
      try {
        platform.gameplayStop();
        setMasterMuted(true);
        await showMidgameAd();
      } catch (error) {
        console.error("Midgame ad failed:", error);
      } finally {
        setMasterMuted(false);
        platform.gameplayStart();
      }
    }
    start();
    return true;
  } finally {
    raceBreakBusy = false;
  }
}
