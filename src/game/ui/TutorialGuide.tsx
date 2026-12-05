import { ArrowRight, BookOpen, Check, Flag, ShoppingCart, Wrench } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { purchaseBlock } from "../sim/economy";
import { GUIDE_STEPS, resolvedGuideStep, type GuideStep } from "../sim/onboarding";
import { useGame, type Tab } from "../store";

const LESSONS: Record<Exclude<GuideStep, "done">, { title: string; text: string; detail: string; tab: Tab }> = {
  welcome: { title: "You're racing first", text: "Tap Race and you're on the strip against Kai, an easy rival. Hints show up on the track — no homework first.", detail: "Hold gas, launch when the light goes green, and shift when the game pauses and says SHIFT NOW.", tab: "race" },
  buy: { title: "Buy one upgrade", text: "Open the shop and buy the small turbo. It shows up on the bench — you don't bolt it on from a menu.", detail: "Leave the rest of your cash for the next race. One upgrade at a time.", tab: "workshop" },
  install: { title: "Watch it go on the car", text: "Press Fit it. The new part lands on the bench, the old one comes out of the engine, then the new one goes in.", detail: "Point at parts in the engine bay. They light up and tell you what they are.", tab: "workshop" },
  controls: { title: "How to drive", text: "Hold GAS to rev. Launch on the green light. Shift up when the lights flash.", detail: "Too little rev and you bog. Too much and the tyres smoke. Shift when it says so, not way after.", tab: "race" },
  race: { title: "Beat Kai", text: "Win the quarter mile. You get paid, then we'll point at the one upgrade to buy next.", detail: "Lost? Run it again. The hint on screen tells you what to fix.", tab: "race" },
  dyno: { title: "See how strong the car is", text: "The dyno is a power test. Hit start, let it finish, then read what it says to fix.", detail: "A better computer unlocks extra settings. After you change a part, run the test again before you hand the car to a customer.", tab: "dyno" },
  drivetrain: { title: "Get the power to the tyres", text: "This screen is the gears. Shorter gears jump off the line. Longer gears go faster in that gear.", detail: "The gearbox you bought decides which gears you can change. Tyres, clutch and which wheels drive all change how hard you can launch.", tab: "drivetrain" },
  paint: { title: "Make it look like yours", text: "Paint, wheels, stripes and glow are here. Body kits and wings also change how the car drives.", detail: "More downforce sticks the car down, but more drag can make the straight slower. Paint colour does not add power.", tab: "paint" },
  career: { title: "Race, or build for customers", text: "Two paths. Racing is you versus tougher rivals. Building is customer jobs: hit their goals, get paid, unlock new parts.", detail: "Customer money and race money both buy parts. Free run is practice — no payout, any rival you have unlocked.", tab: "career" },
  saving: { title: "Your progress is saved", text: "Cash, parts, paint and races save themselves. Come back and you pick up where you left off.", detail: "If you clear this browser's data, the save goes with it. Reset save starts a brand new garage.", tab: "workshop" },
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
          <Button size="sm" disabled={blocked !== null} onClick={() => buy("turbo-t25")}><ShoppingCart /> Buy the small turbo · $2,400</Button>
        ) : step === "install" ? (
          <Button size="sm" onClick={() => install("turbo-t25")}><Wrench /> Fit it on the car</Button>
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