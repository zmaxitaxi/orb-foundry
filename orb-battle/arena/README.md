# Orb Battle Ground · Arsenal

Open [the standalone simulator](watch.html) in a browser or run `node serve.mjs` in this folder and visit [the featured duel](http://127.0.0.1:8748/?a=Dusk&b=Zenith&seed=13). Click a fighter card to search by name, ability, weapon or ultimate. Press **Fight** for sound. **Replay** keeps the same seed. **New fight** rerolls it. **Next** advances the curated list.

**Arsenal · 54** limits both cards, shuffle and featured battles to weapon fighters. **All · 143** also offers the other 89 classic characters. Switching back keeps eligible choices. A link to a classic fighter opens the full list automatically. The pool is a filter. A given fighter has the same rules in both lists.

Arsenal fighters bounce harmlessly on body contact. Damage comes from attacks. For example, Foil cuts with the blade and Pack attacks with pups. The held item on a caster shows which ability it uses. Touching a decorative handle never scores a hit. Classic fighters can still inflict their original contact damage in a mixed fight.

## How power works

Earn one charge for each point dealt, half a charge for each point taken and three for a recognized counter. Gold segments at 20 and 40 add a level to the regular ability up to its cap. For example, Fold sends more cranes, Halo widens its orbit, Foil extends the blade, Pack speeds up its sharks and Thorn grows longer quills. A cast can still improve the original stat independently. At 60 each fighter gets one ultimate. The first to fill casts first, with lower HP and seed breaking simultaneous ties. A fighter can be knocked out before a queued move fires.

The weapon appears at the locked aim point for 44 ticks. Live geometry then plays for 195 ticks. Some patterns affect the entire board. The bright phase can hit once. Fading shapes cannot deal a second hit. Other existing hazards stay live. Both fighters keep moving throughout. Matches use a 120 Hz fixed step. A damage increase at 35 seconds and equal pressure starting at 42 seconds resolve stalls.

[Weapons](review/weapons.png) · [Ultimate poses](review/ultimates.png) · [Fighter, weapon and ultimate mapping](configs/arsenal.txt)

Those two sheets use controlled poses. For natural seeds try Dusk vs Zenith 13, Fold vs Bloom 16, Chime vs Buzz 7, and Mist vs Ember 24. The two space fighters are original takes on existing roster entries. Seed compatibility is scoped to this build.

## Development

Run from this directory. The player and embedded version require no npm dependencies. Node tools use the packages locked in this folder. Run `npm ci` before using the checks. The browser checks require Playwright Chromium and a running local server.

```sh
python3 source/build.py
python3 source/bundle.py
node source/regression.mjs
node source/arsenal-test.mjs
node source/contenders.mjs
node source/check.mjs
node source/export.mjs Dusk Zenith 13 --arsenal
python3 source/verify.py
```

The export and media checks require FFmpeg and FFprobe. The movies are local outputs. The original duel links in Help open separate legacy players whose optional video modes also use local renders.

Keep physics in fight.mjs, regular move shapes in setpieces.mjs and ultimate capsules in finale.mjs. The weapon drawings live in armory.mjs. art.mjs reads the same endpoints as the collision checks. audio.mjs synthesizes a shared damage sound with a fighter-specific tail, plus separate launch and resolution cues. watch.mjs owns the picker, the URL and real-time playback. The sibling cast folder supplies source art and names at build time. The separate Orb Racer code is unchanged.
