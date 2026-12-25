# Orb Foundry

**Hosted websites** · See the [Orb Battle Ground and Orb Racer guide](orb-battle/arena/launch/README.md) for local previews, mobile entry points, visitor counting and releases.

**Releases** · Review [Patch Notes](https://orb-battle-ground.vercel.app/patch-notes) on every push to main. Follow the [release checklist](orb-battle/arena/launch/README.md#patch-notes-on-main) for both websites.

**Orb Racer** · One layer bounce = one beat. Only physical orb landings on a layer advance the shared score. See [melody timing and tests](orb-battle/arena/SOUND.md#orb-racer-melody-timing).

Orb Foundry is a deterministic battle engine, replay workbench, and video
studio. Share a matchup, inspect every step, or record the dedicated canvas.

Start a static server with `python3 -m http.server 4173`, then open
[the homepage](http://localhost:4173/), [Battle Lab](http://localhost:4173/lab.html),
[Course Study](http://localhost:4173/study.html), or
[About](http://localhost:4173/about.html). No build or framework is required.

Open [Orb Arsenal](orb-battle/arena/watch.html) for 54 fighters with recorded attacks, ultimates and impact sounds. Select Fight to start audio. Press E to compare with synthesis.

## Battle Lab

![Battle Lab replay inspector](assets/portfolio/battle-lab.png)

Choose any of the 65 Classic fighters, a seed, square/circle arena, and optional
starting health. Share versioned challenge links, save locally, or export JSON.
The worker prepares a full event log and four-second checkpoints. Pause, scrub,
step at 120 Hz, inspect hitboxes/velocity, and compare a fresh run's diagnostic
fingerprints. Share links begin paused; the recorder handoff keeps the same inputs.

Home, profiles, lab, setup, recorder, preview, About, and Course Study share a
minimal custom glass interface with persistent light/dark appearance and
reduced-motion support. Website appearance leaves the battle renderer intact.

David's [original public site commit](https://github.com/zmaxitaxi/orb-foundry/commit/0f47d3ae16f936c270e794612f49a4ad810bffc8)
is integrated through Course Study: his 121-character catalog, bounce-count
dial, and four course presets. Its November 8 analytical model assumes equal
contact rates; clocks and projectile rules are named rather than ranked, and
Classic fights remain separate. The original Next.js project in `site/` stays intact.

See [architecture and limitations](docs/BATTLE_LAB.md),
[website flow](docs/WEBSITE_FLOW.md), and [future orb concepts](docs/ORB_IDEAS.md).

## Original sound design

All 62 active effect samples are original oscillator/resonator/seeded-noise
WAVs in `assets/audio/effects/original-v1/`. Procedural combat cues also use new
material voices. The announcer uses one Alex voice palette across modes, names, counts, and prompts; Luke’s existing reference clip is preserved byte-for-byte. Regenerate the palette with `npm run audio:generate-announcer`.
Regenerate the bank and listening reel with `npm run audio:generate-original`.
The About page includes the reel; the exact synthesis source is
[`src/original-sfx.js`](src/original-sfx.js). Archived recordings are preserved.

`npm run study:sync` explicitly refreshes the checked-in browser copies of
David's pure TypeScript calculation modules. Neither command is needed to
serve the already-generated static app.

## Player Flow

`Menu → fighter profile or Play → Social Battle setup → Record Fight → battle → winner → preview`

The setup includes:

- Fighter roster
- Deterministic seed
- Non-damaging arena hazards
- Cosmetic arena theme
- True 9:16 portrait export at 1080 × 1920, plus square and landscape presets
- 60 FPS recording by default, with a 30 FPS option
- Orb Race course presets for Sprint, Power Gate, and the tilted Bank Shot
- Optional presentation-only highlight emphasis

When more than two classes are selected, the seed chooses the same reproducible
pair every time. Legacy tournament and ordinary match links are normalized into
this two-fighter Social Battle flow.

Choose an Orb Race course preset to fill in the wall health and tilt settings.
Those values can be edited and shared with the seed. Landscape races follow
each lane independently and keep wall progress and the Hydrogen Bomb fuse
visible. Classic matches show the current ability below the arena, including
Sword's attack phase and Orbital's live satellite count.

In Classic setup, **Load WDC vs One Punch Man** selects both fighters and
prepares a portrait recreation of the reference Short. The reference sequence
uses authored timing for the three summons, the shop, and the wall escape.
Clear **Play the reference sequence** to use the same roster in a seeded duel.
The reference option is saved with share links.

In seeded Classic fights, WDC lifts out of the arena while a 100 HP summon
fights. Each cycle draws Unarmed, the Exoelectric Disintegrator, and Emerald
once. Emerald mines gems on wall rebounds and sells them at the market.
One Punch Man starts at 1 HP and automatically dodges incoming damage with
no cooldown or charge limit. From 36 seconds on, the fight ends in a draw
if only One Punch Man remains on both teams. Distance and charge determine
when a normal punch, barrage, flying-glove shockwave, or Serious Punch is
available. The seed gives recent moves less weight when it picks an attack.

Gojo, John Rod, One Above All, and Knight are available in the Classic roster.
Their abilities include Limitless and Hollow Purple, Final Wrap, Convergence
Ring, and Shield Bash. Charge, contact, and defense have separate sound cues
on the same audio track used for recordings.

Ben 10 cycles through a seeded bag of five aliens. XLR8 dodges and circles
opponents into a tornado. Heatblast sweeps a wide flame blast. Diamondhead
guards and charges for 32 damage. Four Arms grabs and throws opponents into
the wall, leaving a dent in its outline. Cannonbolt grows to a third of the
arena width and hits for 30. On its first breakout, it cuts a gap in the
wall, rolls outside, and returns on the opposite side. The dent and gap stay
visible for the rest of the fight.

Darth Vader holds an opponent for four Force choke damage ticks, throws a
returning lightsaber, and winds up for a 34-damage close strike. Luke
Skywalker uses a gap-closing Force Vault, a damaging Saber Lunge, and a
two-hit combo. Saber paths fade in the arena and leave short-lived scorch
marks where they touch the walls. WDC's three summons have their own bodies
and weapons in live fights and the authored showcase.
Snowball packs snow on wall bounces and launches a ricocheting Avalanche
every third bounce. The shards deal damage on contact.

Eight more fighters use seeded move pools and original animated weapons:

- **Magneto:** Iron Halo blocks two solid hits, then launches metal shards.
  Rail Spear telegraphs three staggered metal lanes.
- **Kratos:** Blades of Chaos chain two swings into a pull and slam.
  Leviathan travels outward and curves back for another possible hit.
- **Doctor Strange:** Sling Ring redirects moving shots and one fighter
  through separated portals. Mirror Mandala expands as a damaging edge.
- **Gambit:** spinning cards stick and explode after a delay; Royal Flush
  plants five marked blasts. A nearby opponent can face a two-swing staff combo.
- **Rubber:** winds against a real wall before a slingshot, or extends a fist
  for a two-pass attack. Its body visibly stretches along the movement.
- **Pinball:** deploys three physical bumpers. Actual bank contacts build
  its combo and strengthen the next body strike.
- **Origami:** folds into a piercing paper plane, throws a returning paper
  boomerang, and launches three homing cranes.
- **Sand Pharaoh:** leaves an intercepting sand shell, reforms at a visible
  exit mark, and swings a khopesh. Five flying scarabs provide a ranged move.

They work in Classic teams and Orb Fight Tournament with their own HUD,
effects, material sounds, and spoken name clips. All attacks use real
contact or blast geometry; a shared seed repeats the move choices and result.

The 48 original Classic fighters each have a separate signature power that
recharges 12 seconds after recovery. Sword uses Slipstream to dash into attack
range, or spends its defensive dash on a Slipstream sidestep. Blue
Sun releases an expanding Solar Prominence, Black Hole converges twin
gravity wells, and the gun fighters have separate firing patterns. Windups
show where to move, and only contact with the live attack deals damage. The
[Classic roster](docs/CLASSIC_ROSTER.md#signature-powers) lists every power.
Every orb in a live Classic fight gets one shared dash charge. A healthy orb
can spend it on a telegraphed forward lunge to close a gap, or keep it for
an automatic dodge against a hit that would leave it at half health or below.
Lunges move the body at 2.75 times its normal speed, with a trail and their
own sound. Signature dodges still work independently, including One Punch
Man's unlimited dodges. All eight additional fighters inherit this system,
and every future Classic orb must include it by default.

One-on-one Classic fights open from a seeded diagonal. The fighters circle
inward, then the first clash sends them apart sideways at about twice their
normal speed before the boost fades.

Classic defaults to a black arena, a white frame, pixel matchup titles, and
ability meters. Team colors and the light arena are optional. The
[Classic direction](docs/FUTURE.md#classic-direction) describes the visual
standard and the next channel experiment. See the
[Classic combat style guide](docs/CLASSIC_STYLE.md) for the move design and
recording criteria.

Select **Orb Fight Tournament** in Battle Setup for a seeded 4-, 8-, 16-, or
32-orb knockout bracket in the Classic dark theme. Pick any unique Classic entrants or fill the bracket
from the seed. Winners start the next fight at full health with fresh
abilities. A fight still running at three minutes goes to the orb with the
higher remaining HP percentage, then damage dealt, then bracket order.
**Watch Tournament** plays the full bracket; **Record Tournament** captures
every fight and result card in one video at the selected format.

## Visual Language

Most fighters use the flat Social Battle treatment:

- Solid class color
- Dark circular outline
- Small highlight block
- Two-letter class mark in menus and setup
- Live HP number inside each in-arena orb

The detailed Canva orb atlases are retained only as archived design sources.
The Social Battle runtime does not load them.

## Architecture

- `src/simulation.js`: fixed-step physics, deterministic RNG, abilities, hazards, events, and victory state
- `src/social-renderer.js`: dedicated social compositor and export layouts
- `src/renderer.js`: shared arena drawing used internally by the social compositor
- `src/recorder.js`: MediaRecorder lifecycle and MP4 creation
- `src/social.js`: export presets, captions, compact stats, and highlight classification
- `src/main.js`: menu, profiles, setup, recording flow, preview, feature gates, and balance controls
- `src/config.js`: Social Battle-only settings normalization and compact URL serialization
- `src/audio.js`: original effect manifest, event routing, buffered announcer cues,
  mixer ducking, and recording-stream routing
- `src/original-sfx.js`: reproducible original PCM synthesis and live material voices
- `src/battle-lab-model.js` / `src/battle-lab-replay.js`: challenge contracts, checkpoints, seeking, and diagnostic fingerprints
- `src/battle-lab-worker.js`: off-thread replay preparation and verification
- `src/course-study/`: generated copies of David's pure analytical models
- `src/presentation-timeline.js`: deterministic versus/countdown/FIGHT cue clock
- `src/classic-tournament.js`: seeded knockout brackets and fight decisions
- `src/classic-showcase.js`: metadata for the eight new fighters and 18 moves
- `src/classic-showcase-renderer.js`: live bodies, weapons, portals, and impact drawing
- `src/classic-showcase-audio.js`: original event-driven sound designs

`src/tournament.js` and `src/tournament-worker.js` remain dormant for possible
future reuse. They are not imported, initialized, or reachable from the product.

## Determinism

Simulation advances at `1 / 120` seconds. Themes, export formats, recording
frame rate, screen shake, hit-stop, and highlight slow motion alter presentation
only. The same seed, roster, hazards, and balance values produce the same
simulation result.

After 90 seconds, forge overtime steers living fighters toward their nearest
opponent. At 180 and 240 seconds it increases weapon reach and power. Overtime
never removes health directly.

## Recording

Social Battle records only `#socialCanvas`; menus, setup, developer controls,
browser chrome, and unused page space are excluded. The export canvas is cropped
to the title, arena, and orb stat panels. Supported browsers receive an MP4
preview, retry, share-link, and download flow. Unsupported environments retain a
playable preview-only battle.

The intro freezes simulation through the fighter callouts, `3 · 2 · 1`, and
`FIGHT!`. Announcer WAVs load asynchronously into Web Audio and share the
recording graph. Missing files fall back to short procedural callout stingers
without blocking a match.

## Run

Serve this directory over HTTP:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Daily Instagram Battle

Export one random two-orb Social Battle:

```bash
npm run battle:export
```

Export and post it to Instagram:

```bash
npm run battle:post
```

The daily command runs the complete production flow:

```text
record WebM -> transcode MP4 -> upload MP4 -> publish Instagram Reel
```

The exporter uses local Chrome in headless mode and writes video plus metadata
under `artifacts/daily-battles/`. Set `CHROME_PATH` if Chrome is not at
`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. The MP4
transcode needs `ffmpeg`; set `FFMPEG_PATH` if it is not on PATH.

Instagram posting uses the Meta Graph API and needs environment variables:

- `IG_USER_ID`: Instagram professional account ID
- `IG_ACCESS_TOKEN`: access token with publishing permissions
- `S3_BUCKET`: bucket for hosted battle videos
- `S3_ACCESS_KEY_ID`: object-storage access key
- `S3_SECRET_ACCESS_KEY`: object-storage secret key
- `S3_PUBLIC_BASE_URL`: public HTTPS base URL for the bucket or CDN
- `S3_REGION`: storage region, or `auto` for Cloudflare R2
- `S3_ENDPOINT`: optional S3-compatible endpoint, such as Cloudflare R2
- `S3_PREFIX`: optional object prefix, defaults to `orb-foundry/daily-battles`

Captions use `ORB 1 vs ORB 2` plus `#weaponballs #orb #simulation`.

## Daily YouTube Publishing

The approved daily YouTube schedule and metadata contract lives in
[`config/youtube-publishing.json`](config/youtube-publishing.json), with the
activation requirements documented in
[`docs/YOUTUBE_PUBLISHING.md`](docs/YOUTUBE_PUBLISHING.md). The separate
external scheduler initiates daily publishing; GitHub Actions is manual-only.
Changes to this repository do not automatically edit the external scheduler's
own settings. Its video-ready allowlist must be populated before uploads run.

Validate the current contract with:

```bash
npm run youtube:validate
```

Run a safe local publishing plan without rendering or uploading:

```bash
npm run youtube:publish -- --dry-run --slot=noon-short --date=2026-09-19
```

The daily batch prepares one Classic Orb Foundry Short and one long-form
video for each of the noon and 3 PM Pacific slots. Both formats favor the
nine newer fighters, can choose any Classic orb except Grappler, and use
one square and one circle. Use `--source=orb-race` for a manual Orb Racer
Short or `--arena-shape=circle` or `--arena-shape=square` to pick a Classic
arena for a manual run.

Each Orb Foundry video preflights one completed fight with distinct
signature action and a close finish. Shorts need 25 seconds of action.
Long form uses the 1920 × 1080 **ORB RACE LONG FORM** preset and needs at
least two minutes. Friday's 3 PM long form is one boss at three times its
base HP against three challengers, with at least four minutes of action.
A normal winner must finish at 40% HP or less. One Punch Man's 1 HP
duels qualify through repeated dodges, late pressure, and varied landed
attacks. The exported fight must match the preflight's winner, remaining
HP, and finish time.

Orb Racer Shorts preflight one matchup with up to three ascending layers
of at least 500 HP. A finished race can play at a deterministic slower
rate to reach the action minimum. The planner can use the closest valid
finished race when it runs out of close candidates. Each slot reports its
own result so a failed candidate in one slot leaves the other available.

YouTube metadata uses readable orb/group names in `{left} VS {right}` titles
(for example, `Splodey VS Jackpot`). Orb Race matchup descriptions ask “Who
will break the {layerHealth} HP layer first, {left} or {right}?” Orb Foundry
uses a fight-specific prompt with `#physics #simulation #satisfying`.
Shorts also use `#shorts`.

Every battle recording also requires announcer coverage. Cue selection uses the
battle's semantic context—mode, matchup shape, phase, and actual split state—so
normal battles use the standard announcer, split announcer clips are used only
for genuinely split/team presentations, and specialized cues fall back to a
generic announcer when their context or asset is unavailable. Selection is
deterministic rather than random. The publisher now blocks an upload unless
announcer assets were loaded and the recording proves an announcer sequence with
at least one spoken cue. Headless export retries transient announcer fetch,
decode, and AudioContext resume failures, and waits until that battle's cues
are buffered before recording. Generation is preflighted from those same requirements
before the browser recorder starts, and the final artifact is checked again;
anything that does not fit is never uploaded.

## Future

The exploration of later picture tools, competition records, models, a
single operation across the channel and the lab, and a sustainable
study-and-show lives in [`docs/FUTURE.md`](docs/FUTURE.md).

## Test

```bash
npm test
```

With the local server running, `npm run qa:classic-showcase` checks the 18
new move poses, Node/Chromium replay agreement, an eight-fighter tournament
recording, spoken cues, and mobile setup. It writes screenshots and a test
MP4 under the system temp folder. The bracket check accelerates simulation
time to verify the recording flow.
