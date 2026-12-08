import type { GhostSample, RaceDistance } from "./sim/race";

const KEY = "automech.playerGhost.v1";

export interface SavedGhost {
  totalS: number;
  samples: GhostSample[];
  paint: string;
}

type Book = Partial<Record<RaceDistance, SavedGhost>>;

function readBook(): Book {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Book | null;
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
}

/** The player's own fastest run on this distance, or null if they have none yet. */
export function loadPlayerGhost(distance: RaceDistance): SavedGhost | null {
  const ghost = readBook()[distance];
  if (!ghost || !Array.isArray(ghost.samples) || ghost.samples.length < 2 || !(ghost.totalS > 0)) return null;
  return ghost;
}

/** Keep the trace only when it is faster than the one already stored. */
export function savePlayerGhost(distance: RaceDistance, ghost: SavedGhost): void {
  if (!(ghost.totalS > 0) || ghost.samples.length < 2) return;
  try {
    const book = readBook();
    const prev = book[distance];
    if (prev && prev.totalS <= ghost.totalS) return;
    book[distance] = ghost;
    localStorage.setItem(KEY, JSON.stringify(book));
  } catch {
    /* private mode or a full disk — the race still counts */
  }
}
