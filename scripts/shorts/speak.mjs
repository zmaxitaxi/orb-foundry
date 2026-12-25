import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {link, mkdtemp, rm} from 'node:fs/promises'
import {dirname, join, resolve} from 'node:path'
import {cues, sampleRate, wave} from './colosseum/announcer.mjs'

// Match the approved Colosseum mix. Check every voice segment against the
// decoded final AAC so a missing name or closing prompt fails before upload.
const processing = 'highpass=f=65,acompressor=threshold=0.115:ratio=3:attack=4:release=80:makeup=1.75'
export function verifyCall(plan, reference, actual) {
    const words = [plan.display[0], 'versus', plan.display[1], 'Pick your winner']
    return cues(...plan.names).map(({pcm,start},i) => {
        let dot = 0, a = 0, b = 0
        for (let j=0; j<pcm.length; j++) {
            const ref = reference[start+j], out = actual[start+j]
            dot += ref*out
            a += ref*ref
            b += out*out
        }
        const correlation = dot/Math.sqrt(a*b), gain = dot/a
        assert(correlation > .8 && gain > .65, 'Spoken audio check failed for '+words[i])
        return {word:words[i], start:start/sampleRate, seconds:pcm.length/sampleRate, correlation, gain}
    })
}

export async function announceArena(plan, inputPath, outputPath) {
    const voice = wave(...plan.names)
    const seconds = (voice.byteLength-44)/(2*sampleRate)
    assert(seconds>0 && seconds<6, 'Invalid Colosseum call')
    const target = resolve(outputPath)
    const dir = await mkdtemp(join(dirname(target), '.announcement-'))
    const mixed = join(dir,'mix.mp4')
    const ffmpeg = (args,input) => execFileSync(process.env.FFMPEG_PATH || 'ffmpeg',
        ['-v','error','-nostdin',...args], {input,maxBuffer:2*1024*1024})
    try {
        const duck = "volume='0.24+0.76*clip((t-"+seconds+")/0.35,0,1)':eval=frame"
        ffmpeg(['-i',resolve(inputPath),'-f','wav','-i','pipe:0','-filter_complex',
            '[0:a]'+duck+'[s];[1:a]'+processing+',pan=stereo|c0=c0|c1=c0[v];'+
            '[s][v]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.88:level=0:latency=1[a]',
            '-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','224k','-ar','48000','-movflags','+faststart',mixed],voice)
        const bytes=ffmpeg(['-i',mixed,'-map','0:a:0','-t','6','-ar',String(sampleRate),'-ac','1','-f','f32le','-'])
        // Compare like for like. The high-pass filter shifts the phase of low voices.
        const ref=ffmpeg(['-f','wav','-i','pipe:0','-af',processing,'-ar',String(sampleRate),'-f','f32le','-'],voice)
        const samples=b=>new Float32Array(b.buffer,b.byteOffset,b.byteLength/4)
        const clips=verifyCall(plan,samples(ref),samples(bytes))
        await link(mixed,target)
        return {voice:'Colosseum',names:plan.display,clips,seconds}
    } finally {
        await rm(dir,{recursive:true,force:true})
    }
}
