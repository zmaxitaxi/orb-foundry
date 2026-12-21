# Arsenal balance check

Each fighter faced 53 rivals twice from each side at 100 HP in the full arena. The same 5,724 fights were simulated before and after tuning. Rounds 111 and 112 use seeds separate from fitting rounds 1 through 8. The average absolute distance of a fighter’s win rate from 50% fell from 20.0 to 5.0 percentage points. Individual counters, custom HP, smaller arenas and relay order can still produce lopsided fights.

The tuning table scales regular damage and cast frequency. Ultimate damage and eight-second deadlines remain independent of the table. Regenerate both test samples with `node source/balance.mjs 111 2 --baseline` and `node source/balance.mjs 111 2`. Draws count as half a win.

| Fighter | Before | After | After wins / 212 |
|---|---:|---:|---:|
| Anchor | 17.9% | 50.5% | 107 |
| Arc | 11.8% | 57.1% | 121 |
| Bang | 25.0% | 45.3% | 96 |
| Bloom | 47.6% | 36.3% | 77 |
| Bobber | 82.1% | 50.5% | 107 |
| Brine | 74.1% | 50.0% | 106 |
| Butter | 31.1% | 46.2% | 98 |
| Buzz | 31.6% | 65.6% | 139 |
| Chime | 36.3% | 45.3% | 96 |
| Cinder | 50.9% | 58.5% | 124 |
| Crash | 25.0% | 56.6% | 120 |
| Crypt | 52.4% | 42.0% | 89 |
| Dealer | 95.8% | 54.2% | 115 |
| Doodle | 24.1% | 48.1% | 102 |
| Doze | 36.8% | 38.2% | 81 |
| Drift | 70.8% | 51.4% | 109 |
| Dune | 44.3% | 47.6% | 101 |
| Dusk | 35.8% | 57.5% | 122 |
| Ember | 80.2% | 56.6% | 120 |
| Flare | 24.1% | 64.2% | 136 |
| Foil | 70.3% | 49.1% | 104 |
| Fold | 14.6% | 63.2% | 134 |
| Grove | 50.9% | 59.0% | 125 |
| Halo | 65.6% | 48.1% | 102 |
| Hiss | 15.6% | 48.1% | 102 |
| Inky | 67.5% | 45.8% | 97 |
| Knuckle | 59.4% | 44.8% | 95 |
| Lance | 44.8% | 42.9% | 91 |
| Lucky | 22.2% | 50.0% | 106 |
| Mason | 83.5% | 46.7% | 99 |
| Mist | 26.4% | 55.2% | 117 |
| Nimbus | 48.1% | 51.4% | 109 |
| Nova | 67.0% | 49.1% | 104 |
| Pack | 34.9% | 46.7% | 99 |
| Pip | 85.4% | 48.1% | 102 |
| Pixel | 95.3% | 50.0% | 106 |
| Poles | 43.4% | 60.8% | 129 |
| Prism | 34.9% | 60.4% | 128 |
| Rift | 64.2% | 54.7% | 116 |
| Rivet | 85.4% | 42.9% | 91 |
| Scope | 96.2% | 39.6% | 84 |
| Skitter | 38.7% | 42.9% | 91 |
| Slice | 65.6% | 52.8% | 112 |
| Stack | 34.0% | 50.5% | 107 |
| Tether | 57.1% | 53.3% | 113 |
| Thorn | 45.8% | 49.5% | 105 |
| Thud | 68.9% | 47.2% | 100 |
| Tilt | 66.0% | 45.8% | 97 |
| Toad | 21.2% | 38.2% | 81 |
| Toot | 63.7% | 47.2% | 100 |
| Vortex | 36.8% | 47.2% | 100 |
| Wisp | 17.0% | 50.9% | 108 |
| Zenith | 72.2% | 49.5% | 105 |
| Zip | 40.1% | 46.7% | 99 |

## Four-fighter boss challenge

Each boss faced 36 rotating lineups split evenly across all three arenas. These are design checks, with a deliberately harder solo opponent. Team size and composition will change the odds. Run `node source/series-test.mjs --benchmark` to repeat.

| Boss | Wins / 36 | Mean knockouts | Mean seconds |
|---|---:|---:|---:|
| Oath | 26 | 3.58 | 38.7 |
| Rime | 22 | 3.56 | 42.4 |
| Sol | 27 | 3.72 | 53.3 |
| Loom | 14 | 3.31 | 52.7 |
| Reef | 23 | 3.61 | 47.4 |
