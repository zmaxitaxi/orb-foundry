import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {link, mkdtemp, rm} from 'node:fs/promises'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

import {displayName, aliases} from '../../orb-battle/arena/source/display-names.mjs'
const restored = new Set(Object.values(aliases))
const legacyBank = fileURLToPath(new URL('./legacy-voice/', import.meta.url))
const rate = 48000
const bank = fileURLToPath(new URL('../../assets/audio/arena/', import.meta.url))
const ffmpeg = (args, input) => execFileSync(process.env.FFMPEG_PATH || 'ffmpeg',
    ['-v', 'error', '-nostdin', ...args], {input, maxBuffer: 2048 * 1024})

function decode(path) {
    const bytes = ffmpeg(['-i', path, '-map', '0:a:0', '-t', '6', '-ar', String(rate), '-ac', '1', '-f', 'f32le', '-'])
    return new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4)
}

function score(reference, actual) {
    let dot = 0, a = 0, b = 0
    for (let i = 0; i < reference.length; i++) {
        dot += reference[i] * actual[i]
        a += reference[i] ** 2
        b += actual[i] ** 2
    }
    return {correlation: dot / Math.sqrt(a * b), gain: dot / a}
}

// Verify each spoken word in the decoded AAC track, including its timeline
// position. The effect track alone must never count as an announcement.
export async function announceArena(plan, inputPath, outputPath) {
    const names = plan.names.map(displayName)
    const [left, right] = names
    const chunks = [Buffer.alloc(rate * 4 * 0.1)]
    let offset = chunks[0].length / 4
    const words = [left, 'versus', right].map(word => {
        assert(/^[a-z0-9 -]+$/i.test(word), 'Unexpected announcer label')
        const samples = decode(join(restored.has(word) ? legacyBank : bank, word.toLowerCase().replaceAll(' ', '-') + '.mp3'))
        const peak = samples.reduce((max, value) => Math.max(max, Math.abs(value)), 0)
        assert(samples.length > rate * .14 && peak > .025, 'Missing voice for ' + word)
        const power = samples.reduce((sum, value) => sum + value * value, 0)
        const gain = Math.min(.79 / peak, .16 / Math.sqrt(power / samples.length))
        const reference = samples.map(value => value * gain)
        const start = offset
        chunks.push(Buffer.from(reference.buffer), Buffer.alloc(rate * 4 * .13))
        offset += reference.length + rate * .13
        return {word, start, reference}
    })
    const seconds = offset / rate
    assert(seconds < 6, 'Unexpected announcement length')
    const target = resolve(outputPath)
    const dir = await mkdtemp(join(dirname(target), '.announcement-'))
    const mixed = join(dir, 'mix.mp4')
    try {
        const duck = "volume='0.17+0.83*clip((t-" + seconds + ")/0.36,0,1)':eval=frame"
        ffmpeg(['-i', resolve(inputPath), '-f', 'f32le', '-ar', String(rate), '-ac', '1', '-i', 'pipe:0',
            '-filter_complex', '[0:a:0]' + duck + '[fx];[1:a]pan=stereo|c0=c0|c1=c0[voice];' +
                '[fx][voice]amix=inputs=2:duration=first:normalize=0[out]',
            '-map', '0:v:0', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
            '-movflags', '+faststart', mixed], Buffer.concat(chunks))

        const actual = decode(mixed)
        const clips = words.map(({word, start, reference}) => {
            const {correlation, gain} = score(reference, actual.subarray(start, start + reference.length))
            assert(correlation > .8 && gain > .65, 'Spoken audio check failed for ' + word)
            return {word, start: start / rate, seconds: reference.length / rate, correlation, gain}
        })
        await link(mixed, target)
        return {voice: 'Piper Joe', names, clips, seconds}
    } finally {
        await rm(dir, {recursive: true, force: true})
    }
}
