/**
 * Kept as a small compatibility wrapper for existing race-entry call sites.
 *
 * Starting or retrying a race must never trigger a forced mid-game ad: tuning,
 * testing and rematching are core gameplay loops. The results screen already
 * offers an optional rewarded ad to double an earned race purse after a win.
 */
export async function beginRaceAttempt(start: () => void): Promise<boolean> {
  start();
  return true;
}
