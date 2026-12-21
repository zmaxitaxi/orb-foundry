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
 const advance=playback.alignAudio?await primingSamples(audio):0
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
   const buf=new Float32Array(1600),start=i*800+advance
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

// AAC encoders prepend different amounts of priming audio. Measure a local
// encode/decode round trip with an isolated impulse. Nothing is played.
async function primingSamples(config){
 if(!window.AudioDecoder)return 0
 const chunks=[]
 let encoder,decoder,description,error,frames=0,peak=0,position=0
 const fail=e=>{error=e}
 try{
  encoder=new AudioEncoder({error:fail,output:(chunk,meta)=>{
   description??=meta?.decoderConfig
   chunks.push(chunk)
  }})
  encoder.configure(config)
  const data=new Float32Array(16000)
  data[6400]=data[6401]=.95
  const pulse=new AudioData({data,format:'f32',numberOfFrames:8000,numberOfChannels:2,sampleRate:48000,timestamp:0})
  try{encoder.encode(pulse)}finally{pulse.close()}
  await encoder.flush()
  if(error||!description)return 0
  decoder=new AudioDecoder({error:fail,output:frame=>{
   try{
    const samples=new Float32Array(frame.numberOfFrames)
    frame.copyTo(samples,{planeIndex:0,format:'f32-planar'})
    for(const [i,x] of samples.entries())if(Math.abs(x)>peak){peak=Math.abs(x);position=frames+i}
    frames+=samples.length
   }finally{frame.close()}
  }})
  decoder.configure(description)
  for(const chunk of chunks)decoder.decode(chunk)
  await decoder.flush()
  const delay=position-3200
  return !error&&peak>.05&&delay>0&&delay<=4096?delay:0
 }catch{
  // Preview and video export still work in encode-only browsers.
  return 0
 }finally{
  for(const codec of [encoder,decoder])if(codec&&codec.state!=='closed')codec.close()
 }
}
