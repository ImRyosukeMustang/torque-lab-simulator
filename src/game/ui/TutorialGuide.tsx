import { ArrowRight, BookOpen, Check, Flag, ShoppingCart, Wrench } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { purchaseBlock } from "../sim/economy";
import { GUIDE_STEPS, resolvedGuideStep, type GuideStep } from "../sim/onboarding";
import { useGame, type Tab } from "../store";

const LESSONS: Record<Exclude<GuideStep, "done">, { title: string; text: string; detail: string; tab: Tab }> = {
  welcome: { title: "Welcome to your workshop", text: "Build a faster car, drive it yourself, and earn credits for upgrades. We'll start by beating Kai, your 220 hp Street Rival.", detail: "You have $3,000. Buying a part puts it in your inventory; installing it changes the car. Your first turbo costs $2,400.", tab: "workshop" },
  buy: { title: "Buy your first turbo", text: "Choose Turbo in the workshop, then buy the AT-25 for $2,400. Keep the remaining $600 for later.", detail: "Don't spend your starter fund on other parts yet. The AT-25 and starter tune can beat Kai.", tab: "workshop" },
  install: { title: "Fit the part you bought", text: "The turbo is yours, but buying doesn't fit it. Press Install on the AT-25 to bolt it onto the engine.", detail: "The starter boost target is already ready. You don't need to buy an ECU or change the tune for this race.", tab: "workshop" },
  controls: { title: "Learn the launch and shifts", text: "Hold W / ↑ or GAS to rev into the tachometer's green arc. Wait for the green light, then press Space / → or LAUNCH.", detail: "Keep holding gas. Press Space / → or Up when the shift lights flash; Shift / ← shifts down. Leaving before green is a foul. Q or Quit returns to the workshop.", tab: "race" },
  race: { title: "Beat your Street Rival", text: "Race Kai over the quarter mile. A win earns a purse and opens Dyno Lab, Drivetrain and Career.", detail: "Lost? Rematch and try again. Too few revs bog the engine; too many spin the tyres. Shift near the flashing lights, not at the limiter.", tab: "race" },
  dyno: { title: "Measure before you tune", text: "Dyno Lab measures power, torque and reliability. Start a pull, let it finish, then read the warnings and suggested fixes.", detail: "Upgraded ECU hardware unlocks calibration. After changing parts or tuning, run another test before submitting a contract.", tab: "dyno" },
  drivetrain: { title: "Make the power reach the road", text: "Drivetrain shows gear speeds and driving force. Shorter gears accelerate harder; longer gears give more speed in each gear.", detail: "Gearbox hardware decides which ratios you can adjust. Tyres, clutch, differential, drive layout and weight all influence traction and acceleration.", tab: "drivetrain" },
  paint: { title: "Make the car your own", text: "Paint & Body changes paint, finish, wheels, stripes and underglow. Body kits, wings and tyres also change the car's performance.", detail: "The wind tunnel compares drag and downforce. Extra downforce helps grip, but added drag can slow a straight-line run. Colour alone doesn't add horsepower.", tab: "paint" },
  career: { title: "Two careers: racer and builder", text: "You now have two paths. The Racing Career climbs the rival ladder on the Drag Strip; the Builder / Designer Career takes client contracts with performance and budget targets that pay credits, parts and research points.", detail: "Spend research points on blueprints, then buy the unlocked parts. On Drag Strip, career wins pay purses; Free run lets you choose rated rivals and distances without a purse.", tab: "career" },
  saving: { title: "Keep your progress", text: "Parts, tuning, credits, race records, research, appearance and this tutorial save automatically after changes. Continue resumes your career.", detail: "On supported portals, the game also uses platform storage. Browser-only progress belongs to this browser; clearing its data erases it. If storage is blocked, progress lasts only this session. Reset save starts over.", tab: "workshop" },
};

export function TutorialGuide() {
  const game = useGame((s) => s.game);
  const step = resolvedGuideStep(game);
  const setStep = useGame((s) => s.setGuideStep);
  const next = useGame((s) => s.nextGuideStep);
  const setTab = useGame((s) => s.setTab);
  const selectSlot = useGame((s) => s.selectSlot);
  const buy = useGame((s) => s.buy);
  const install = useGame((s) => s.install);
  const startRace = useGame((s) => s.startRace);
  const skip = useGame((s) => s.skipTutorial);

  useEffect(() => {
    if (step !== game.guideStep) setStep(step);
  }, [step, game.guideStep, setStep]);
  useEffect(() => {
    if (step === "done") return;
    setTab(LESSONS[step].tab);
    if (step === "buy" || step === "install") selectSlot("turbo", false);
  }, [step, setTab, selectSlot]);

  if (step === "done") return null;
  const lesson = LESSONS[step];
  const blocked = purchaseBlock(game, "turbo-t25");
  return (
    <section aria-label="New player tutorial" className="border-b border-primary/40 bg-primary/10 p-4">
      <div className="mb-2 flex items-center justify-between gap-3 text-primary">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase"><BookOpen className="size-4" /> Guided start</span>
        <span className="font-mono text-xs">{GUIDE_STEPS.indexOf(step) + 1} / 10</span>
      </div>
      <h2 className="font-display text-xl font-semibold">{lesson.title}</h2>
      <p className="mt-2 text-sm leading-relaxed">{lesson.text}</p>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{lesson.detail}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {step === "buy" ? (
          <Button size="sm" disabled={blocked !== null} onClick={() => buy("turbo-t25")}><ShoppingCart /> Buy AT-25 · $2,400</Button>
        ) : step === "install" ? (
          <Button size="sm" onClick={() => install("turbo-t25")}><Wrench /> Install AT-25</Button>
        ) : step === "race" ? (
          <Button size="sm" variant="race" onClick={() => startRace({ eventId: "r1", rivalId: "kai", distance: "quarter" })}><Flag /> Race Kai</Button>
        ) : (
          <Button size="sm" onClick={next}>{step === "saving" ? <Check /> : <ArrowRight />}{step === "welcome" ? "Let's build" : step === "controls" ? "Ready to race" : step === "saving" ? "Finish tutorial" : "Next lesson"}</Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => { skip(); setStep("done"); }}>Skip tutorial</Button>
      </div>
      {step === "buy" && blocked === "credits" && <p className="mt-2 text-xs text-muted-foreground">Not enough credits? Sell unused bought parts in the workshop, or skip the tutorial to continue your career.</p>}
    </section>
  );
}