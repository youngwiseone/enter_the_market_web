# Enter The Market (Web)

Browser farming + trading game focused on progression, market timing, and day-by-day decision making.

Play here: https://youngwiseone.github.io/enter_the_market_web/

## Garden

Drag a free carrot onto soil and water it on two days. Tap the ripe crop for its price chart. Drag it to Sell for the current price or leave it planted while you water or rest. After two safe days, a crow marks the oldest ripe crop and shows the chance of a raid. Tap the bird to save your crop and set off a mushroom cloud.

Your level, XP and energy sit under the portrait. The title bar shows the next seed. Water a single plant by tapping it, drag the can over several, or tap Water for the whole field. The last energy point starts the next day automatically. If nothing needs water, Rest lets you finish early. Tap the market roll to skip it. The first sale earns level 2 and tomato seeds. Merge Bea’s two carrots by dragging one onto the other, then deliver the Uncommon carrot to Bea or sell it on the market. You can also tap the source and then its destination.

Planting, watering, selling, merging and filling orders earn XP. Each of the first 50 levels pairs a crop with a playable chapter of the night market story. **Menu → Story & collection** shows locked silhouettes and lets you replay any chapter you have reached. Tap a visitor to find their seed, or deliver a qualifying crop when their request turns green. Higher grades earn more.

Look for ★ in **Story & crops**. Seven episodes teach a permanent farm ability. For example, Bea’s compost speeds up sprouts next to a merge, and the market lantern doubles sales from the centre plot. Your level activates each ability, even if you skip the scene or load a previous garden save.

Tap **+** on empty soil to see the price and growing time of every unlocked seed. Tap one to buy and plant it there. The free carrot and the last non-carrot seed you chose or unlocked stay handy for dragging. Visitor deliveries earn two boosts. Select a growing crop with two or more days left and choose **Grow 1 day faster** to spend a boost.

The garden is the only play view. The previous save format and economy are retained, with 1,000 G displayed per internal dollar.

At level 7, choose Mochi or Biscuit for free after the lantern scene. The other pet becomes available in the shop at level 16 for 5,000,000 G. Tap or stroke your companion, then feed them for free once per game day. Play after dinner. A straw hat costs 500 G. Mochi and Biscuit each have six gift episodes and four level episodes. Adoption and gifts ready one rescue if you miss the crow. A guard treat restores it. You can own both and switch freely.

Board the **Lucky Minnow** through the level 16 story. Tap a net to bait it, then Rest for a chance to catch fish. Drag matching species of the same grade together to upgrade or drag one to Sell. Tap any fish to see its daily price chart. Shrimp unlocks at 50 catches and squid at 500. A permanent Prism license costs 600,000 G after 750 catches. Check **Menu → Story & collection → Fish** for missing species and the best bait for each. Sharks occasionally swim up. Tap one to blast it away. Return at level 27 or use **Menu** to switch anytime. The other location waits for you.

A gold **Menu** button points to new features. Open a highlighted entry to clear its marker. While fishing, check the menu for your pending garden order.

At level 8, tap **+** on empty soil for **Crow’s Lucky Dip**. The first bag is free. Tap **?** to see the odds. Each bag contains one ripe crop from your unlocked seeds. Merge a matching pair to qualify for lantern bonuses and harvest XP.

At level 32, **After Hours** opens the Deeds counter in Bea’s shop. Buy back the waterfront one property at a time. At level 34, watch for Market Frenzy on the day roll. The chart includes the bonus through the last day shown. Orders keep their quoted rates.

**Menu → Ledger → Farm records** tracks active play and lifetime time on this browser. **Menu → Share** previews a postcard. Choose a feed, story or square layout and share or save it.

See [Garden design and playtests](guide/garden.md) for board rules, balance, promotion ideas and asset provenance.

## Full farm

- 7x7 farm grid with tool-based interaction:
  - `glove`: plant and harvest
  - `watering`: advance growth
  - `pickaxe`: mine/clear locked tiles
- Daily rest loop (`nextDay`) updates:
  - prices and market pressure
  - daily market roll
  - roll strength based on cumulative energy spent that day (including spend before/after level-up refills)
  - day summary and tips
  - goal evaluation and rewards
- Sell flow:
  - single-tile and bulk selected sells
  - bulk sells process per item in grid order (top-left to bottom-right)
  - per-item sell FX (travel, particles, cash feedback) with in-flight guard to prevent duplicate triggers
- Progression:
  - shop items unlock by player level (1 item per level, ordered by item id)
  - tool unlocks and free purchase rewards
  - second farm unlock after fully unlocking Farm 1
  - cosmetic themes from milestones

## Cooking chapter

Mina visits through Goals from level 4. Three produce requests lead to her restaurant job and a personal pot gift. The trial opens after the $25,000 milestone and at least eight discovered crops; previously claimed milestones count, and old saves start the story normally. Accepted requests share the farm's existing selection and contextual Sell/Give controls. Partial story donations survive reload, decline and expiry.

The pot is a tool, not a placed station. Choose Garden Soup, Tomato Stew or Pumpkin Mash, then tap their mature ingredients on one farm. The prep board compares selling those exact crops today against the meal price. Confirm Cook to spend 1 energy and replace the last selected ingredient with the meal; Clear and cancellation cost nothing. Meals remain on the grid, can be sold normally or delivered to Bea and Rowan, and cannot be recooked. Mina returns with occasional larger restaurant produce orders.

Chapter implementation, balance and actual browser results: [guide/cooking_chapter.txt](guide/cooking_chapter.txt). Repeatable local fixture installer: `js/dev/cooking_playtest.html` (use an empty dedicated localhost origin). Focused checks: `node js/dev/tests/cooking_chapter.test.mjs` on Node 22+.

## Farm, friends and personal desktop

- Scenery gains a repaired fence and water tank at 25 sold items, then a market stall at 100 sales or the existing major cash milestone. Farm 2 has its own fence and sign. Mina's story and regular customer keepsakes add landmarks; Garden milestones under the farm explains earned and upcoming changes.
- Three completed repeat deliveries for Mina, Bea or Rowan earn a permanent cosmetic keepsake. Partial deliveries do not count as completed visits. Progress and keepsakes survive ordinary saves.
- After receiving the pot, Goals announces optional village events ahead of time. Accept within the displayed six-day window, then take twelve in-game days to deliver. Events have fixed disclosed rewards and leave crop growth and market prices unchanged.
- Data includes a Trading notebook: current-farm sale estimates, recorded seed/treatment costs, uncertainty for incomplete old costs, up to seven observed price days, accepted-request reminders and a saved crop or recipe pin. Reservations are advisory and never block sales.
- Options offers farm names, wallpaper, a crop/recipe handbook and optional movable desktop windows on wide mouse-driven screens. Window titles support dragging and minimising; the taskbar reopens them. Narrow/touch screens automatically retain the regular layout. Positions, names and pins travel with the player save.
- A resting cat, customer portraits and delivery effects live outside the tiles. Sound defaults off; the Options button starts quiet rest/delivery cues only after a user gesture. Reduced motion is supported.

Validation and local preview notes: [guide/inspiration_features.txt](guide/inspiration_features.txt).

## Architecture Snapshot

- No framework and no build step.
- Single page app with native ES modules:
  - `index.html` for UI shell and CSS
  - `main.js` for runtime composition/wiring entrypoint
  - `js/` for feature modules:
    - `js/app/` startup orchestration + bootstrap dependency builders
    - `js/controllers/` gameplay/domain controllers (no direct DOM access)
    - `js/state/` persistence, normalization, runtime state helpers
    - `js/ui/` rendering, tabs, modals, bindings, notifications, DOM adapters
    - `js/sim/` market/news/rarity/day-roll simulation logic
    - `js/content/` JSON loading, normalization, fallback defaults
    - `js/fx/` particles and FX runtime
    - `js/core/` shared utilities (storage, clone)
- Data-first content files:
  - `data/items.json`
  - `data/goals.json`
  - `data/news.json`
- Save system: browser `localStorage` with migration logic in `js/state/state_initializer.js`.
  - Rarity persistence hardening:
    - rarity rolls are persisted to full farm snapshots immediately
    - one-time backfill can restore Farm 1 rarity from legacy `gridRarity` when needed

## Local Run

Use a local server (recommended and expected for current ES module setup).

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

Note: direct `file://` launch (double-clicking `index.html`) is not a supported dev path because native ES module imports are browser-restricted in that context.

## Content Editing

When editing progression/content, keep IDs stable:

- `item.id`
- `goal.id`
- cosmetic IDs (`theme-*`, etc.)

Important: the game uses both JSON data files and fallback defaults in `js/content/fallbacks/default_data.js`. If you change progression rules, keep both aligned.

Authoring guides:

- `guide/items.md`
- `guide/goals.md`
- `guide/news.md`
- `guide/messages.md`

## Dev Notes

- Runtime entry: `main()` in `main.js` (bootstrap/wiring layer).
- Primary modules for behavior edits:
  - Startup/bootstrap:
    - `js/app/bootstrap.js`
    - `js/app/bootstrap/session.js`
    - `js/app/bootstrap/farm.js`
    - `js/app/bootstrap/market.js`
  - State init/save: `js/state/state_initializer.js`, `js/state/state_runtime_controller.js`
  - Day progression: `js/controllers/day_controller.js`, `js/controllers/day_market_runtime_controller.js`
  - Farm actions: `js/controllers/farm_actions.js`, `js/controllers/grid_controller.js`, `js/controllers/harvest_controller.js`
  - Sell runtime sequence + FX composition: `js/controllers/sell_sequence_controller.js`, `js/controllers/sell_fx_controller.js`
  - Shop/store: `js/controllers/shop_controller.js`, `js/controllers/store_cosmetics.js`
  - Root render orchestration: `js/ui/render_root.js`
  - DOM adapters (controller boundary): `js/ui/farm_ui_dom.js`, `js/ui/grid_fx_targets.js`, `js/ui/pointer_dom.js`, `js/ui/theme_dom.js`, `js/ui/render_guidance.js`

Boundary rule for new code:

- `js/sim/*` stays pure simulation/state math.
- `js/controllers/*` should not call `document`, `window`, `alert`, or `confirm` directly.
- DOM interaction belongs in `js/ui/*` and should be injected into controllers/runtime via dependencies.

Basic validation after edits:

```powershell
$files = Get-ChildItem -Recurse -File -Include *.js; foreach ($f in $files) { node --check $f.FullName }
```

Focused trading-loop checks (Node 22 or newer):

```bash
node js/dev/tests/trading_loop.test.mjs
```

These cover individual/bulk quote and payment parity, mixed crops, rarity/farm modifiers, save detection, the one-time introductory crop, moves, farm switches and retrying after a loss. Browser playtest evidence is recorded in `guide/trading_loop_playtest.txt`, with screenshots under `guide/playtest/`.

Extended playtest regression checks (Node 22 or newer):

```bash
node js/dev/tests/sale_safety.test.mjs
node js/dev/tests/growth_costs.test.mjs
node js/dev/tests/trading_challenge.test.mjs
node js/dev/tests/ui_flow.test.mjs
node js/dev/tests/farm_scenery.test.mjs
node js/dev/tests/clarity.test.mjs
```

These exercise exact crop/farm settlement, interrupted rewards, retained growth, treatment accounting, mature Quality rejection, the optional trading challenge, and contextual UI. Migration rules are in `guide/growth_cost_migration.txt`. The extended browser results and before/after images are under `guide/playtest/polish/`.

The optional Market Timing challenge starts explicitly from Goals at Level 5. It counts only paid seeds bought and planted during its 14-day window, subtracts recorded seed and consumable costs when sold, and excludes inherited inventory, free seeds, resale, rewards and Farm 2's extra bonus. Missing historical treatment prices remain unknown; quotes disclose known-cost profit instead of inventing past spending.

Message catalog validation:

```bash
node js/dev/validate_messages.cjs
```

## License and AI Usage

- License: `LICENSE.md`
- AI/automation policy: `llms.txt`

Short version:

- Derivative projects are allowed.
- Rehosting this project unchanged is not allowed without permission.
