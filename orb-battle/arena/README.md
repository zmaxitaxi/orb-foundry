# Orb Battle Ground · Arsenal

**Hosted websites** · See the [Orb Battle Ground and Orb Racer guide](launch/README.md) for local previews, mobile entry points, visitor counting and releases.

Open [the standalone simulator](watch.html) in a browser or run `node serve.mjs` in this folder and visit [the featured duel](http://127.0.0.1:8748/?a=Brine&b=Zenith&seed=22). Open a team dropdown to search the roster. Tap a fighter or its arena preview to inspect its moves, hear the sound cues and edit health or size. The center button starts the fight. Click the arena during play to pause or resume. Settings includes presets, sound, view options and the seed.

**Arsenal · 54** limits both cards, shuffle and featured battles to the curated roster. **All · 143** also offers the other 89 classic characters. Switching back keeps eligible choices. A link to a classic fighter opens the full list automatically. The pool is a filter. A given fighter has the same rules in both lists.

Ordinary Arsenal body contact is harmless. Anchor can ram during an active chain pull. Damage comes from attacks. For example, Foil cuts with the blade and Pack attacks with pups. Search **weapon** for the 24 equipment users or **creature** for the 30 fighters with innate abilities. These categories describe the fighting style, including machines among the creatures. Classic fighters can still inflict their original contact damage in a mixed fight.

## Comparing the same fight

Press **P** for plain bodies with smooth, centered HP and bold sans-serif labels. Press again for detailed fighters with pixel lettering. **L** switches between night and a white arena with a gray surround. Both controls work during playback and pause. Weapons, attacks, charge, sound and simulation time carry through. Try [Ember vs Drift](http://127.0.0.1:8748/?a=Ember&b=Drift&seed=6&plain=1&light=1) or see the [four views](review/comparison.png). Add `--plain` and/or `--light` to an export command for the same options.

See [30 creature designs](review/creatures.png), [attacks](review/creature-attacks.png) and the [move list](configs/creatures.txt). The meter fills on a timer and shows the seconds remaining. During the attack it shows remaining action time. A banner and sound cue identify the caster.

## Attack timing

- Eight ranged fighters launch actual ammunition. The central round carries a secondary effect to impact or its aimed distance. An intercepted shot can lose the effect. Rivet instead leaves a gun emplacement at launch. Brine can strike again on the return.
- Eleven melee fighters wind up and swing, thrust or close their blades. The simulator tests the active edge once per swing. A follow-up can still reach a distant target. Dusk, Zenith, Rift and Slice also intercept shots.
- Foil keeps a rotating sword, gains reach from parries and emits a crescent on every second blade hit. Crypt, Bobber, Chime and Arc use instruments to direct their abilities.
- The other 30 have no handheld equipment. Wings, fins, shells and other features animate with the fighter. These silhouettes have no damage boxes of their own.

## How power works

Each Arsenal fighter readies an ultimate after eight seconds of simulation time. The clock restarts at the start of each ultimate. Pausing freezes the clock. A ready fighter waits through stuns, silence, grapples and the other fighter's ultimate. The earlier deadline goes first, with the seed deciding ties. A fighter can be knocked out before a queued move fires.

Combat points upgrade the regular attacks independently. Each point dealt grants one, damage taken grants half, and counters give three. Upgrades at 20 and 40 persist through successive ultimates.

The ultimate symbol appears at the locked aim point for 44 ticks. Live geometry then plays for 195 ticks. Some patterns affect the entire board. The bright phase can hit once. Fading shapes cannot deal a second hit. Other existing hazards stay live. Both fighters keep moving throughout. Matches use a 120 Hz fixed step. A damage increase at 35 seconds and equal pressure starting at 42 seconds resolve stalls.

[Weapons](review/weapons.png) · [Ultimate poses](review/ultimates.png) · [Fighter, weapon and ultimate mapping](configs/arsenal.txt)

Those two sheets use controlled poses. For natural seeds try Brine vs Zenith 22, Scope vs Rift 21, Grove vs Hiss 16 and Pixel vs Foil 28. The two space fighters are original takes on existing roster entries. Seed compatibility is scoped to this build.

## Development

Run from this directory. The player and embedded version require no npm dependencies. Node tools use the packages locked in this folder. Run `npm ci` before using the checks. The browser checks require Playwright Chromium and a running local server.

```sh
python3 source/build.py
python3 source/bundle.py
node source/regression.mjs
node source/arsenal-test.mjs
node source/weapon-test.mjs
node source/creature-test.mjs
node source/contenders.mjs --forms
node source/contenders.mjs
node source/check.mjs
node source/export.mjs Brine Zenith 22 --arsenal
python3 source/verify.py
```

The export and media checks require FFmpeg and FFprobe. The movies are local outputs. The original duel links in Help open separate legacy players whose optional video modes also use local renders.

Keep physics in fight.mjs, regular move shapes in setpieces.mjs and ultimate capsules in finale.mjs. action.mjs provides aiming and reach for animated weapons. regalia.mjs draws equipment and markings. creatures.mjs animates the innate fighters. hud.mjs handles typography and meters. armory.mjs supplies instruments and secondary props. art.mjs reads the same endpoints as the collision checks. audio.mjs synthesizes a shared damage sound with a fighter-specific tail, plus separate launch and resolution cues. watch.mjs owns the picker, the URL and real-time playback. The sibling cast folder supplies source art and names at build time. The separate Orb Racer code is unchanged.

See [sound design and reel index](SOUND.md) for the ability and ultimate auditions.

## Simple orbs and detailed attacks

Start with [Moonlight express](http://127.0.0.1:8748/?a=Doze&b=Toot&seed=26&pool=arsenal&plain=1&light=1&banner=0). Next plays Drift against Cinder, Hiss against Buzz, Nimbus against Mist, Brine against Anchor and Bobber against Flare. Use **U** for the ultimate popup. Press **E** to switch between the included recordings and synthesis. Replays use the same physics in both mixes.

[Regular attacks](review/ability-light.png) show isolated first casts with the opponent's casts delayed. [Ultimate frames](review/ultimate-light.png) come from seeded battles. Run `node source/atlas.mjs` to rebuild both grids. The effect painter in source/effects.mjs uses the same points and segments as the simulation. It adds moving details like bee wings, individual domino faces, swaying bell clappers and alternating chain links. The three earlier creatures and the cobra still use their specialized painters in art.mjs.

To rebuild the six-match reel, run the following from the arena directory with Node and FFmpeg installed.

```sh
node source/export.mjs Doze Toot 26 --arsenal --light --plain --no-banner
node source/export.mjs Drift Cinder 31 --arsenal --light --plain --no-banner
node source/export.mjs Hiss Buzz 23 --arsenal --light --plain --no-banner
node source/export.mjs Nimbus Mist 14 --arsenal --light --plain --no-banner
node source/export.mjs Brine Anchor 16 --arsenal --light --plain --no-banner
node source/export.mjs Bobber Flare 26 --arsenal --light --plain --no-banner
python3 source/showreel.py
```

The reel script checks the decoded frames, audio duration and true peaks and cuts five seconds around each pair of ultimates. See [sound notes](SOUND.md) for local sample options.

## Featured duels and sound

Try Rift vs Grove 2 for a view through the seam into space, Crypt vs Bang 41 for a skull procession against a rotating piano, Dune vs Drift 18 for an hourglass against a celestial stag, or Knuckle vs Brine 6 for a spring hook against a golden trident. All four are available in the featured menu. Plain mode adds small exterior silhouettes to 14 fighters and keeps HP clear. The 24 handheld weapons have individual fittings.

The included ElevenLabs bank covers all 54 Arsenal fighters, wall rebounds, body collisions and damage. [Sound notes](SOUND.md) explain the mix and sample-free fallback. Run `node source/bank-test.mjs` to verify real event routing in either build.

## Timed ultimate replays

[Drift vs Anchor](watch.html?a=Drift&b=Anchor&seed=2&pool=arsenal&light=1&plain=1&banner=0) pairs the stag with the falling ship. [Toot vs Arc](watch.html?a=Toot&b=Arc&seed=4&pool=arsenal&light=1&plain=1&banner=0) shows rails building up before the trains arrive. [Nova vs Tilt](watch.html?a=Nova&b=Tilt&seed=12&pool=arsenal&light=1&plain=1&banner=0) pits a star grid against pinball. [Lance vs Mason](watch.html?a=Lance&b=Mason&seed=35&pool=arsenal&light=1&plain=1&banner=0) shows the mounted charge and brick hammer.

Run `node source/redesign-test.mjs` to check recurring deadlines, tie order and special attack interactions.

## Battle studio

Choose a starter from each team dropdown. Set a radius from 26 to 144 pixels for each starter or reserve. This changes the collision radius and body size. Weapon reach remains a separate stat. Set each HP field from 1 to 9,999. Healing stops at that fighter’s own maximum. Rime is always at one HP. The preview URL stores the seed, teams, starting health, format, size and visual settings. Preview mute and local voice are device controls.

- **Duel** makes a portrait Short. **Team relay** uses the same framing with up to 12 entries per side. Click **Add orb** to append. Tap a reserve to promote, replace or remove it. Up next appears below each name. Survivors keep HP, rank, upgrade points, remaining ultimate cooldown and limited boss resources. The next fighter launches from a free edge on the knockout tick. The survivor keeps position and velocity. Hazards and temporary status effects reset. The result shows the entire winning lineup in roster order.
- **Long form** makes a 16:9 battle. Pick a boss preset or assemble both teams. The full, medium and compact options set movement and projectile bounds to 900, 780 or 660 units. Stage-wide spells can extend past those walls. Oath locks a lethal sword sweep. Rime has 22 evasions and twin frost beams. Sol enters its second phase at half HP. Loom closes a silk cage. Reef drives jaw waves through the arena with a moving escape gap.
- **Play** starts the simulation. **Skip to result** simulates to completion. **Download MP4** replays the completed simulation at 60 fps with the selected visuals and sound mix. The export includes battle audio even when preview playback is muted. Browser speech stays out of the recording. Keep the tab open until the download finishes. No upload is performed.
- Use a browser with WebCodecs H.264 and AAC encoding on localhost or HTTPS. Tested with Chromium on macOS. MP4 assembly uses the included MIT-licensed [mp4-muxer](source/mux.LICENSE). Compressed output is assembled in memory, so unusually long, high-HP relays need additional memory.

Run `node source/series-test.mjs --benchmark` for team and boss checks. Run `node source/studio-test.mjs` with the local server active for Chromium selection, queue, export and mobile tests. This test needs FFprobe. Rebuild the offline player with `python3 source/bundle.py`. See [balance results](BALANCE.md).

### Long form team battles

Select **Long form → Fight together**. Use **＋ 2 vs 2** for an instant matchup, or **Add orb** on either side for uneven teams, including bosses. Tap a fighter to edit health or size. Teams have up to 12 fighters each. The preview scales a team's radii down proportionally if needed to fit its starting formation. For readable action, start with two or three per side.

Cyan and coral rings mark teammates. Allies bounce off one another without friendly fire. Each fighter targets live opponents independently. The side panels track health, ultimate charge in gold and eliminations. The last team standing wins. Choose **Relay** to fight one at a time with the same lineup. Older links with reserves still open as relays.

Run `node source/teams-test.mjs` for simultaneous battle coverage. [Play Foil and Drift vs Arc and Ember](watch.html?mode=long&format=teams&a=Foil&b=Arc&q0=Drift.100&q1=Ember.100&seed=15).

Battle setup includes quick controls for plain orbs, light theme, ultimate alerts, preview sound and the seed. These mirror Settings and stay outside the player.

### Orb Racer

Choose **Orb Racer** from home or the studio tabs. [Fibonacci vs Golden Ratio](watch.html?mode=race&raceSeed=44) uses the million-point course. [Try the landscape marathon](watch.html?mode=race&shape=wide&course=Marathon&raceSeed=44) for a trillion-point finish. Choose a different racer above either lane or tap a portrait to cycle. The two axes are independent. Shorts and Long form change framing. Sprint, Classic and Marathon change the course. Both cameras look down the same two vertical lanes.

Press Play, then tap the race to pause or resume. Replay keeps the seed, New seed changes launch conditions, and Skip to finish runs the simulation to completion. Download MP4 encodes 60 fps H.264 with stereo AAC locally in a WebCodecs-capable browser. Sound off mutes preview only. The first racer through the checkered line wins. Crossing on the same simulation tick produces a tie.

### Choosing a race length

Search **Fast**, **Steady**, **Slow** or **Variable** in the racer picker. These labels describe Classic pace. A race ends at the first finish, so choose two slow racers for a longer melody. Portal vs Halo plays all 133 notes of METAMORPHOSIS at seed 44 on Classic. Echo vs Tempo gives a slower pulse. Square vs Double is a quick power race.

Math racers follow their sequences. Ability racers can gain power through secondary contacts, resources or movement. Only physical layer bounces play the melody. Power and launch heights are independent of the opponent and the song. Large leads are expected. Avoid tuning to a common win rate.

<details>
<summary>Median solo times and note counts across eight seeds in both lanes</summary>

Run `node source/race-pacing.mjs` to reproduce these measurements. Times exclude the celebration. In a duel both lanes contribute notes until the first finish.

Racer | Sprint s | Classic s | Marathon s | Classic solo beats
---|---:|---:|---:|---:
Fibonacci | 17.8 | 33.9 | 67.0 | 30
Golden Ratio | 15.7 | 30.8 | 62.2 | 29
Double | 13.6 | 27.6 | 54.7 | 26
Square | 13.7 | 27.0 | 53.4 | 25
Factorial | 15.4 | 28.4 | 54.4 | 27
Dice | 19.8 | 37.5 | 71.9 | 33.5
Bolt | 14.1 | 27.9 | 55.8 | 25
Halo | 21.4 | 44.7 | 91.4 | 43
Drill | 15.4 | 31.9 | 68.1 | 40
Pack | 15.9 | 38.4 | 91.9 | 125.5
Flare | 16.7 | 30.6 | 55.4 | 26
Grow | 22.0 | 41.1 | 76.0 | 37
Tempo | 26.8 | 54.7 | 102.5 | 64
Fuse | 19.2 | 38.8 | 80.2 | 36
Echo | 23.5 | 54.1 | 115.3 | 55
Magnet | 23.4 | 46.3 | 93.2 | 43
Carry | 20.2 | 40.8 | 82.2 | 38
Saw | 21.4 | 40.1 | 80.0 | 45
Comet | 21.2 | 40.8 | 80.0 | 37
Portal | 21.7 | 45.6 | 92.8 | 108
Frost | 22.5 | 46.5 | 93.5 | 45
Pascal | 16.7 | 30.5 | 58.0 | 27
Prism | 14.8 | 33.3 | 73.5 | 31
Pendulum | 24.5 | 53.2 | 114.5 | 50.5

</details>

### Simulation and tests

- Race tuning, ability progression, wall health and fixed-step physics are in `source/race.mjs`. Gravity is shared at 3,500 lane pixels/s². Solve wall and floor contact within each 120 Hz step. Rebound energy depends on incident speed, surface breakage, spring height and seeded elasticity. There is no position-based boost. Never use battle tuning for racers.
- `source/raceart.mjs` draws both aspect ratios. `source/raceaudio.mjs` synthesizes contact, wall, ability, break and finish cues. Preview and export consume the same events.
- Run `node source/race-test.mjs` for the 9,936-race sweep, replay and sound checks. Run `node source/race-ui-test.mjs` with the local server active for the control and tab tests.

#### Musical races and custom courses

Choose Shorts or Long form, Layers, Music and Shuffle on the setup screen. Settings includes the seed and lane swap. **Layers** edits 1–32 shared walls with integer strength up to 1 trillion each. Change individual values, or set the first HP, multiplier and layer count and press **Fill**. **Apply** starts a fresh setup using that course. Selecting a preset returns to its default layers. The link stores the custom list, underlying course, racers, music, format and seed.

All 24 racers run at 75% of the original simulation speed. The 120 Hz clock drives replay, analytics and MP4 output. Three physics steps run every four clock ticks. Outcomes and launch conditions are unchanged.

The matchup panel and portrait studio player match Battle’s preview dimensions. Fullscreen and exported Shorts retain the full 1080 × 1920 composition. Long form stays at 1920 × 1080.

**One layer bounce = one beat.** The orb itself must land on a horizontal layer. The shared melody advances on that exact simulation tick, including on a layer-breaking landing or a charge-only landing. Both lanes and all Pack members use the same note cursor. Landings on exactly the same tick sound in unison and consume a single note. Separate ticks always get separate beats, even one tick apart.

Side walls, ball-to-ball collisions, satellites, projectiles, delayed hits, drill taps, saw cuts, debris and the finish never trigger notes or percussion. A layer disappearing from ability damage is not a landing. With music selected, these events are silent. Effects only mode keeps the original effects. The score wraps at its end. Continue song carries the next note into a new race. See [the audio regression rules](SOUND.md#orb-racer-melody-timing).

Eighteen synthesized arrangements include Runaway, Clocks and Blinding Lights on piano. Synth & bass offers METAMORPHOSIS on a metallic cowbell, The Final Countdown on synth brass, Sweet Dreams on pulse synth and Another One Bites the Dust on bass. Pop selections are short instrumental interpretations. Check music rights before publishing.

The monophonic classical reductions select one pitch per onset from Mutopia editions of [Für Elise](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=931), [In the Hall of the Mountain King](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1888), [Symphony No. 5, first movement](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=941) and [Canon in D](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1700). The Canon violin part was adapted from Jim Paterson, [mfiles](https://www.mfiles.co.uk), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Timing comes from race contacts.

| Racer | Watch for |
|---|---|
| Fibonacci | Two terms merge on descent. The addition is shown above the lane. |
| Golden Ratio | A golden spiral sweeps wider with each power of φ. |
| Double | Doubles on every strike and charges after four strikes. |
| Square | Nested frames rotate a quarter turn as the base doubles. |
| Factorial | A ticking dial counts the factors on increasingly heavy jumps. |
| Dice | Each throw shows the multiplier. A triple takes a charge bounce. |
| Bolt | Wall contact doubles charge and lengthens the lightning wake. |
| Halo | Its satellite gains reach and orbital speed. |
| Drill | The drill gets extra taps at 100 and 10,000 power. |
| Pack | The first split makes three racers, then a fourth joins at layer seven. |
| Flare | The descending beam gains width and bonus damage with each jump. |
| Grow | The body and collision radius expand together, with a deeper impact. |
| Tempo | Lower rebounds shorten the interval between strikes. |
| Fuse | Two lit sparks signal a fivefold third strike. |
| Echo | Delayed damage can strike the next layer. |
| Magnet | Each iron shard caught adds 25% to the landing. |
| Carry | Overkill rolls into the next impact. |
| Saw | Longer runs cut every 42 pixels with increasingly sharp teeth. |
| Comet | The apex releases a growing shower of fragments. |
| Portal | Mirrored entry returns to the ceiling with rising launch speed. |
| Frost | A layer below half freezes and shatters on the next strike. |
| Pascal | Central binomial coefficients grow between charge bounces. |
| Prism | Side contacts store up to five light rays. |
| Pendulum | A weighted bob on a slack chain can strike before its carrier. |
