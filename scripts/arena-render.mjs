import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp, rm, writeFile, link} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {dirname, join, resolve} from 'node:path'
import {pipeline} from 'node:stream/promises'
import {loadArt} from '../orb-battle/arena/source/art.mjs'
import {series, tick, drawSeries} from '../orb-battle/arena/source/series.mjs'
import {sound, compress} from '../orb-battle/arena/source/audio.mjs'
import {race, raceTick} from '../orb-battle/arena/source/race.mjs'
import {raceDraw} from '../orb-battle/arena/source/raceart.mjs'
import {raceSound, scoreLength} from '../orb-battle/arena/source/raceaudio.mjs'

// Resolve native dependencies from the same package as the local studio exporter.
const requireArena = createRequire(new URL('../orb-battle/arena/package.json', import.meta.url))

function verify(match, plan) {
    assert(match.over, 'Arena run did not finish')
    assert.equal(match.tick, plan.tick, 'Finish time changed')
    assert.equal(plan.game === 'race' ? match.winner : match.s.winner, plan.winner, 'Winner changed')
}

// The studio uses one interleaved stereo pair per 48 kHz sample and 120 ticks/s.
// FFmpeg handles AAC priming through timestamps. No browser priming offset is needed.
function soundtrack(events, frames, synth) {
    const pcm = new Float32Array(frames * 800 * 2)
    for (const e of events) {
        const [left, right] = synth({...e, hybrid: true})
        for (let i = 0, j = e.n * 800; i < left.length && j < pcm.length; i++, j += 2) {
            pcm[j] += left[i]
            pcm[j + 1] += right[i]
        }
    }
    for (let i = 0; i < pcm.length; i++) pcm[i] = compress(pcm[i])
    return Buffer.from(pcm.buffer)
}

export async function renderArena(plan, outputPath) {
    const {game, names, config} = plan
    assert(['race', 'battle'].includes(game))
    assert(Number.isInteger(plan.tick) && plan.tick > 0 && plan.tick <= 120 * 240)
    assert([0, 1].includes(plan.winner))
    const racing = game === 'race'
    const [make, advance, draw, synth] = racing
        ? [race, raceTick, raceDraw, raceSound]
        : [series, tick, drawSeries, sound]
    assert.deepEqual(names, racing ? config.names : config.teams.map(team => team[0].name))
    if (racing) assert(scoreLength(config.song) > 0, 'Racer requires a music track')
    const reference = make(config)
    while (!reference.over && reference.tick < plan.tick) advance(reference)
    verify(reference, plan)
    if (racing) {
        assert(reference.notes > 0 && reference.notes === plan.metrics.notes)
        assert(reference.events.every(e => e.song === config.song && (e.note == null || e.layerBounce)))
    }

    const {createCanvas, loadImage} = requireArena('@napi-rs/canvas')
    if (!racing) await loadArt(svg => loadImage(Buffer.from(svg)))
    const [width, height] = config.wide ? [1920, 1080] : [1080, 1920]
    const frames = Math.ceil(reference.tick / 2) + 95
    const view = racing ? {night: false} : {light: true, plain: false, banner: true, hybrid: true}
    const match = make(config)
    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext('2d')
    async function* video() {
        for (let frame = 0; frame < frames; frame++) {
            while (!match.over && match.tick < frame * 2) advance(match)
            const post = frame * 2 - match.tick
            if (!racing && !('document' in globalThis)) {
                // drawSeries allocates offscreen canvases for wide views
                // and the relay finish. Scope the Node adapter to this synchronous call.
                globalThis.document = {createElement: () => createCanvas(1080, 1920)}
                try { draw(ctx, match, post, view) }
                finally { delete globalThis.document }
            } else {
                draw(ctx, match, post, view)
            }
            yield Buffer.from(canvas.data())
        }
        verify(match, plan)
        assert.deepEqual(match.history, reference.history)
        assert.deepEqual(match.events, reference.events)
    }

    const target = resolve(outputPath)
    const dir = await mkdtemp(join(dirname(target), '.arena-'))
    const audio = join(dir, 'effects.pcm')
    const movie = join(dir, 'game.mp4')
    try {
        await writeFile(audio, soundtrack(reference.events, frames, synth))
        const encoder = spawn(process.env.FFMPEG_PATH || 'ffmpeg', [
            '-v', 'error', '-nostdin', '-f', 'rawvideo', '-pix_fmt', 'rgba',
            '-s', width + 'x' + height, '-r', '60', '-i', 'pipe:0',
            '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', audio,
            '-c:v', 'libx264', '-threads', '4', '-preset', 'veryfast', '-crf', '15',
            '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', movie
        ], {stdio: ['pipe', 'ignore', 'inherit']})
        const closed = once(encoder, 'close')
        const [encoded, streamed] = await Promise.allSettled([closed, pipeline(video(), encoder.stdin)])
        if (encoded.status === 'rejected') throw encoded.reason
        if (streamed.status === 'rejected') throw streamed.reason
        assert.equal(encoded.value[0], 0, 'Arena FFmpeg encode failed')
        await link(movie, target) // Commit only a verified, complete file. Never clobber a prior run.
        return {frames, width, height, seconds: frames / 60, view}
    } finally {
        await rm(dir, {recursive: true, force: true})
    }
}
