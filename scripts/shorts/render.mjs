import {verifyRaceCall} from './race-call.mjs'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync,renameSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
export function render(plan,dir){
    const tmp=mkdtempSync(join(dir,'encode-'))
    const out=join(dir,plan.file)
    try{
        execFileSync(process.execPath,[fileURLToPath(import.meta.url),resolve(tmp)],{input:JSON.stringify(plan),timeout:1200000})
        const file=join(dir,'video.mp4')
        const [v,a]=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file])).streams
        assert(v.width===1080&&v.height===1920&&v.codec_name==='h264'&&v.r_frame_rate==='60/1')
        assert(a.channels===2&&a.codec_name==='aac'&&+a.sample_rate===48000)
        assert.equal(+v.nb_frames,Math.ceil(plan.tick/2)+(plan.game==='race'?90:95))
        assert(Math.abs(v.duration-a.duration)<.025)
        const audio=execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',file,'-map','0:v','-f','null','-','-map','0:a','-f','s16le','-'],{maxBuffer:Math.ceil((plan.tick/120+3)*192000)})
        assert(audio.some(b=>b!==0),'Silent audio')
        if(plan.game==='race')verifyRaceCall(plan.args,new Int16Array(audio.buffer,audio.byteOffset,audio.byteLength/2))
        renameSync(file,out)
    }finally{rmSync(tmp,{recursive:true,force:true})}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
    const plan=JSON.parse(readFileSync(0,'utf8'))
    const racing=plan.game==='race'
    if(racing)assert.equal(plan.config.music,false)
    const encode=racing?(await import('./race.mjs')).race:(await import('./battle.mjs')).battle
    process.chdir(process.argv[2])
    await encode(plan,'preview')
}
