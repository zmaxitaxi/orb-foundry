import {muxLibrary} from './mux.mjs'
import {series,tick,drawSeries} from './series.mjs'
import {sound,compress} from './audio.mjs'

// Re-simulate at exact 60 Hz timestamps, independent of preview speed and dropped frames.
export async function movie(match,view,progress,signal,playback={series,tick,drawSeries,sound}){
 if(!match.over)throw Error('Finish a battle first.')
 if(!window.VideoEncoder||!window.AudioEncoder)throw Error('Use Chrome on localhost or HTTPS for MP4 downloads.')
 const config=match.config,width=config.wide?1920:1080,height=config.wide?1080:1920
 const video={codec:'avc1.42002a',framerate:60,width,height,bitrate:11000000,latencyMode:'realtime'}
 const audio={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:192000}
 if(!(await VideoEncoder.isConfigSupported(video)).supported||!(await AudioEncoder.isConfigSupported(audio)).supported)throw Error('H.264 and AAC encoders required. Try Chrome on macOS.')
 const target=new muxLibrary.ArrayBufferTarget()
 const mux=new muxLibrary.Muxer({target,video:{codec:'avc',width,height,frameRate:60},audio:{codec:'aac',numberOfChannels:2,sampleRate:48000},fastStart:'in-memory',firstTimestampBehavior:'offset'})
 let failure
 const error=e=>failure=e
 const ve=new VideoEncoder({error,output:(chunk,meta)=>mux.addVideoChunk(chunk,meta)})
 const ae=new AudioEncoder({error,output:(chunk,meta)=>mux.addAudioChunk(chunk,meta)})
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d'),m=playback.series(config),frames=Math.ceil(match.tick/2)+95
 let cursor=0,voices=[]
 const ts=i=>Math.round(i*1e6/60)
 try{
  ve.configure(video);ae.configure(audio)
  for(let i=0;i<frames;i++){
   if(signal.aborted)throw Error('Export cancelled')
   if(failure)throw failure
   while(m.tick<2*i&&!m.over)playback.tick(m)
   playback.drawSeries(ctx,m,2*i-m.tick,view)
   const vf=new VideoFrame(canvas,{timestamp:ts(i),duration:ts(i+1)-ts(i)})
   ve.encode(vf,{keyFrame:i%120===0});vf.close()
   // Keep only currently ringing sounds in memory, even for long team battles.
   const buf=new Float32Array(1600),start=i*800
   while(cursor<match.events.length&&match.events[cursor].n*400<start+800){
    const e=match.events[cursor++]
    voices.push({at:e.n*400,samples:playback.sound({...e,hybrid:view.hybrid})})
   }
   voices=voices.filter(({at,samples:[l,r]})=>{
    for(let j=Math.max(0,at-start);j<800&&start+j-at<l.length;j++){
     buf[j*2]+=l[start+j-at];buf[j*2+1]+=r[start+j-at]
    }
    return at+l.length>start+800
   })
   const af=new AudioData({format:'f32',data:buf.map(compress),numberOfFrames:800,sampleRate:48000,numberOfChannels:2,timestamp:ts(i)})
   ae.encode(af);af.close()
   if(i%12===0){progress(Math.floor(i*100/frames));await new Promise(r=>setTimeout(r,0))}
   while(ve.encodeQueueSize>8||ae.encodeQueueSize>32)await new Promise(r=>setTimeout(r,4))
  }
  await Promise.all([ve.flush(),ae.flush()])
  if(failure)throw failure
  if(JSON.stringify(m.history)!==JSON.stringify(match.history))throw Error('Replay diverged. Please rerun this seed.')
  mux.finalize()
  return new Blob([target.buffer],{type:'video/mp4'})
 }finally{
  for(const enc of [ve,ae])if(enc.state!=='closed')enc.close()
 }
}
