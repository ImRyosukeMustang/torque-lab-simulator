# AUTOMECH: Torque Lab

AUTOMECH is a browser-based, single-player engine-building and drag-racing game. Build and tune a car, test how your changes affect its simulated performance, then take it to the strip against a ladder of rival ghosts.

The project’s goal is to make the garage and the race parts of one coherent experience: car parts have physical trade-offs, race results depend on the build and the driver, and progression gives players a reason to keep refining their car. The current game is a work in progress; it is not an online multiplayer game and has one procedural car chassis.

## What you can play

- **Workshop and engine simulation:** install and tune engine parts, then inspect engine behavior in the dyno lab. The simulation includes fuel, boost, temperature, reliability, and other interacting systems.
- **Drivetrain tuning:** configure transmissions, gearing, clutch, differential, and drivetrain layout, with live charts and track testing.
- **Career and onboarding:** follow a guided Street Rival build, then progress through career contracts and a race ladder.
- **Manual drag racing:** race rival ghosts over the quarter mile, half mile, or one mile. Manage the launch and shift timing yourself, or enable auto-shift assist.
- **Garage customization:** change paint, finish, wheels, stripes, tint, and lighting. Fit body parts such as wings and aero kits that can affect mass and aerodynamic performance.
- **Settings and feedback:** choose metric or imperial units, adjust graphics quality and sound, and use keyboard, mouse, or the on-screen race controls.
- **Platform adapters:** browser development plus build modes for CrazyGames, Poki, and Playgama. Portal storage, lifecycle events, and rewarded-ad callbacks are integrated where supported.

Portal integration does not mean a game has passed a portal’s review or is live there. SDK behavior, ads, and storage still need to be verified in each host platform’s preview and QA tools.

## Controls

During a race:

| Action | Keyboard | Touch |
| --- | --- | --- |
| Rev / gas | Hold **W** or **↑** | Hold **GAS** |
| Launch / shift up | **Space** or **→** | Tap **LAUNCH** or **SHIFT** |
| Shift down | **Shift** or **←** | Tap **SHIFT DOWN** |

Use the tachometer and launch lights to time your launch and shifts. The game also supports mouse interaction throughout the workshop.

## Development

Requires [Bun](https://bun.sh/) and a recent version of Node.js.

```sh
bun install
bun run dev
```

Available checks and builds:

```sh
bun run test
bun run lint
bun run build
```

Platform-specific production builds:

```sh
bun run build:browser
bun run build:crazygames
bun run build:poki
bun run build:playgama
```

## Project structure

- `src/game/sim/` — deterministic TypeScript simulation, parts, challenges, economy, and race logic.
- `src/game/scene/` — Three.js workshop scene and procedural car.
- `src/game/ui/` and `src/game/race/` — workshop screens and the interactive drag race.
- `src/game/store.ts` — UI and save state; save data is validated and versioned.
- `src/game/platform.ts` — browser and portal platform adapters.
- `roadmap.md` — current implementation status and outstanding development work.

The game is built with React, TypeScript, TanStack Start, Three.js / React Three Fiber, and Vite. Its core simulation is kept separate from rendering so the dyno, race, and other game systems can use the same underlying vehicle behavior.

## Project origin

This project was created with [Lovable](https://lovable.dev). You can continue development locally or in the [Lovable editor](https://lovable.dev/projects/df11b710-024f-4b49-acd4-5169fc91ce6f).
