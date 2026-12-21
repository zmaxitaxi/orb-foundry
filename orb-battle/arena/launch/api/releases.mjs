import {publicVideos} from '../lib/video-index.mjs'

// Fixed public channel. No OAuth, user input or access to scheduled releases.
const channelId='UCDsejGbcHSKkMRwjrAQG2YQ'
async function get(resource,params){
 const key=process.env.ORB_PUBLIC_VIDEO_KEY?.trim()
 if(!key)throw Error('Discovery unavailable')
 const response=await fetch('https://www.googleapis.com/youtube/v3/'+resource+'?'+new URLSearchParams(params),{
  headers:{'X-Goog-Api-Key':key},signal:AbortSignal.timeout(5000),redirect:'error'
 })
 if(!response.ok)throw Error('Public metadata unavailable')
 return response.json()
}
async function discover(){
 const {items}=await get('channels',{id:channelId,part:'contentDetails',fields:'items(id,contentDetails/relatedPlaylists/uploads)'})
 if(items[0]?.id!==channelId)throw Error('Unknown channel')
 return publicVideos(get,items[0])
}
let pending,expires=0
export default async function releases(req,res){
 if(req.method!=='GET'||req.url.includes('?'))return res.status(400).end()
 if(Date.now()>=expires){
  expires=Date.now()+600000
  pending=discover().catch(()=>{expires=Date.now()+60000;return null})
 }
 const data=await pending
 if(!data)return res.status(503).json({error:'Unavailable'})
 res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage='+Math.max(1,Math.floor((expires-Date.now())/1000)))
 res.setHeader('Cache-Control','public, max-age=30')
 res.status(200).json(data)
}
