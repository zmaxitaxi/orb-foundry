# Orb Battle Ground · Arsenal

Open [the standalone simulator](watch.html) in a browser or run `node serve.mjs` in this folder and visit [the featured duel](http://127.0.0.1:8748/?a=Brine&b=Zenith&seed=22). Click a fighter card to search by name, ability, weapon or ultimate. Press **Fight** for sound. **Replay** keeps the same seed. **New fight** rerolls it. **Next** advances the curated list.

**Arsenal · 54** limits both cards, shuffle and featured battles to the curated roster. **All · 143** also offers the other 89 classic characters. Switching back keeps eligible choices. A link to a classic fighter opens the full list automatically. The pool is a filter. A given fighter has the same rules in both lists.

Arsenal fighters bounce harmlessly on body contact. Damage comes from attacks. For example, Foil cuts with the blade and Pack attacks with pups. Search **weapon** for the 24 equipment users or **creature** for the 30 fighters with innate abilities. These categories describe the fighting style, including machines among the creatures. Classic fighters can still inflict their original contact damage in a mixed fight.

## Comparing the same fight

Press **P** for plain bodies with smooth, centered HP and bold sans-serif labels. Press again for detailed fighters with pixel lettering. **L** switches between night and a white arena with a gray surround. Both controls work during playback and pause. Weapons, attacks, charge, sound and simulation time carry through. Try [Ember vs Drift](http://127.0.0.1:8748/?a=Ember&b=Drift&seed=6&plain=1&light=1) or see the [four views](review/comparison.png). Add `--plain` and/or `--light` to an export command for the same options.

See [30 creature designs](review/creatures.png), [attacks](review/creature-attacks.png) and the [move list](configs/creatures.txt). The meter shows charge until an ultimate starts, then drains during the attack. A banner and sound cue identify the caster.

## Attack timing

- Eight ranged fighters launch actual ammunition. The central round carries a secondary effect to impact or its aimed distance. An intercepted shot can lose the effect. Rivet instead leaves a gun emplacement at launch. Brine can strike again on the return.
- Eleven melee fighters wind up and swing, thrust or close their blades. The simulator tests the active edge once per swing. A follow-up can still reach a distant target. Dusk, Zenith, Rift and Slice also intercept shots.
- Foil keeps a rotating sword, gains reach from parries and emits a crescent on every second blade hit. Crypt, Bobber, Chime and Arc use instruments to direct their abilities.
- The other 30 have no handheld equipment. Wings, fins, shells and other features animate with the fighter. These silhouettes have no damage boxes of their own.

## How power works

Earn one charge for each point dealt, half a charge for each point taken and three for a recognized counter. Marks at 20 and 40 add a level to the regular ability up to its cap. For example, Fold sends more cranes, Halo widens its orbit, Foil extends the blade, Pack speeds up its sharks and Thorn grows longer quills. A cast can still improve the original stat independently. At 60 each fighter gets one ultimate. The first to fill casts first, with lower HP and seed breaking simultaneous ties. A fighter can be knocked out before a queued move fires.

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

Start with [Moonlight express](http://127.0.0.1:8748/?a=Doze&b=Toot&seed=26&pool=arsenal&plain=1&light=1&banner=0). Next plays Drift against Cinder, Hiss against Buzz, Nimbus against Mist, Brine against Anchor and Bobber against Flare. Use **U** for the ultimate popup. The local **E** audio switch is available when the recording bank is installed. Replays use the same physics in both mixes.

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

Try Rift vs Grove 2 for a view through the seam into space, Crypt vs Bang 41 for a skull procession against a rotating piano, Dune vs Drift 18 for an hourglass against fracturing ice, or Knuckle vs Brine 6 for a spring hook against a closing net. All four are available in the featured menu. Plain mode adds small exterior silhouettes to 14 fighters and keeps HP clear. The 24 handheld weapons have individual fittings.

The optional local ElevenLabs bank covers all 54 Arsenal fighters, wall rebounds, body collisions and damage. [Sound notes](SOUND.md) explain the mix and sample-free fallback. Run `node source/bank-test.mjs` to verify real event routing in either build.
