import {readFile,writeFile,rename,readdir} from 'node:fs/promises'
import {join} from 'node:path'
const categories=['Momentum','Solar','Fuse','Numbers']
const median=a=>{const b=a.slice().sort((x,y)=>x-y);return (b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2}
export function rank(rows){
    const boost={}
    // Compare like-for-like release slots. A single breakout cannot dominate.
    for(const slot of ['noon-short','evening-short']){
        const sample=rows.filter(x=>x.slot===slot&&categories.includes(x.theme)&&Number.isSafeInteger(x.views)&&x.views>=0)
        if(sample.length<8)continue
        const base=Math.max(1,median(sample.map(r=>r.views)))
        for(const category of categories){
            const sub=sample.filter(r=>r.theme===category)
            if(sub.length<3)continue
            const lift=median(sub.map(r=>r.views))/base-1
            boost[slot]??={}
            boost[slot][category]=Math.max(-.18,Math.min(.18,lift*sub.length/(sub.length+5)))
        }
    }
    return boost
}
const read=async file=>JSON.parse(await readFile(file,'utf8'))
export async function learn(root,client,now,save=false){
    const file=join(root,'r1-observations.json')
    let rows=await read(file).catch(e=>{if(e.code==='ENOENT')return [];throw e})
    const pending=[]
    for(const f of await readdir(root).catch(e=>{if(e.code==='ENOENT')return [];throw e})){
        if(!/^of-\d{8}-(noon|evening)-short\.receipt\.json$/.test(f))continue
        const r=await read(join(root,f))
        const age=(now-Date.parse(r.publishAt))/3600000
        if(r.game==='race'&&r.videoId&&r.status==='uploaded'&&r.theme&&age>=36&&age<48&&!rows.some(x=>x.videoId===r.videoId))pending.push(r)
    }
    if(client&&pending.length){
        const data=await client.getJson('https://www.googleapis.com/youtube/v3/videos?'+new URLSearchParams({part:'statistics,status,snippet',id:pending.map(p=>p.videoId).join(',')}))
        for(const item of data.items){
            const p=pending.find(x=>x.videoId===item.id)
            if(!p||item.status.privacyStatus!=='public'||!item.snippet.tags?.includes(p.runTag)||Math.abs(Date.parse(item.snippet.publishedAt)-Date.parse(p.publishAt))>900000||!Number.isSafeInteger(+item.statistics.viewCount))continue
            rows.push({videoId:item.id,slot:p.slot,theme:p.theme,views:+item.statistics.viewCount,at:now})
        }
        if(save){
            await writeFile(file+'.tmp',JSON.stringify(rows,null,2))
            await rename(file+'.tmp',file)
        }
    }
    return {weights:rank(rows.filter(r=>r.at>now-60*86400000)),samples:rows.length}
}
