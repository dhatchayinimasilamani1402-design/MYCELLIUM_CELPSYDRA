# Mycelium Clepsydra

A subterranean bioluminescent 2D puzzle-platformer built with **TypeScript**, **Vite**, and **HTML5 Canvas**. Guide a glowing blue water droplet through five mechanical fungal chambers, collect yellow shards to fill each water vessel (`0–100%`), and unlock the colour-changing exit gate.

## Features

- **Animated Fungal & Bronze Clockwork World**: Deep dark-blue subterranean backdrop, glowing mushrooms, swaying fungal root curtains, pulsing hyphae networks, rotating bronze gears, pipes, and overhead water drip siphons.
- **Smooth Water Droplet Character**: Teardrop silhouette with idle breathing/blinking, running lean/hop, jumping stretch, falling streaks, landing squash-and-stretch with water ripple rings, dash wisps, and optional **2P co-op**.
- **Five Handcrafted Chambers**:
  1. **Ancient Fungal Chamber** (*Easy*) — 4 yellow shards, basic ledges, 2 bronze wheels, moving ferry.
  2. **Amber Clockwork Chamber** (*Medium*) — 5 yellow shards, horizontal & vertical moving platforms, 3 bronze wheels, timed colour barriers.
  3. **Emerald Spring Chamber** (*Medium*) — 5 yellow shards, spring pads, 3 bronze wheels, vertical lifts, narrow pillars & acid gaps.
  4. **Decay Corridor** (*Hard*) — 6 yellow shards, rapid unstable platforms, 3 bronze wheels, spore hazards, timed red/amber/cyan barriers.
  5. **Isotope Core** (*Hard*) — 7 yellow shards, 4 rotating bronze wheels, dual moving lifts, complex red/amber/cyan gate sequence.
- **Cycling Colour Gates**: Timed barriers continuously cycle **`RED` (block) → `AMBER` (transition) → `CYAN` (open)**.
- **Water Vessel & Exit Gate Sync**: Collecting yellow shards raises the vessel fill (`0% → 100%`), updates the HUD gauge, and shifts the exit gate colour (`red` → `gold` → `emerald-cyan` / `OPEN`).
- **Progressive Level Unlocking**: Only Chamber 1 starts unlocked; completing each chamber automatically unlocks the next (saved in `localStorage`).
- **Complete UI & Audio**: Main menu with Play, Level Selection, Instructions, and Sound Controls (Mute, Master Volume slider, Test Chime), plus Pause, Restart, Level Complete, Final Victory, and Game Over screens. Zero external assets required.

## Controls

| Action | Solo (1P) | 2P Co-op |
|---|---|---|
| Move | `A` / `D` or `←` / `→` | P1: `A`/`D` · P2: `←`/`→` |
| Jump / Wall-Jump | `W`, `↑`, or `Space` | P1: `W`/`Space` · P2: `↑` |
| Drop Through Ledge | `S` or `↓` | P1: `S` · P2: `↓` |
| Dash | `Shift` | P1: `F` · P2: `Enter` |
| Restart Chamber | `R` | `R` |
| Pause / Resume | `Esc` or `P` | `Esc` or `P` |
| Toggle 2nd Player | `F2` | `F2` |
| Debug Hitboxes & Telemetry | `F3` | `F3` |

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## GitHub Pages Deployment

This project is pre-configured for GitHub Pages with relative asset paths (`base: './'` in `vite.config.ts`) and an automated workflow at `.github/workflows/deploy.yml`.

1. Push the repository to GitHub with `main` as your default branch.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main` automatically runs `npm ci && npm run build` and deploys `./dist` to GitHub Pages.

## Project Structure

```text
src/
  core/       # Engine, fixed-timestep loop, event bus, state machine, math
  systems/    # Physics, collisions, input, player, camera, particles, audio, level, renderer
  levels/     # Chambers I–V definitions and registry
  ui/         # Main menu backdrop, HUD, and overlay screens
  style.css   # Bioluminescent fungal & bronze UI theme
  main.ts     # Entry point
```
