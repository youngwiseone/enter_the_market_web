# Garden playtest

The garden uses the existing farm, inventory, weather and market. The nine visible plots correspond to the center of the 7×7 field. Extra plots can be paged through. A dollar in the save displays as 1,000 G here. Only the display rounds to whole G. Use a fresh localhost port to see the opening without changing an existing game.

Preview all growth stages and grades at [the garden sprite sheet](../js/dev/garden_sprites.html) on the local server.

**Menu → Ledger** opens Mum’s ledger. Each paid sale or delivery adds the quantity sold and its gross proceeds before costs. A merged crop or fish counts as one item. Spending, gifts and milestone bonuses leave the totals alone. Older saves show a dash for past sales with no saved price. The ledger keeps running totals per item across both boards.

[Preview all 50 episodes and 12 pet stories](../js/dev/garden_story.html) without opening a save. The preview uses the same dialogue, animation and layout as the farm, with sound muted.

## Pets and ferry

Choose a free companion in the level 7 lantern story. At level 16 the shop offers the other pet for 5,000,000 G. Tap or stroke your pet on the farm, or rub their large portrait. Feed Mochi fish or Biscuit kibble once per game day for free. Each pet remembers the days you pet or feed them, even after switching farms or companions. Meals give 6 XP and unlock play for the day. Yarn and fetch give 3 XP per throw. Every 12 XP brings a new level. Level 2 unlocks close crow defense. Levels 3, 5 and 8 water one, two and three extra plants on the first pour of the day. Skipping days has no penalty. Resume farm work anytime to clear the portrait.

Open **Gifts** on the portrait. The first episode is free. The next three gifts cost 3,000 G, 60,000 G and 500,000 G. The last two cost 2.5 and 10 million G. Each purchase unlocks a permanent look and a replayable episode. A missed crow dive outside patrol range uses one rescue. Both pets chase sharks from the rail for free. Restock with one 300 G guard treat or buy the next gift. These purchases never gate the main story.

**Menu → Bea’s shop** opens in Tiny Boss at level 5. Preview paint, hats, outfits and decorations before buying. Both pets share purchases and remember their own hat and outfit. Pick Gift look to wear the story rewards again. Left and Right each hold one decoration, and you can use the same one twice. The garden and ferry share the same decor. Swapping owned items is free.

From level 6 onward, the latest seed costs 82% of the common sale price until the next level, then 72%.

The Lucky Minnow unlocks through the level 16 story. Board or return in Menu. Only the active board advances. Each net takes one energy and fresh bait for one night. Tap or drag two identical fish of the same grade to merge. Sell or merge to make room. Shrimp unlocks at 50 catches and squid at 500. A permanent Prism license costs 600,000 G after 750 catches. Merges earn collection stamps without counting as new catches. The Fish tab lists the best bait and the odds per successful catch for each silhouette. Tap a fish for up to ten days of market prices at its grade. The last point is the exact payout. A passing shark is harmless. Tap it for a blast or let your pet take the shot.

A gold **Menu** button points to new features. Open a highlighted entry to clear its marker. While fishing, check the menu for your pending garden order.

| Bait | Catches required | G per net | Bite | Rare or better per catch |
| --- | ---: | ---: | ---: | ---: |
| Worm | 0 | 0 | 30% | 3% |
| Shrimp | 50 | 10,000 | 60% | 45% |
| Squid | 500 | 19,000 | 80% | 60% |
| Prism | 750 | 30,000 | 100% | 68% |

Run `node js/dev/garden_economy.mjs` to compare nine-net profits after bait costs, common harvests and days to each catch milestone. The simulation sells each haul immediately and fills unaffordable nets with free worms.

## Crow’s Lucky Dip

At level 8 the crow starts selling bags in the empty-plot picker. The first is free once per save. Later bags cost three times the mean common value of unlocked crops, rounded to the nearest 100 G. The market, seed discounts and lanterns do not change that price. Tap **?** for the odds and the crow’s wardrobe.

Every unlocked crop is equally likely. The independent grade draw is 65% common, 25% uncommon, 8% rare, 1.8% epic and 0.2% legendary. Mythic requires a merge. A bag places a ripe crop without consuming energy. The payment, prize, grade, collection entry and spending record are saved together before the skippable animation. Selling directly earns no harvest XP or lantern multiplier. Merging restores ordinary crop rules and carries both costs forward.

The crow gets a chain at 10,000 G spent, shades at 50,000 G, a top hat at 250,000 G and a cape at 1,000,000 G. Clothing is cosmetic. It also appears on the crow during raids.

**Menu → Ledger** shows lifetime bag spending and cash recovered from sales and orders. Each merge gives each input half the eventual payout. The biggest win and loss use the Lucky Dip share of a finished crop's payout minus its bag costs. A stolen crop returns zero. Unfinished crops count toward spending only. Older saves retain lifetime spending, but missing receipts leave lifetime net unknown.

## First minute

1. A fresh game starts with 0 G and one free carrot packet. Tap **+** on a plot, then choose a seed to plant there. Closing the picker spends nothing. You can also drag a shortcut onto soil or tap the packet and then the plot.
2. Rain falls across the field on rainy days and waters new and existing crops. On dry days, tap the sprout or drag the can over it to water. Tap Rest after watering, then repeat the next day. Tap Water to cover the driest beds first. The number on the can shows how many you can water with your current energy. A level-up can refill it mid-sweep. Spending the last energy point starts the next day automatically. When there is nothing to water, including on rainy days, Rest lets you sleep early. The market roll shows the actual price effects. Tap to skip or use Escape, Enter or Space.
3. Tap a ripe crop. The chart applies its current grade and farm to up to ten recorded prices. Drag the crop to Sell or tap Sell with the crop selected.
4. The first sale reaches level 2, unlocks tomato seeds for 80 G and brings two common carrots from Bea. Drag either one onto the other. Deliver the result to Bea for 65 G, two servings of plant food and 12 XP. A common carrot normally sells for 20 G and a common tomato for 120 G. After the opening order, requests pay 20% over the normal price for the grade delivered. A strong market can beat that offer.
5. Grow tomatoes for Mina or merge up to a higher grade. Select a plant with two or more days left to use Grow 1 day faster. Choose Menu → Story & collection to revisit the story and see discovered grades.

## Levels and the night market

Saves keep their current level and XP. The first five level costs are unchanged. Level 16 now takes 1,003 cumulative XP. Each of the first 50 levels unlocks the next crop in base-price order, with ties broken by item ID. The portrait shows level, XP and remaining energy. The title bar names the next seed. An illustrated packet appears when you level up. The first planting costs the regular seed price. Carrots stay free, and earned free packets still apply. Merges award at least 9 XP and deliveries at least 12 XP. At higher levels they pay 9% and 12% of the current level cost, rounded up. Garden visitors accept their minimum grade or better. The payout scales with grade. Tapping a green request uses the selected qualifying crop or the lowest qualifying grade. Drag to choose a specific crop.

Levels 1–31 live in js/content/garden_story.js and levels 32–50 in js/content/after_hours.js. The first runs as a short opening gag. The key, pennants and lights on the fence reflect progress. Menu → Story & collection shows all 50 crop slots and replays unlocked scenes without awarding a second packet. Legacy tomato and potato unlocks remain valid and previously planted crops retain their durations.

A ★ episode ends with an illustrated ability reveal. The rules in `js/sim/garden_unlocks.js` use the saved player level, so skipping or replaying the reveal has no economic effect. Only the cart’s last use and the end of crow protection need additional save fields (`cartDay` and `protectedThrough` on the garden).

| Level | Change on the farm |
| --- | --- |
| 4 | A merge shortens growth by one day on eligible plants directly above, below, left or right of its destination. They must have at least two days left. |
| 7 | The centre plot doubles the quoted market price. Visitor orders keep their own rates. |
| 12 | Move one ripe crop a day to an empty plot. Its grade, costs and exposure to the crow travel with it. |
| 18 | Tapping the crow protects the farm through the following day. |
| 23 | Delivering an order restores up to two energy. |
| 27 | Double prices extend to all three middle plots. |
| 31 | The same three plots now pay triple. |

## Twenty-day playtest

In a fresh baseline run the first sale, merge and two unlocks all fell on Day 3. Days 4–7 and 11–14 were mostly watering and resting. Requests returned to Bea’s carrot on Day 9. The rare onion merge on Day 17 made waiting for twins worthwhile.

In a second fresh run with the revised progression, I reached tomato on Day 3, onion on Day 5, potato on Day 6, radish on Day 9, garlic on Day 12, spinach on Day 14 and corn on Day 18. By Day 20 Bea wanted merged spinach. These are observations from two runs. Rain, prices, grade rolls, bonuses and planting choices change the timing. After the second run I also made higher grades eligible for orders and kept story text on screen during quick planting.

## After Hours

At level 32, a new landlord arrives and Bea offers seven optional deeds. The first costs 10 million G. The last costs one trillion. Each purchase adds a building to the waterfront and the farm border. Tap a purchased deed to replay its scene. The story finale at level 50 is independent of purchases. Returning players above level 31 see the landlord introduction once and can replay the intervening chapters in Story & collection.

Visitors keep the current order until it is filled. After the early orders, they usually choose from the most recent five seeds. Every sixth delivery can lead to a Rare request from the older catalogue. After level 32, every fourth can offer an exclusive cosmetic instead. Tap a starred request before it turns green to preview the gift, select the seed or pass. A passed reward can return. The shop lets you equip rewards for free.

Starting at level 34 the next garden dawn introduces a Strawberry Frenzy. Later events rotate among unlocked crops with a few quiet days between them. The multiplier applies to sales through the last day shown, including lantern and lunar modifiers. It does not raise seed prices or order payouts. The seed picker highlights an offer only while a planting can still ripen in time under normal watering.

Farm records sample wallet changes at saves. The biggest payout and peak balance are separate. On an older save the highest current wealth scene plays once. Missing historical times or cost details stay unknown. Playtime counts visible sessions with a 90-second inactivity limit, saved every 15 seconds and on hiding the page. A garden reset banks this run in the browser’s lifetime total before clearing gameplay keys. Clearing site storage removes both totals.

For a repeatable 300-day balance check run `node --test --test-name-pattern="300 days" js/dev/tests/garden.test.mjs`. It models a neutral market, common harvests, successful crow taps and a fishing trip until three days of shrimp bait. It exercises real quotes, orders, XP, merges, Lucky Dip, midnight bonuses, Frenzies and purchases. The results are a comparison baseline, not a prediction of real playtime.

## Timing the market

Leave ripe produce planted to follow its price while you water other beds or tap Rest. The first two garden days are safe. A crow perches on the oldest ripe crop and warns of a raid on the next day change. Odds rise from 25% to 50% to 75% at most. Tap the perched crow to reset the crop’s timer and protect the field for the day. Off-page produce cannot trigger a raid. If the crow dives, tap it within three seconds to blow it up and save the crop. Switching to a hidden tab pauses that timer. Reduced motion offers the same choice without a timer. A missed rescue costs only the targeted crop. Cash, other crops and food stay put.


Two ripe crops of exactly the same kind and grade merge into one. Both original purchase and treatment costs carry forward. Garden grades scale the market price by 1.2, 3, 8, 24, 80 and 300 from Common to Mythic. Legacy pricing is preserved for unmerged classic crops. A Rare merge opens two more central beds. Holding 150 G after a trade opens the remaining central plots. The first Mythic marks the collection with a star.

## Playtest and sharing

For a blind test, hand someone the game without explaining the gestures. Watch where they click first. Ask what just happened after the tomato unlock, what Bea wants, and what they expect to lose when a crow perches. Record the time to their first unprompted merge and whether they try another crop after a loss. These are proposed observations for human testing.

For a short video, open on the price of a rare carrot with the bird perched on it. Pause on the visible odds, then show the next dawn and the girl's reaction. Try a second cut opening with the two carrots merging. Compare how often viewers start the game and reach their first sale. Menu → Share creates a 1080-pixel-wide PNG in 4:5, square or 9:16 format. The farm or boat report is always available. Payout, wealth, pet, fishing, Lucky Dip and theft cards appear as records are earned. Share image opens supported devices’ share sheets. Post to X pre-fills text and the game link. Attach the image separately. Previewing a card sends nothing.

The original 32-pixel harvest art for crop IDs 36–54 can be regenerated with `node js/dev/orchard_art.mjs` on a Node release with zlib.crc32. Garden botany and growth modules supply the six stages and individual motifs. The new waterfront and landlord sets are drawn from pixel patterns in js/ui/garden_estate.js. The nine green-on-black wealth portraits in resources/profiles/garden_wealth.png were created with OpenAI ImageGen using the game’s garden_extreme.png as the character reference.

## Art

The Lucky Dip merchant, bag, animation frames and effects are original canvas drawings in `js/ui/garden_dip_art.js` and `js/ui/garden_dip_show.js`. The four reaction portraits in `resources/profiles/garden_dip.png` were generated with OpenAI ImageGen using the existing `garden_extreme.png` as a character and palette reference.

The original produce sprites, watering can and coin come from the game's existing resources. Garden growth stages are pixel drawings in js/ui/garden_growth_art.js. The crown and crow are 16-pixel drawings defined in js/ui/garden_pixels.js. The live landscape is drawn in js/ui/garden_landscape.js at 160×120. The terrain, shadows and crops use a common pixel grid. Each plant is drawn with its lowest opaque row at the planting line. The mushroom cloud uses the same resolution. The portraits were generated with OpenAI image generation. They use the existing player and customer art for character reference. The game crops the sheets with CSS and uses the original produce sprites in the cut-ins. The game respects reduced motion for the demonstrations and cut-ins.

### Active player art

resources/profiles/garden_faces.png is the clean sheet. It uses the earlier girl, tend and drama sheets as references. The active customer sheet is resources/profiles/garden_guests.png. The older portraits and background below are concept art.

Create one finished 4:3 landscape game asset. A precise 4 COLUMN by 3 ROW character portrait sprite atlas of twelve expressions for the same long-haired adult anime farmer hero in these three reference sheets. RE-INK all poses with cleaner flat coloring. Each row = one reference sheet in reading order, converting its four portraits to a single row. Exactly four columns in EVERY row, exactly 3 rows. Equal square cells, each portrait centered with black clearance on all sides and nothing crossing into another cell. Pure solid black unbroken background. No dividing lines, no words, no borders.
Strict expressive 1990s Japanese manga art, energetic angular shoulders-up portraits faithful to her huge jagged side fringe and long hair side ponytail and little daisy clip, huge graphic black shapes with thick sharp swooshes of luminous lime green hair highlights, bold individual hand drawn brush strokes, super readable. TWO FLAT inks only, true black and bright green #64ff64, no white, no other color, no shading texture, ABSOLUTELY NO stippling, NO dots, NO hatching or patterns, no gradients, NO halftone, NO grain. Important: all open mouths have PLAIN SOLID BLACK interiors with a very simple little flat GREEN tongue curve at the bottom and a clean narrow top tooth row, no dithered marks on ANY skin, no visible texture on tongue.
Row ONE left to right: holding carrot smirking; happy with watering can; ecstatic screaming with stars in eyes fists at cheeks; DEVASTATED crying tiny pupils grabbing head waterfall tears.
Row TWO: winking pointing down; tender hugging sprout; dollar signs in eyes rubbing hands; clever pushing her round analyst glasses up.
Row THREE: worried suspicious sweat drop; totally furious clenched teeth fist with hair flying up; awe hands on cheeks; queen in tiny crown laughing in triumph and coins. Keep silhouette, scale and clothes consistent. All twelve need expressive original hand-inked character acting and distinct gestures.

### Earlier generation prompts

#### resources/profiles/garden_girl.png

For a tiny hand-crafted indie farming computer game, make a production-ready square 2x2 expression sheet for the SAME adult anime protagonist as supplied in these two game assets. Stay completely faithful to her long cascading hair and distinctive jagged side fringe, side tie, angular face and retro shoujo face proportions and green-black aesthetic. TWO INK COLORS ONLY: solid ink-black and luminous phosphor lime green #50ff56 exactly as in references, no white or other color. Make an arresting, radically stylized 1990s Japanese doujin PC game look. This MUST read as handmade pixel drawings: carved, scratchy black ink lash lines, imperfect pixel stair-steps and broken outlines, dark blocks of heavy black hair with bold green slashes of shine, old manga stipple and xerox halftone on lit green planes, diagonal hatch cheeks, an expressive spiky forelock, angular eyebrows, bold graphic emoting. Chunky pixel clusters like a talented artist drew at 128x128 using a two-color pencil tool. Kinetic hand-drawn energy. No 3d, no modern gacha, no glossy generic chibi. Add a tiny simple five-petal daisy hairclip to her side tie. Each drawing isolated on transparent, NO FRAMES or background panels. FOUR separate square quadrants, all the same character, all same huge head size and consistent outfit. Tight shoulders-up portraits, NO torsos. Each character centered entirely in its own square quadrant with a transparent gutter of 6% of each side to allow sprite cropping. Top left: cocky inviting half-smile holding up a tiny leafy carrot next to her cheek. Top right: happily closed arched eyes smiling tenderly looking down at a small watering can in her hands. Bottom left: INSANELY excited just won the lottery, big joyful scream, clenched fists at cheeks like second reference, big 4-point star sparkles in her eyes and little shine marks. Bottom right: ridiculously DEVASTATED comic shock with tiny dot pupils, waterfall tears, one hand grabbing her bangs, sweat drops. No text, no labels, no numbers, no grid or frames. Only vibrant green light and solid pitch black ink on transparent. No fade at edges.

#### resources/profiles/garden_tend.png

An additional square 2x2 expression sprite atlas for exactly the same original young adult farmer woman in the reference. Draw brand new poses and expressions, identical character design angular long spiky hair tied to one side with a little daisy, thick long side bangs, uniform and same face proportions. Strikingly expressive over-the-top 90s Japanese RPG manga art. Intentionally handmade chunky screen printed inks with slashes of solid black, stippled shading and hatching and energetic hand-drawn lashes. Solid BLACK background. Strict 2 inks ONLY bright green #6aff68 and true black. No words, no frames, no panel lines, no background objects. EXACTLY four separate equally sized square tiles. 2 columns x 2 rows. Portraits must fit entirely inside their respective quadrants with 6% black margin on all four sides. Each tile is a CLOSE-UP head and shoulders icon, can crop at shoulders. Top left: open-eyed warm confident welcome, winking and pointing excitedly down below with one index finger, coaxing the player. Top right: peaceful closed eyes gentle smile, carefully holding a little two-leaf seedling with soil in her cupped hands up near her chin. Bottom left: enormous goofy greedy grin showing teeth, dollar signs for pupils, rubbing hands together like a scheming villain. Bottom right: hyper focused examining the market, wearing large round glasses with small jagged price graph reflected on them, pushing glasses up nose with a determined smirk.

#### resources/profiles/garden_drama.png

An additional square 2x2 expression sprite atlas for exactly the same original young adult farmer woman in the reference. Draw brand new poses and expressions, identical character design angular long spiky hair tied to one side with a little daisy, thick long side bangs, uniform and same face proportions. Strikingly expressive over-the-top 90s Japanese RPG manga art. Intentionally handmade chunky screen printed inks with slashes of solid black, stippled shading and hatching and energetic hand-drawn lashes. Solid BLACK background. Strict 2 inks ONLY bright green #6aff68 and true black. No words, no frames, no panel lines, no background objects. EXACTLY four separate equally sized square tiles. 2 columns x 2 rows. Portraits must fit entirely inside their respective quadrants with 6% black margin on all four sides. Each tile is a CLOSE-UP head and shoulders icon, can crop at shoulders. Top left: very suspicious, one eyebrow raised, eyes looking up to the right with one huge anime sweat drop on temple and biting lip. Top right: absolutely furious with a thieving bird, gritted shark teeth, clenched fist, vein marks, hair flying upright with rage like flames. Bottom left: astonishment at seeing a miracle, mouth tiny o, both hands cupping cheeks, eyes huge sparkly, cheeks flushed and floating starburst marks. Bottom right: triumphant ecstatic raised hands at cheeks, head tilted back, mouth wide cheering, eyes joyfully squeezed shut, gold coins raining down in monochrome green and a small tilted crown.

#### resources/profiles/garden_guests.png

Make a retro videogame pixel portrait sheet, landscape ratio EXACTLY 3:2, three columns and TWO rows of equally sized squares on a solid black background. SIX simple face icons for a 90s portable RPG. Make new simplified, cute sprites readable at 48 pixels. Closely match the three different people in the reference portraits. Use ONLY bright phosphor GREEN #67ff69 and BLACK, pure two-tone! NO frames, text, tile borders, gradients or white. Bold thick chunky black pixel outlines and very clear green faces with big dark sparkling eyes. No noise or fine lines. Crop tightly on the face, little shoulders. Keep 8% black margin within each cell. Column one is the female gardener in straw hat with big round glasses and hair in bun (reference 1). Column two is the female chef with short wavy hair, apron, and white chef's toque rendered as green (reference 2). Column three is the boy courier wearing a newsboy cap (reference 3). Top row: three different characters each looking at player with a friendly expectant smile. Bottom row: same three characters in same order but all JOYFULLY laughing with arched closed happy eyes, open grinning mouths, blushing cheeks and tiny sparkles. Strong readable different silhouettes, hand drawn iconic anime. Match the grid precisely so each portrait is inside its own cell.

#### resources/ui/garden_field.png

Create ONE square seamless-looking top-down retro 16-bit handheld RPG farm game playfield background. This is a finished background tile art asset, no text, no interface, no characters, NO CROPS and NO brown soil whatsoever. 90s hand-placed pixel art on a 160x160 pixel grid upscaled with crisp nearest-neighbor pixels. A sunny overhead grassy meadow in lively apple greens with light celadon tufts, dappled leaf shadows, tiny clusters of daisy pixels. A charming low wooden picket fence with golden brown planks runs right along the TOP edge, with darker green bushes and a couple of sunflowers behind. A small matching fence and violets along the BOTTOM edge. Tiny scattered clovers, little wildflowers, tufts of grass and little pebble pixels along LEFT and RIGHT edges. All details except grass confined to the extreme outer 9% of each edge. Center 82% of image unobstructed, a single continuous flat bright meadow of gorgeous spring green with very restrained subtle pixel grass texture and no dirt, no paths, no lines, no fences across it. This is for placing farm plots later on top of short grass. Clear chunky angular square pixels, two-tone shadows, intentional small-scale tile work, no gradients, no perspective, no shadows across center. No buildings, no pathways, no people, no tools, no animals, no drawn frame, no logo.

### Mum portrait sheet

Built-in image generation tool, saved as `resources/profiles/garden_mum.png`. The four frames are calm, shocked, commanding and laughing.

A finished single square asset for an original farming JRPG. EXACTLY four portraits in a perfectly regular 2x2 square sprite sheet, aligned at one-quarter and three-quarters, seamless pitch black background with NO frame or gutters or borders and NO text. All four busts depict the SAME loveably tough middle-aged Japanese soup stall owner, the protagonist's MUM in a funny anime rescue story. 45 years old, strong chin, mature narrow upturned eyes with laugh lines, huge ROUND wire rim glasses, short dark wavy hair swept up into one VERY distinctive big high round messy bun with two crossed chopsticks, a knotted work bandanna headband above brow, a teaspoon earring, thick apron over work shirt. Head and shoulders only, entire bun in frame with air above, looking slightly to the right. Strong distinct silhouette and LARGE faces, little black space between heads, each portrait stays completely within its own quadrant. Cel animation energy with bold handmade Japanese 1990s shonen manga brush pen shapes. Extremely clean STRICT TWO INKS ONLY solid flat luminous light amber (#ffd16b) on solid pure black. Amber skin, black hair with bold amber brushstrokes. Dramatic sharp black shadows and very clear expressive features. No gradients or texture or hatching or dots. Upper left calm dry unimpressed eyebrow raised, one finger pushing glasses up. Upper right genuinely SHOCKED eyes wide mouth open, sweat drop by temple, glasses tipped. Bottom left determined action shot yelling orders with fierce eyes and gritted teeth and raised soup ladle. Bottom right big joyous rough laugh eyes squeezed closed fist raised. Same design, outfit, age, face and glasses all 4. This is one production game sprite sheet.
