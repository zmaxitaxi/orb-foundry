// Offline only. Search rendered game configurations at the engine's native pace.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { series, tick } from '../orb-battle/arena/source/series.mjs';
import { race, raceTick, racers } from '../orb-battle/arena/source/race.mjs';
import { roster } from '../orb-battle/arena/source/roster.mjs';
import { HZ } from '../orb-battle/arena/source/fight.mjs';

// Pin the campaign to the 54 names in the reviewed Arsenal manifest, even if
// another studio pool expands. Reject a missing weapon or ultimate before use.
const manifest = new URL('../orb-battle/arena/configs/arsenal.txt', import.meta.url);
const fighters = readFileSync(manifest,'utf8').trim().split(/\r?\n/).map(line => line.split('|')[0]);
export function requireArsenal(names) {
    assert.equal(fighters.length,54);
    assert.equal(new Set(fighters).size,54);
    for (const name of names) {
        assert(fighters.includes(name) && roster[name]?.weapon && roster[name].ultimate && !roster[name].boss,
            'Fighter outside the approved Arsenal 54: ' + name);
    }
}
const runners = Object.keys(racers);

// Keep retries on the same score. One complete rotation before repeating a track.
export const playlist = [
    'metamorphosis','countdown','blinding','dreams','army','clocks','dust','runaway',
    'elise','smoke','king','fifth','joy','arcade','canon','cancan','star','stomp',
];
export function trackForDate(dateKey) {
    const day = (Date.parse(dateKey) - Date.UTC(2026,11,21)) / 86400000;
    return playlist[(day % playlist.length + playlist.length) % playlist.length];
}

function battleCandidate(names, seed, wide, hp, copies) {
    const config = {
        wide, seed, relay: wide, together: false, inset: 0,
        teams: names.map(name => Array.from({length: copies}, () => ({
            name, hp, radius: roster[name].radius || 54,
        }))),
    };
    const match = series(config);
    let leader = 0, leadChanges = 0, lastChange = 0;
    while (!match.over && match.tick < (wide ? 240 : 45) * HZ) {
        tick(match);
        if (match.tick === 3 * HZ && !match.events.some(e => e.kind === 'hit')) return;
        const [a, b] = match.s.balls;
        const next = Math.sign(a.hp - b.hp + hp * (match.at[1] - match.at[0]));
        if (leader && next && leader !== next) {
            leadChanges++;
            lastChange = match.tick;
        }
        if (next) leader = next;
    }
    const winner = match.s.winner;
    if (!match.over || winner < 0 || match.tick < (wide ? 120 : 25) * HZ) return;
    if (match.at.some(index => index !== copies - 1)) return;
    const winnerHealthFraction = match.s.balls[winner].hp / hp;
    const signatureMoments = match.events.filter(e => e.kind === 'ultimate').length;
    if (winnerHealthFraction > .2 || signatureMoments < 4) return;
    const firstHitSeconds = match.events.find(e => e.kind === 'hit').n / HZ;
    const metrics = {
        seconds: match.tick / HZ, firstHitSeconds, signatureMoments, winnerHealthFraction,
        leadChanges, lateReversal: lastChange > match.tick * .75, copies,
    };
    return {game: 'battle', names, config, tick: match.tick, winner, metrics};
}

function raceCandidate(names, seed, song) {
    const config = {wide: false, names, seed, course: 'Classic', song, startNote: 0};
    const match = race(config);
    while (!match.over && match.tick < 45 * HZ) raceTick(match);
    if (!match.over || match.winner < 0 || match.tick < 25 * HZ) return;
    const runner = match.lanes[1 - match.winner];
    if (runner.level < match.walls.length - 1) return;
    const runnerUpHealthFraction = runner.hp / match.walls.at(-1);
    if (runnerUpHealthFraction > .15) return;
    const metrics = {seconds: match.tick / HZ, runnerUpHealthFraction, notes: match.notes, layers: match.walls.length};
    return {game: 'race', names, config, tick: match.tick, winner: match.winner, metrics};
}

export function planArena({dateKey, slotId, excluded = new Set()}) {
    if (!['noon-short', 'afternoon-short', 'noon-longform', 'afternoon-longform'].includes(slotId)) {
        throw new Error('Unknown Arena slot');
    }
    const racing = slotId === 'afternoon-short';
    const wide = slotId.endsWith('longform');
    if (!racing) requireArsenal(fighters);
    const pool = racing ? runners : fighters;
    let best, bestScore = -Infinity;
    const budget = racing ? 400 : 160;
    for (let i = 0; i < budget; i++) {
        const hash = createHash('sha256').update([dateKey, slotId, i].join('/')).digest();
        const seed = hash.readUInt32BE(0);
        const left = hash.readUInt32BE(4) % pool.length;
        const right = (left + 1 + hash.readUInt32BE(8) % (pool.length - 1)) % pool.length;
        const names = [pool[left], pool[right]];
        if (names.some(name => excluded.has(name))) continue;
        // Try stock seeds first. Both sides always receive identical HP and team size.
        const stock = i < 4;
        const candidate = racing ? raceCandidate(names, seed, trackForDate(dateKey)) :
            battleCandidate(names, seed, wide, stock ? 100 : 200, wide ? (stock ? 9 : 5) : 1);
        if (!candidate) {
            if (best && i >= 8) {
                best.metrics.attempts = i + 1;
                return best;
            }
            continue;
        }
        const m = candidate.metrics;
        const score = racing ? -m.runnerUpHealthFraction : Number(m.lateReversal) - m.winnerHealthFraction;
        if (score > bestScore) {
            best = candidate;
            bestScore = score;
        }
        best.metrics.attempts = i + 1;
        if (racing || stock || m.lateReversal || i >= 8) return best;
    }
    if (!best) throw new Error('No qualifying Arena matchup for ' + dateKey + '/' + slotId);
    return best;
}
