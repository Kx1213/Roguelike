# Development checkpoint
## Full execution backlog
| ID | Acceptance | State |
|---|---|---|
| M0 | Permanent instructions, full design/backlog, recoverable checkpoints; verify equipment, grid, prior campaign/mobile reports | Verified locally |
| M1 | Actual per-unit attack-range preview from prospective deployment tile, melee/ranged differentiation, cleanup | Pending |
| M2 | Existing repository, Pages diagnosis, safe Actions publish, correct asset paths, hosted gameplay test and URL | Pending |
| M3 | Verify Godot CLI including headless/export, GitHub CLI, Godot MCP, REA and Playwright; preserve config, note restarts | In discovery |
| M4 | Select world/commander before expedition, modular packs, retain Original World and saves | Pending |
| M5 | Battlefield-centered map/other encounters, always-available shop, safe live recruitment/deferred merges, Continue | Pending |
| M6 | Interest before reward, commander HP and explained defeat damage, 2 EXP per stop, buy EXP, capacity and HUD | Pending |
| M7 | Three acts, distinctive multi-enemy bosses, unlocks/carryover, complete campaign only at third victory | Pending |
| M8 | Three active/passive commanders, unlock milestones, per-profile persistence, feedback and distinct strategies | Pending |
| M9 | Validated Animal Kingdom 25 cost/pair roster, distinct skills and 2/4/6 traits, enemies, themed items and cards | Pending |
| M10 | Automatic 1× → 2× at 20 s, movement pacing, centralized configuration, economy/combat and commander policy simulations | Pending |
| M11 | Art direction, representative growth stages, anatomical locomotion, basic/skill animation/VFX, real playback | Pending |
| M12 | Batch remaining original/licensed portraits, sprites, 3 stages × 25, six animation types, environments, enemies, icons, card/gear art, sound/VFX and provenance | Pending |
| M13 | World-themed shared UI, guide matrix, all EN/ZH content and landscape parity | Pending |
| M14 | Final balance, performance, regression, browser interactions, deployment/asset/network verification | Pending |

## Resume
Nested repository Kx1213/Roguelike; local main and remote main matched f653a03 at discovery. Uncommitted playable equipment/tutorial/UI work predates this backlog. Outer repository is unrelated and has user changes. Original art is present. Animal art tracker: all 25 × 3 stages × idle/move/basic/skill/hit/death unproduced and unverified. No claim of physical Chrome testing.
Baseline verified on development/worlds. Four equipment tests, all 25 hero panels, both acts, bilingual onboarding, drag cancellation, swaps, saves and six simulated landscape sizes passed. Firebase responses were simulated. Actual phone and live browser verification pending. Next: implement prospective basic attack reach with the battle distance function. See GAME_DESIGN.md for acceptance detail and deferred work.

M1 implemented in heroes.js/game.css. Prospective basic range uses the combat Chebyshev distance including enemy-side squares and swap destinations; the origin keeps its gold marker. Melee uses warm hatching, ranged uses blue. tests/range.test.cjs checks both types on all 50 placements and cleanup. Last verified/pushed baseline 8d3fde8. Next: verify real Chrome drag and enable authenticated Pages deployment.

Hosting investigation: GitHub reports has_pages=true but both published root and Play.html return 404. Added deterministic static build, index and gated Pages workflow plus Playwright guest/drag/combat/localization smoke on desktop and touch. Local macOS Chrome process aborted in sandbox; GitHub runner is the independent browser check. Godot CLI 4.7.2 ed1daf0bf confirmed, headless and export options available; no matching export templates observed. Local pinned GitHub CLI, Playwright, REA and Godot MCP installed under ignored .tools. Next: confirm API permissions and actual Pages source, validate CI before production.

Pages API confirms legacy publishing from main at root. CI run 46966827265 failed before launching a browser because ubuntu-latest resolved to 26.04, outside the pinned Playwright 1.59.1 platform list. Use ubuntu-24.04. Godot MCP initialized and returned the installed engine version. REA's plan targets global Codex configuration and user skills outside this session’s writable roots; CLI is locally installed. Tests for interest/cap, EXP, surviving enemies and automatic overtime now pass. Next: verify corrected CI before switching Pages to workflow publishing; exercise new economy in a full run.

M7 route structure integrated across campaign.js, expedition.js, battle.js and interface.js. Three 13-stop acts, multi-unit Gilded Company, Act III directed 5G shop contract, third-boss victory, carried equipment. M6 uses 60 starting HP, interest cap 4 and cumulative XP thresholds 0/10/28/38/48/58. Unit checks cover the three finals and contract offers. End-to-end 39-stop simulation still due. Last pushed core revision 2faf2cf. Next: commander activation/persistence and battlefield-centered shops.

M8 selection, personal record, cooldowns, three active/passive kits and native-world boss gating implemented in command.js and expedition/battle UI. Commander tests verify unlock isolation, refunded stake only on victory, cooldowns and bounded streaks. Power cards can be purchased at markets. Production promotion targets previously browser-verified 452b320 only. Next: protected in-combat shopping and floating map, then Animal Kingdom definitions and seeded comparisons. Last verified development push 915c5dc.

M5 interaction pass: persistent Shop control, floating map over the mounted field, Continue after wins and survived losses, equipment draft over the chart, rerolls and EXP from the shop, combat purchases reserve real bench spaces and settle promotions at safe boundaries or reload. Tests exercise deferred promotion. Production main 452b320 uses Pages Actions. Next: live hosted smoke and world content integration. Last development push b7adbda.

M9 definitions in animals.js lock the requested species, costs and role Latin square. Each row has EN/ZH names, distinct active/passive, numeric scale and battlefield reach. Data validates before asset generation. M11 pilot queued for lion, mantis and blue whale at three stages in illustrated paper-cut style. No animations or final animal art checked off yet. Next: hook world pack into combat, verify representative images and playback before volume production.
