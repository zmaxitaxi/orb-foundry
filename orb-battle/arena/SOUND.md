# Sound direction for Arsenal

Search a team dropdown, select a fighter and tap its portrait. **Ability** plays the main gesture. **Ultimate** plays the anticipation and release with a sample hit halfway through. Real fights place that hit at the actual contact tick and omit it on a miss. The other 89 fighters retain their existing previews.

## What changed

The earlier renderer selected from 21 timbre presets, replayed a common ascending three-note ultimate cue and reused regular attack notes. All fighters had the same release bass layers. Different audio files could still have the same perceived rhythm.

Each of the 54 now has four scores in source/voices.mjs. Regular attacks combine material, pitch contour and rhythm. An ultimate gets 44 ticks to announce, 195 ticks to move and a separate hit accent. Some long tails overlap. Short secondary cues borrow the fighter's materials at lower levels. Damage, counters, upgrades and win feedback still use the common arena vocabulary. A few special actions still use legacy secondary cues. The synthesis runs at 24 kHz internally and interpolates to 48 kHz stereo. Cache warming is staggered across the two fighters. Neither generation nor playback draws from the simulation random stream.

## Listening notes

- Start with Knuckle and Rivet. Count ten alternating body blows versus six cannon reports with a casing tail. In seed 9 the firing squad misses, so the release should be audible without a collision accent.
- Tether swings in three low arcs. Lance answers with a horn and a short gallop. Compare their ultimates at 6.33 and 8.34 seconds in seed 2758496910.
- Ember and Drift are the stress test. A high bird cry, rough throat and wing bursts meet a snow sweep with descending ice fragments. The animal sounds still have an electronic quality. A few pitched attacks such as Prism and Arc share a bright register.
- The full review reel plays one fighter every 3.2 seconds, regular ability first and ultimate at +0.90. The contact in this reel is illustrative. The local before-after reel repeats the same 5.15 seconds at matched integrated loudness for Lance, Ember and Knuckle, each old then new. Starts are 0, 11.2 and 22.4 seconds.
- Three new encoded fights measured −20.1 to −19.9 LUFS integrated with highest true peak −4.6 dBTP. These measurements apply to the exports. The browser has an additional compressor. Tests cover 216 different deterministic waveforms and browser controls. They cannot establish listener recognition.

## Generate and verify

Run from the arena folder with Node and FFmpeg. Append fighter names after listen.mjs for a short reel. Keep stderr separate from raw audio.

```sh
mkdir -p renders
node source/listen.mjs > renders/voices.f32 2> renders/voices.tsv
ffmpeg -f f32le -ar 48000 -ac 2 -i renders/voices.f32 -c:a aac -b:a 224k renders/54-voices.m4a
node source/arsenal-test.mjs
node source/check.mjs
node source/export.mjs Knuckle Rivet 9 --arsenal
```

## Sources and next experiment

No external sample, model, subscription or credit was used. Keep the timing and impacts procedural. Audition one organic layer at a time on top, then remove any masking synthetic layer. This is a design recommendation based on the listening pass. The services below were researched, not benchmarked.

| Route | Best first test | Tradeoff |
|---|---|---|
| Original Foley | Record a key chain on cloth for Anchor, stiff cards for Dealer, a tape measure ratchet for Zip. Capture three dry variations. | Cheap and controllable. Room noise and mic placement matter. |
| [ElevenLabs Sound Effects](https://elevenlabs.io/docs/overview/capabilities/sound-effects) | A single short creature texture. Set a fixed duration and inspect the quoted cost before generating. | Good candidate for rough, layered sources. Timing and consistency need editing. |
| [Stable Audio Small SFX](https://stableaudio.com/plugin) | Try the local model in a compatible audio host for wind, surf and distant rubble. | Offline generation after setup. Check model terms and machine support first. |
| [Adobe Firefly](https://helpx.adobe.com/firefly/web/work-with-audio-and-video/work-with-audio/voice-to-sound-effects.html) | Guide a phoenix cry by performing its timing and loudness. | Useful for a specific moving gesture. Requires a guide recording. |
| [Sonniss GDC bundle](https://sonniss.com/gdc-bundle-license/) or [Freesound](https://freesound.org/) | Try metal, cracking ice and real surf. Record each source URL and license, favor CC0 on Freesound. | Check redistribution terms before putting samples in a public source tree. |
| [Krotos Weaponiser](https://www.krotosaudio.com/Weaponiser/) | Layer launch, body, mechanism and tail for Scope. | Consider a dedicated tool only if a large sample library becomes worth maintaining. |
| [Web Audio worklet](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet) | Move rendering off the main thread if profiling shows stalls on phones. | More infrastructure. Precomputed gestures are simpler today. |

First optional generation prompts, one second each, no loop, no music, no dialogue, dry and isolated.

1. Ember — One fierce large bird screech, gravelly throat opening into a bright upward rasp, quick cutoff, close microphone.
2. Wisp — Single deep bear huff opening into a brief chest growl, low breath and fur movement.
3. Pack — A single heavy underwater jaw snap with a compact burst of escaping bubbles, close perspective.

Trim silence, align the transient and compare each against the current version at matched loudness on a phone speaker and headphones. Test in mono with the second fighter active. For recognition, randomize six clips at a time, hide the screen and ask listeners for fighter and move type separately. Repeat with new seeds. Record confused pairs and fatigue after five loops before commissioning more.

## Reel index

| Seconds | Fighter | Ability | Ultimate |
|---:|---|---|---|
| 0.0 | Anchor | Drag the anchor | Keel haul |
| 3.2 | Arc | Rainbow bridge | Double rainbow |
| 6.4 | Bang | Key change | Fortissimo |
| 9.6 | Bloom | Flytrap | Rose window |
| 12.8 | Bobber | Reel them in | Big catch |
| 16.0 | Brine | Ocean trident | Neptune's net |
| 19.2 | Butter | Breakfast tower | Short stack |
| 22.4 | Buzz | Hive dive | Queen's guard |
| 25.6 | Chime | Wind chimes | Carillon |
| 28.8 | Cinder | Aftershock | Extinction |
| 32.0 | Crash | Horn lock | Pileup |
| 35.2 | Crypt | Bone archers | Grave march |
| 38.4 | Dealer | Fan the deck | Full house |
| 41.6 | Doodle | One line drawing | Signature |
| 44.8 | Doze | Dream leap | Moonlit flock |
| 48.0 | Drift | Ice roots | Whiteout |
| 51.2 | Dune | Sand breach | Buried city |
| 54.4 | Dusk | Nightfall | Moonfall |
| 57.6 | Ember | Dragon breath | Phoenix |
| 60.8 | Flare | Solar gills | Corona |
| 64.0 | Foil | Parry to extend | King's cross |
| 67.2 | Fold | Split flock | Thousand cranes |
| 70.4 | Grove | Bamboo forest | Thicket |
| 73.6 | Halo | Moon circuit | Orrery |
| 76.8 | Hiss | Constrict | Snake pit |
| 80.0 | Inky | Ink spill | Black tide |
| 83.2 | Knuckle | Uppercut | Ten count |
| 86.4 | Lance | Joust | Royal joust |
| 89.6 | Lucky | Lucky sevens | Jackpot |
| 92.8 | Mason | Brickwork | Fortress |
| 96.0 | Mist | Breaker | High tide |
| 99.2 | Nimbus | Storm pen | Cloud split |
| 102.4 | Nova | Star collapse | Constellation |
| 105.6 | Pack | Feeding rush | Feeding frenzy |
| 108.8 | Pip | Windfall | Windfall |
| 112.0 | Pixel | Pixel invader | Last life |
| 115.2 | Poles | Magnet jaws | Polar shift |
| 118.4 | Prism | Split light | Spectrum |
| 121.6 | Rift | Torn space | World split |
| 124.8 | Rivet | Linked cannons | Firing squad |
| 128.0 | Scope | Crosshairs | Dead center |
| 131.2 | Skitter | Web trap | Widow walk |
| 134.4 | Slice | Scissors | Guillotine |
| 137.6 | Stack | Chain fall | Double six |
| 140.8 | Tether | Wrecking balls | Demolition |
| 144.0 | Thorn | Briar stitch | Briar crown |
| 147.2 | Thud | Hammer rhythm | Anvil drop |
| 150.4 | Tilt | Pinball | Multiball |
| 153.6 | Toad | Tongue lash | Pond hop |
| 156.8 | Toot | Steam express | Grand junction |
| 160.0 | Vortex | Undertow | Maelstrom |
| 163.2 | Wisp | Haunting | Great bear |
| 166.4 | Zenith | Total eclipse | Solar duel |
| 169.6 | Zip | Jaw lock | Seal the sky |

## Local ElevenLabs comparison

The original research above describes the synthesized baseline. For the subsequent local test we used one two-second v3 generation each for Ember, Wisp and Pack at 80 credits per batch. We listened to the first two WAVs from each batch. Ember uses take 2 with the cry delayed 285 ms toward takeoff, Wisp uses take 1 pitched down with a short echo, and Pack uses take 2 with the initial splash compressed. This early build used private WAVs. The shipped mix is described below. Confirm the generating account's usage rights before publishing any sampled version.

Use **E** for the next ultimate's audio, **U** for the banner, **P** for plain bodies and **L** for light mode. Switch before replaying the same seed. The impact accent remains simulation-driven. Only the three featured ultimates use the recording layer. Each 10-second section of the local comparison reel plays five seconds of synthesis followed by the same five seconds with the recording. The order is Ember vs Wisp 10, Wisp vs Pack 32 and Pack vs Ember 28.

To make a local recording bank with your own audio, use a private copy of the arena. The following commands embed samples in both source/takes.mjs and watch.html. Keep both files out of any shared commit.

```sh
python3 source/import-takes.py phoenix.wav bear.wav sharks.wav
python3 source/bundle.py
node source/export.mjs Ember Wisp 10 --arsenal --plain --light --no-banner
node source/export.mjs Ember Wisp 10 --arsenal --plain --light --no-banner --synth
```

## Second local sound pass

The second pass uses six more two-second v3 generations, 480 credits total. The first WAV from each batch was auditioned in isolation and layered with the existing score. Nimbus gets thunder after the electrical charge, Toot gets a passing whistle, Mist gets breaking surf, Hiss has a dry rattle, Buzz has beating wings and Drift gets cracking ice. Pitched and timing-critical gestures elsewhere stay synthetic. Local playback and export share the same sample mixer.

For the nine-input version of the importer, append the six additional WAV file paths in the order thunder, whistle, surf, rattlesnake, bees, ice. Run the bundler again after importing. This was an intermediate build.

## Complete Arsenal mix

The latest optional bank has 116 distinct recordings. Each of 54 fighters gets one short attack and a separate ultimate. Three isolated rubber rebounds, two resin collisions and three damage weights complete the bank. The other 89 fighters retain the classic combat sounds and share impact cues. Use E before replaying the same seed to compare against the synthesized mix. In the picker you can preview both sounds. With no bank, the switch is hidden.

The attack layer follows the simulation event. Foil triggers on swing, Halo on moon creation and the rest on cast. One longer take starts on the ultimate signal. Its delay is baked into the file so that, for example, Thud's impact lands after the fall. The live hit accent still follows the collision. Unleash reduces the synthesized layer without triggering the sample twice. Voice variation comes from tick and side and never consumes simulation randomness.

The two-second effects used v3. The short attacks used one-second prompts. Alternates were compared by ear, including rejected vocalizations on the thorns and frying pan. The shared bounce isolates just the first impact of a bouncing ball. Leading roll was trimmed from both resin takes. Hit weight changes at 6 and 13 damage. The four preview exports measured −20.4 to −20.1 LUFS and at most −4.7 dBTP after AAC.

The website and standalone player include all 116 processed clips and enable them by default. Original WAV files and unused takes are excluded. Playback works offline with no API key or additional generation charges. To extend an existing nine-take module, use a separate private copy and run the following commands.

```sh
python3 source/bank.py path/to/original-nine.mjs path/to/selection.txt path/to/wavs
python3 source/bundle.py
node source/bank-test.mjs
```

Each pipe-separated row contains the sample key, WAV filename, maximum length in ms, delay in ms, high-pass Hz, low-pass Hz and playback rate. Ultimate keys use fighter names. Short keys append .cast. Shared keys use bank0–2, clack0–1 and hit0–2. The previously documented importer overwrites the bank, so keep the original nine as a separate input. The bank test also runs against the empty repository module.

## Boss cues

ElevenLabs generated eleven unique 48 kHz recordings. Oath rings steel before the sweeping slash. Rime uses separate ice fracture and glacier sounds. Sol has a short fire cast, a dragon roar and a separate shell rupture on transformation. Loom plucks a harp then cracks silk on release. Reef layers a leviathan call with a breaking wave. The standard boss warning lasts 92 simulation ticks. Switching off ElevenLabs FX leaves the synthesized accents. Run `node source/bank-test.mjs` to check routing and the 127-recording bank.

## Orb Racer melody timing

**One layer bounce = one beat.** The orb itself must land on a horizontal layer. The shared melody advances on that exact simulation tick, including on a layer-breaking landing or a charge-only landing. Both lanes and all Pack members use the same note cursor. Landings on exactly the same tick sound in unison and consume a single note. Separate ticks always get separate beats, even one tick apart.

Side walls, ball-to-ball collisions, satellites, projectiles, delayed hits, drill taps, saw cuts, debris and the finish never trigger notes or percussion. A layer disappearing from ability damage is not a landing. With music selected, these events are silent. Effects only mode keeps the original effects. The score wraps at its end. Continue song carries the next note into a new race.

Keep note advancement inside `floorContact` in `source/race.mjs`. Do not schedule a tempo clock, queue beats for later, add a debounce window or infer a landing from a generic damage, charge or break event. Preview and MP4 export use the same simulation timestamps. Run `node source/race-test.mjs` after any change to the score, collision logic or audio. It checks every registered song against physical landing frames for all 24 racers, including charge bounces, near-simultaneous and simultaneous landings, and score wraparound.
