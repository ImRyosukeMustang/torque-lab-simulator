import { Check, Flag, Gauge, Lock, Medal, Timer, Trophy, Wrench } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { configKey } from "../sim/economy";
import { getPart } from "../sim/parts";
import { builderCareerProgress, racingCareerProgress } from "../sim/careerProgress";
import { isRaceUnlocked, makeRaceCar, purseFor, RACE_DISTANCE_LABEL, RACE_EVENTS, RIVALS, rivalGhost, rivalPower, rivalRating, ratingTier, type RaceDistance } from "../sim/race";
import { beginRaceAttempt } from "../raceBreak";
import { useGame } from "../store";
import { pressure } from "../units";
import { fmtCredits } from "./format";

const DISTANCES: RaceDistance[] = ["quarter", "half", "mile"];

/** Street Rival intro: the 30-second hook before the full workshop opens. */
export function StreetRivalCard() {
  const game = useGame((s) => s.game);
  const selectSlot = useGame((s) => s.selectSlot);
  const startRace = useGame((s) => s.startRace);
  const skip = useGame((s) => s.skipTutorial);
  const units = useGame((s) => s.settings.units);
  const turbo = getPart("turbo", game.build.turbo).maximumFlow > 0;
  const boostSet = turbo && game.tune.boostTarget >= 0.4;
  const steps = [
    {
      done: turbo,
      label: "Put the small turbo on",
      detail: "Open Turbo, buy the small one, then fit it on the car.",
      action: !turbo ? <Button size="sm" variant="outline" data-sound="none" onClick={() => selectSlot("turbo")}><Wrench /> Turbo parts</Button> : null,
    },
    {
      done: boostSet,
      label: `Check the boost target (${pressure(game.tune.boostTarget, units)})`,
      detail: "About 0.4 bar of boost is enough to start. You can buy a better computer later.",
      action: turbo && !boostSet ? <Button size="sm" variant="outline" data-sound="none" onClick={() => selectSlot("ecu")}>Computer</Button> : null,
    },
    {
      done: false,
      label: "Beat Kai over the quarter mile",
      detail: "Go on the green light and shift when it says so. That first win pays you.",
      action: <Button size="sm" variant="race" onClick={() => void beginRaceAttempt(() => startRace({ eventId: "r1", rivalId: "kai", distance: "quarter" }))}><Flag /> Race</Button>,
    },
  ];
  const activeStep = steps.findIndex((step) => !step.done);
  const completedSteps = steps.filter((step) => step.done).length;
  return (
    <section className="space-y-3 rounded-lg border border-primary/50 bg-gradient-to-br from-primary/15 via-card to-card p-4 shadow-glow">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">First-build walkthrough</div>
        <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[10px] text-primary">
          {completedSteps} / 3 complete
        </span>
      </div>
      <h2 className="font-display text-2xl font-bold leading-tight">Your rival's car makes 220 hp.</h2>
      <p className="text-sm text-muted-foreground">Follow the three steps to build a race-ready car. Your $3,000 starter fund covers the turbo; winning opens the full workshop and career ladder.</p>
      <ol className="space-y-2">
        {steps.map((st, i) => (
          <li key={st.label} className={cn("rounded-md border px-3 py-2 transition-colors", i === activeStep ? "border-primary/50 bg-primary/5" : "border-border bg-card/70")}>
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2 text-sm">
                <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold", st.done ? "border-success bg-success/20 text-success" : i === activeStep ? "border-primary text-primary" : "border-border text-muted-foreground")}>
                {st.done ? <Check className="h-3 w-3" /> : i + 1}
                </span>
                <span className={cn(st.done ? "text-muted-foreground" : "text-foreground")}>{st.label}</span>
              </span>
              {st.action}
            </div>
            <p className="ml-7 mt-1 text-[11px] leading-relaxed text-muted-foreground">{st.detail}</p>
          </li>
        ))}
      </ol>
      <div className="rounded-md border border-border/70 bg-background/50 p-3">
        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">First race controls</div>
        <div className="grid grid-cols-1 gap-1.5 text-[11px] leading-relaxed text-muted-foreground sm:grid-cols-3">
          <p><span className="font-semibold text-foreground">Rev:</span> hold W / ↑ or GAS into the green arc.</p>
          <p><span className="font-semibold text-foreground">Launch + upshift:</span> Space / → or tap LAUNCH / SHIFT.</p>
          <p><span className="font-semibold text-foreground">Downshift:</span> Shift / ← or tap SHIFT DOWN.</p>
        </div>
      </div>
      <button className="text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline" onClick={skip}>
        I know my way around: skip the intro
      </button>
    </section>
  );
}

export function RacePanel() {
  const game = useGame((s) => s.game);
  const startRace = useGame((s) => s.startRace);
  const settings = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const setTab = useGame((s) => s.setTab);
  const key = configKey(game.build, game.tune);
  // Launch window and shift points for the current build (recomputed only when the build changes).
  const car = useMemo(() => makeRaceCar(game.build, game.tune), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  // Free run: every rival is open, strongest last, so players pick their own challenge.
  const field = useMemo(() => [...RIVALS].sort((a, b) => rivalRating(a.id) - rivalRating(b.id)), []);
  const [freeRival, setFreeRival] = useState("kai");
  const [freeDist, setFreeDist] = useState<RaceDistance>("quarter");
  const powers = useMemo(() => Object.fromEntries(RIVALS.map((r) => [r.id, rivalPower(r.id)])), []);
  const wins = Object.values(game.raceWins).filter((n) => n > 0).length;
  const racing = racingCareerProgress(game.raceWins);
  const builder = builderCareerProgress(game.progress);

  return (
    <div className="space-y-4 p-4">
      <div>
        <h2 className="font-display text-2xl font-semibold leading-none">
          Racing Career
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Beat other drivers for prize money. Customer jobs unlock parts. Racing pays for them.
        </p>
      </div>
      {game.tutorial !== "done" && game.guideStep === "done" && <StreetRivalCard />}
      <section className="grid gap-2 sm:grid-cols-2" aria-label="Career tracks">
        <div className="rounded-md border border-primary/45 bg-primary/10 p-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
              Racing Career
            </h3>
            <span className="font-mono text-xs">
              {racing.completed}/{racing.total}
            </span>
          </div>
          <p className="mt-1 font-display text-lg font-semibold">{racing.rank}</p>
          <p className="text-[11px] text-muted-foreground">
            {racing.nextRank
              ? `${racing.nextRankAt! - racing.completed} wins to ${racing.nextRank}`
              : "You beat every rival"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTab("career")}
          className="rounded-md border border-border bg-card p-3 text-left transition-colors hover:border-primary/40"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em]">
              Build for people
            </h3>
            <span className="font-mono text-xs">
              {builder.completed}/{builder.total}
            </span>
          </div>
          <p className="mt-1 font-display text-lg font-semibold">{builder.rank}</p>
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
            {builder.completed
              ? "Jobs pay you with parts and research points"
              : "Try your first customer job"}{" "}
            <Wrench className="h-3 w-3" />
          </p>
        </button>
      </section>
      {game.tutorial === "done" && builder.completed === 0 && (
        <section className="rounded-md border border-primary/35 bg-primary/5 p-3">
          <h3 className="font-display text-lg font-semibold">You can race or build</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Keep racing harder drivers, or switch to customer jobs to unlock new parts. Your money and your car stay with you either way.
          </p>
          <Button className="mt-2 w-full" variant="outline" onClick={() => setTab("career")}>
            <Wrench /> Build for people
          </Button>
        </section>
      )}

      <section className="grid grid-cols-3 gap-2 font-mono text-xs tabular">
        <div className="rounded-md border border-border bg-card px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Launch</div>
          <div className="text-base">{car.idealLaunchRpm.toLocaleString("en-US")}</div>
          <div className="text-[10px] text-muted-foreground">rpm ideal</div>
        </div>
        <div className="col-span-2 rounded-md border border-border bg-card px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Shift points</div>
          <div className="truncate text-base">{car.shiftRpm.map((r) => (r / 1000).toFixed(1)).join(" · ") || "—"}</div>
          <div className="text-[10px] text-muted-foreground">x1000 rpm, gear 1 up</div>
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Ranked rival ladder · {wins} of {RACE_EVENTS.length} won
        </h3>
        {RACE_EVENTS.map((ev, i) => {
          const open = isRaceUnlocked(ev.id, game.raceWins);
          const rival = RIVALS.find((r) => r.id === ev.rival)!;
          const won = game.raceWins[ev.id] ?? 0;
          const best = game.raceBest[ev.id];
          const ghost = open ? rivalGhost(ev.rival, ev.distance) : null;
          return (
            <div key={ev.id} className={cn("rounded-md border bg-card p-3", won ? "border-tree-green/40" : open ? "border-primary/40" : "border-border opacity-60")}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-muted-foreground">{i + 1}</span>
                    <span className="font-display text-lg font-semibold leading-tight">{ev.title}</span>
                    {won > 0 && <Medal className="h-4 w-4 text-tree-green" aria-label="Won" />}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    vs <span className="text-ghost">{rival.name}</span> · {rival.car} ({Math.round(powers[rival.id] ?? 0)} hp) · {RACE_DISTANCE_LABEL[ev.distance]}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-3 font-mono text-[11px] tabular text-muted-foreground">
                    {ghost?.totalS && (
                      <span>
                        <Timer className="mr-0.5 inline h-3 w-3" /> rival {ghost.totalS.toFixed(2)} s
                      </span>
                    )}
                    {best !== undefined && <span className="text-foreground">best {best.toFixed(2)} s</span>}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="font-mono text-xs text-primary">{fmtCredits(purseFor(ev, won))}</span>
                  {open ? (
                    <Button size="sm" variant={won ? "outline" : "race"} onClick={() => void beginRaceAttempt(() => startRace({ eventId: ev.id, rivalId: ev.rival, distance: ev.distance }))}>
                      <Flag /> {won ? "Rematch" : "Race"}
                    </Button>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Lock className="h-3 w-3" /> Win #{i}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <p className="text-[11px] text-muted-foreground">Win a race to earn the full prize. Rematches earn 10%.</p>
      </section>

      <section className="space-y-3 rounded-md border border-border bg-card p-3">
        <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          <Gauge className="h-3.5 w-3.5" /> Free run
        </h3>
        <p className="text-[11px] text-muted-foreground">Choose any rival and race any distance. Free runs have no prize, but your best time is saved.</p>
        <ul className="max-h-80 space-y-1 overflow-y-auto pr-1" aria-label="Choose a rival">
          {field.map((r) => {
            const rating = rivalRating(r.id);
            const q = rivalGhost(r.id, "quarter").totalS;
            const on = freeRival === r.id;
            return (
              <li key={r.id}>
                <button type="button" data-sound="select" aria-pressed={on} onClick={() => setFreeRival(r.id)} className={cn("flex w-full items-center gap-3 rounded-md border px-2.5 py-1.5 text-left", on ? "border-ghost/70 bg-ghost/15" : "border-border hover:border-ghost/40")}>
                  <span className={cn("flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-md border font-mono leading-none", on ? "border-ghost text-ghost" : "border-border text-foreground")}>
                    <span className="text-sm font-semibold tabular">{rating}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-1.5">
                      <span className="text-sm font-semibold">{r.name}</span>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{ratingTier(rating)}</span>
                    </span>
                    <span className="block truncate text-[11px] text-muted-foreground">{r.car} · {r.tagline}</span>
                  </span>
                  <span className="shrink-0 text-right font-mono text-[11px] tabular text-muted-foreground">
                    <span className="block text-foreground">{Math.round(powers[r.id] ?? 0)} hp</span>
                    <span className="block">{q ? `${q.toFixed(2)} s` : "—"}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="grid grid-cols-3 gap-1.5">
          {DISTANCES.map((d) => (
            <button key={d} type="button" data-sound="select" aria-pressed={freeDist === d} onClick={() => setFreeDist(d)} className={cn("rounded-md border px-2 py-1.5 text-xs font-medium", freeDist === d ? "border-primary/60 bg-primary/15 text-foreground" : "border-border text-muted-foreground hover:text-foreground")}>
              {RACE_DISTANCE_LABEL[d]}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-muted-foreground">
            best {game.raceBest[`free:${freeRival}:${freeDist}`]?.toFixed(2) ?? "—"} s
          </span>
          <Button size="sm" onClick={() => void beginRaceAttempt(() => startRace({ eventId: null, rivalId: freeRival, distance: freeDist }))}>
            <Trophy /> Free run
          </Button>
        </div>
      </section>

      <section className="space-y-2 rounded-md border border-border bg-card p-3 text-xs">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Driving</h3>
        <ul className="space-y-1 text-muted-foreground">
          <li><span className="text-foreground">Gas:</span> hold W or ↑ (or the GAS pedal). Let go a little to reduce wheelspin.</li>
          <li><span className="text-foreground">Launch / shift up:</span> Space or →. Leaving before green is a red light.</li>
          <li><span className="text-foreground">Shift down:</span> Shift or ←.</li>
          <li>Rev into the <span className="text-tree-green">green arc</span> before launch. Too low is slow; too high spins the tires.</li>
          <li>Shift when the lights flash. Shift too soon and you lose power; too late and you hit the rev limit.</li>
        </ul>
        <label className="flex items-center justify-between gap-2 pt-1">
          <span className="text-sm">Auto-shift assist</span>
          <Switch checked={settings.autoShift} onCheckedChange={(autoShift) => setSettings({ autoShift })} aria-label="Auto-shift assist" />
        </label>
      </section>
    </div>
  );
}
