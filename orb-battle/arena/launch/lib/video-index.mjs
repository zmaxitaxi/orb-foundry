// The publisher is deliberately not a dependency. Resolve public Arena releases
// from the versioned slot format, then check the native duration before listing.
import {createHash} from 'node:crypto'
import {series,tick} from '../../source/series.mjs'
import {race,raceTick,racers} from '../../source/race.mjs'
import {roster} from '../../source/roster.mjs'
const battle='Foil,Pack,Halo,Rivet,Crypt,Thorn,Bobber,Nimbus,Mist,Ember,Knuckle,Thud,Zip,Scope,Dealer,Flare,Hiss,Pip,Buzz,Chime,Brine,Anchor,Toot,Wisp,Bloom,Stack,Lance,Doze,Rift,Pixel,Arc,Crash,Mason,Nova,Butter,Grove,Fold,Dune,Doodle,Skitter,Poles,Vortex,Drift,Slice,Lucky,Tether,Tilt,Inky,Prism,Bang,Cinder,Toad,Dusk,Zenith'.split(',')
const songs='metamorphosis countdown blinding dreams army clocks dust runaway elise smoke king fifth joy arcade canon cancan star stomp'.split(' ')
const first=Date.UTC(2026,11,21)
const known=new Map()
export function resolveVideo(video){
 const {snippet:s,status,id,contentDetails}=video
 if(status?.privacyStatus!=='public'||!s||!/^[-\w]{11}$/.test(id)||!s.publishedAt||Date.parse(s.publishedAt)>Date.now())return
 const tags=s.tags?.filter(t=>/^of-\d{8}-(noon|afternoon)-(short|longform)$/.test(t))||[]
 if(tags.length!==1)return
 const [,year,month,day,slot]=tags[0].match(/^of-(\d{4})(\d\d)(\d\d)-(.+)$/)
 const date=[year,month,day].join('-'),index=(Date.parse(date)-first)/86400000
 if(!Number.isInteger(index)||index<0)return
 const racing=slot==='afternoon-short',wide=slot.endsWith('longform')
 const duration=contentDetails?.duration?.match(/^PT(?:(\d+)M)?(?:(\d+)S)?$/)
 if(!duration)return
 const seconds=60*Number(duration[1]||0)+Number(duration[2]||0)
 const pool=racing?Object.keys(racers):battle
 const names=s.title.split(' vs ')
 if(names.length!==2||!names.every(n=>pool.includes(n)))return
 const fingerprint=JSON.stringify([id,tags[0],s.title,s.description,seconds,s.publishedAt])
 if(known.has(fingerprint))return known.get(fingerprint)
 const found=[]
 for(let i=0;i<(racing?400:160);i++){
  const h=createHash('sha256').update([date,slot,i].join('/')).digest()
  const a=h.readUInt32BE(4)%pool.length,b=(a+1+h.readUInt32BE(8)%(pool.length-1))%pool.length
  if(pool[a]!==names[0]||pool[b]!==names[1])continue
  const seed=h.readUInt32BE(0),hp=i<4?100:200,copies=wide?(i<4?9:5):1
  const format=racing?'Classic':wide?copies+'-a-side relay':'duel'
  if(racing?!s.description.includes('Orb Racer · Classic'):
    !s.description.includes('Orb Battle Ground · '+hp+' HP per orb')||!s.description.includes('Who wins the '+format+','))continue
  const song=songs[index%songs.length]
  const teams=names.map(name=>Array.from({length:copies},()=>({name,hp,radius:roster[name]?.radius||54})))
  const model=racing?race({names,seed,course:'Classic',wide:false,song,startNote:0}):
   series({teams,wide,seed,relay:wide,together:false,inset:0})
  while(!model.over&&model.tick<(wide?240:45)*120)(racing?raceTick:tick)(model)
  if(!model.over||Math.abs((Math.ceil(model.tick/2)+95)/60-seconds)>1)continue
  const config=racing?{mode:'race',racer0:names[0],racer1:names[1],raceSeed:seed,course:'Classic',song,night:0,shape:'short'}:
   {a:names[0],b:names[1],hp0:hp,hp1:hp,r0:teams[0][0].radius,r1:teams[1][0].radius,light:1,pool:'arsenal',seed}
  if(wide){
   Object.assign(config,{mode:'long',format:'relay',size:0})
   teams.forEach((team,j)=>config['q'+j]=team.slice(1).map(x=>[x.name,x.hp,x.radius].join('.')).join(','))
  }
  found.push({id,title:s.title,game:racing?'race':'battle',format,date,config})
 }
 // Ambiguous candidates, old engines and unpublished slots stay out.
 if(known.size>400)known.clear()
 const match=found.length===1?found[0]:null
 known.set(fingerprint,match)
 return match
}
export async function publicVideos(get,channel){
 const playlistId=channel.contentDetails.relatedPlaylists.uploads
 const list=await get('playlistItems',{part:'contentDetails',playlistId,maxResults:50,fields:'items(contentDetails/videoId)'})
 const ids=list.items.map(x=>x.contentDetails.videoId)
 if(!ids.length)return []
 const {items}=await get('videos',{id:ids.join(','),part:'snippet,status,contentDetails',
  fields:'items(id,status/privacyStatus,contentDetails/duration,snippet(channelId,title,publishedAt,tags,description))'})
 return items.filter(v=>v.snippet.channelId===channel.id).map(resolveVideo).filter(Boolean)
}
