// Run from the publisher checkout with the existing scheduler environment.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, writeFile, mkdir, mkdtemp, rename, readdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
const load = name => import(new URL('../'+name+'.mjs',import.meta.url));
const {arenaMetadata} = await load('youtube-arena');
const {createYouTubeApiClient} = await load('youtube-publish');
const {loadYouTubePublishingConfig,localDateKey,scheduledPublishAt,youtubeRunTag} = await load('youtube-publishing');
const {requireArsenal} = await load('arena-planner');
const hash = async file => createHash('sha256').update(await readFile(file)).digest('hex');
const config=await loadYouTubePublishingConfig();
assert.equal(config.timeZone,'America/Los_Angeles');
const schedule=[
    {id:'noon-short',localTime:'12:00',game:'race'},
    {id:'afternoon-short',localTime:'15:00',game:'battle'},
    {id:'evening-short',localTime:'17:00',game:'race'}
];
const version='orb-shorts-v3';
const tagFor=plan=>'orb-auto-'+plan.id.slice(0,20);
function caption(plan){
    const [a,b]=plan.display||plan.names, m=plan.metrics;
    if(plan.game==='race'){
        const hook=m.gap===0?'Both final walls break on the same frame. Who crosses first?':
            'The final walls break '+(m.gap/120).toFixed(2)+' seconds apart. Who gets to the line first, '+a+' or '+b+'?';
        return [hook,'OrbRace','OddlySatisfying','Simulation'];
    }
    return ['The lead changes '+m.leadChanges+' time'+(m.leadChanges===1?'':'s')+'. Would you pick '+a+' or '+b+'?','WeaponBalls','OrbBattle','Simulation'];
}
export function shortMetadata(plan,runTag){
    const meta=arenaMetadata({...plan,names:plan.display||plan.names},runTag);
    const [hook,...topics]=caption(plan);
    let rule=meta.description.split('\n')[1];
    if(plan.concept)rule+='\nCommunity skin: '+plan.concept.name+' ('+plan.names[plan.args.indexOf(plan.concept.racer)]+')';
    const hashtags=[...topics,'Shorts'].map(t=>'#'+t).join(' ');
    meta.description=[hook,rule,'','Try your own matchup via the link on our channel profile.','',hashtags].join('\n');
    meta.tags=[...new Set([...meta.tags,...(plan.display||plan.names),...topics,version,tagFor(plan)])];
    return meta;
}
const read = async path => {
    try {return JSON.parse(await readFile(path,'utf8'));}
    catch(e) {if (e.code !== 'ENOENT') throw e; return null;}
};

// Inspect the owner's uploads, including private scheduled videos without a run tag.
async function inventory(client) {
    const get = (resource,args) => client.getJson('https://www.googleapis.com/youtube/v3/'+resource+'?'+new URLSearchParams(args));
    const {items} = await get('channels',{mine:true,part:'snippet,contentDetails'});
    assert.equal(items.length,1);
    assert.equal(items[0].id,'UCDsejGbcHSKkMRwjrAQG2YQ','Wrong YouTube channel');
    const playlistId = items[0].contentDetails.relatedPlaylists.uploads;
    const videos = [];
    let pageToken;
    do {
        const page = await get('playlistItems',{playlistId,part:'contentDetails',maxResults:50,...(pageToken?{pageToken}:{})});
        const ids = page.items.map(i=>i.contentDetails.videoId);
        if (ids.length) {
            const batch = await get('videos',{part:'snippet,status,contentDetails',id:ids.join(','),maxResults:50});
            assert.equal(batch.items.length,ids.length,'Incomplete owner inventory');
            videos.push(...batch.items);
        }
        pageToken = page.nextPageToken;
    } while (pageToken);
    return videos;
}
async function protectedDay(root,videos,date){
    const owned=new Set();
    for(const id of new Set([...config.schedule,...schedule].map(x=>x.id))){
        const tag=youtubeRunTag(date,id);
        const record=await read(join(root,tag+'.receipt.json'));
        if(!record)continue;
        assert(record.status==='uploaded'&&record.videoId,'Reconcile receipt '+tag);
        if(record.version!==version)return true;
        owned.add(record.videoId);
    }
    for(const v of videos){
        const time=v.status.publishAt||(v.status.privacyStatus==='public'&&v.snippet.publishedAt);
        if(!time||localDateKey(new Date(time),config.timeZone)!==date)continue;
        if(!owned.has(v.id))return true;
    }
    return false;
}
function occupied(videos,item){
    return videos.find(v=>v.snippet.tags?.includes(item.runTag)||Date.parse(v.status.publishAt)===Date.parse(item.publishAt));
}
async function next(root,game,videos,dateKey,slot,insights,reserved){
    const excluded=new Set(reserved.filter(p=>p.game===game).flatMap(p=>p.names));
    for(let i=0;i<=2;i++){
        const key = new Date(Date.parse(dateKey)-i*86400000).toISOString().slice(0,10);
        for(const slot of [...config.schedule,schedule[2]]){
            const receipt = await read(join(root,youtubeRunTag(key,slot.id)+'.receipt.json'));
            if(receipt?.game===game) receipt.names.forEach(n=>excluded.add(n));
        }
    }
    const {select,pair}=await import('./plan.mjs');
    const recent=new Set(), used=new Set();
    const files=await readdir(root).catch(e=>{if(e.code==='ENOENT')return [];throw e});
    const cutoff=youtubeRunTag(new Date(Date.parse(dateKey)-14*86400000).toISOString().slice(0,10),'noon-short').slice(0,11);
    for(const file of files.filter(f=>/^of-[0-9]{8}-.+receipt\.json$/.test(f))){
        const r=await read(join(root,file));
        if(r.game!==game)continue;
        if(r.autoId){
            assert(r.status==='uploaded'&&r.videoId,'Reconcile previous automatic upload '+file);
            used.add(r.autoId);
        }
        if(file.slice(0,11)>=cutoff && r.names)recent.add(pair(r.names));
    }
    for(const v of videos){
        if(v.snippet.title && Date.parse(v.status.publishAt||v.snippet.publishedAt)>=Date.parse(dateKey)-14*86400000)
            recent.add(pair(v.snippet.title.split(' vs ')));
    }

    const policy={boost:insights.weights[slot]||{},concept:null};
    const plan=select(game,dateKey+'-'+slot,excluded,recent,used,policy);
    plan.file=plan.file.replace('-'+slot+'-','-');
    plan.policy={samples:insights.samples,boost:policy.boost};
    if(game==='battle')requireArsenal(plan.names);
    else assert.equal(plan.config.music,false);
    return plan;
}
export async function run({date=localDateKey(new Date()),root=resolve(process.env.YOUTUBE_OUTPUT_DIR || 'artifacts/youtube','arena'),
    mode='dry',getClient=createYouTubeApiClient,clock=Date.now,slotId}={}){
    assert(['dry','check','publish'].includes(mode));
    assert(/^\d{4}-\d\d-\d\d$/.test(date) && new Date(date).toISOString().startsWith(date));
    const reserved=[];
    const slots = schedule.filter(s=>!slotId||s.id===slotId);
    assert(slots.length);
    const results=[];
    let client;
    for(const {id,localTime,game} of slots){
        const runTag=youtubeRunTag(date,id);
        const publishAt=scheduledPublishAt(date,localTime,config.timeZone);
        const item={id,runTag,publishAt};
        results.push(item);
        try {

            const receipt=join(root,runTag+'.receipt.json');
            const existing=await read(receipt);
            if(existing){
                assert(existing.status==='uploaded' && existing.videoId,'Pending receipt, check Studio');
                Object.assign(item,{status:'existing',videoId:existing.videoId});
                continue;
            }
            if(mode!=='dry') client ??= await getClient();
            const videos=client?await inventory(client):[];
            if(await protectedDay(root,videos,date)){item.status='protected-day';continue;}
            const match=occupied(videos,item);
            if(match){
                Object.assign(item,{status:'existing',videoId:match.id});
                continue;
            }
            if(mode!=='dry' && Date.parse(publishAt)<=clock()){item.status='past';continue;}
            let insight={weights:{},approved:[],samples:0};
            try{
                const {learn}=await import('./feedback.mjs');
                insight=await learn(root,client,clock(),mode==='publish');
            }catch{item.warning='Feedback unavailable. Using neutral selection.'}
            const plan=await next(root,game,videos,date,id,insight,reserved);
            assert(plan.auto&&plan.config.wide===false&&plan.tick<=45*120);
            reserved.push(plan);
            const metadata=shortMetadata(plan,runTag);
            Object.assign(item,{status:'planned',file:plan.file,metadata});
            item.format=game==='race'?'R1':'B1';
            if(game==='battle')item.revision=plan.config.ruleset;
            item.metrics=plan.metrics;item.internal=plan.names;item.autoId=plan.id;item.policy=plan.policy;
            const prior=await read(join(root,tagFor(plan)+'.json'));
            assert(!prior,'Reconcile prior generated clip claim');
            if(videos.some(v=>v.snippet.tags?.includes(tagFor(plan)))){item.status='existing';continue;}

            if(mode!=='publish') continue;
            await mkdir(root,{recursive:true});
            const dir=await mkdtemp(join(root,runTag+'-'));
            const filePath=join(dir,plan.file);
            const {render}=await import('./render.mjs');
            render(plan,dir);
            plan.sha256=await hash(filePath);

            assert.equal(await hash(filePath),plan.sha256);
            await writeFile(join(dir,'metadata.json'),JSON.stringify({...item,dateKey:date,plan,movie:{filePath}},null,2));
            const fresh=await inventory(client);
            if(await protectedDay(root,fresh,date)){item.status='protected-day';continue;}
            if(occupied(fresh,item)||fresh.some(v=>v.snippet.tags?.includes(tagFor(plan)))||await client.findVideoByRunTag(runTag)){
                item.status='existing';continue;
            }
            assert(Date.parse(publishAt)>clock(),'Slot passed');
            assert.equal(await hash(filePath),plan.sha256);
            const claim=join(root,tagFor(plan)+'.json');
            const pending={version,dir,runTag,game,autoId:plan.id,theme:plan.theme,slot:id,publishAt,names:plan.names,sha256:plan.sha256,status:'pending'};
            for(const path of [receipt,claim]) await writeFile(path,JSON.stringify(pending),{flag:'wx'});
            const uploaded=await client.uploadVideo({...metadata,filePath,privacyStatus:'private',publishAt});
            assert(uploaded.id,'Missing ID, reconcile in Studio');
            const done={...pending,status:'uploaded',videoId:uploaded.id};
            for(const path of [claim,receipt]){
                await writeFile(path+'.tmp',JSON.stringify(done),{flag:'wx'});
                await rename(path+'.tmp',path);
            }
            Object.assign(item,{status:'uploaded',videoId:uploaded.id});
            await writeFile(join(dir,'metadata.json'),JSON.stringify({...item,dateKey:date,plan,movie:{filePath}},null,2));
        } catch(error){Object.assign(item,{status:'failed',error:error.message});break;}
    }
    return results;
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
    const {values:v}=parseArgs({options:{date:{type:'string'},slot:{type:'string'},batch:{type:'boolean'},publish:{type:'boolean'},check:{type:'boolean'},'dry-run':{type:'boolean'}}});
    assert(Boolean(v.slot)!==Boolean(v.batch));
    assert([v.publish,v.check,v['dry-run']].filter(Boolean).length<=1);
    if(v.publish || v.check) assert(process.env.YOUTUBE_OUTPUT_DIR,'Set the existing persistent YOUTUBE_OUTPUT_DIR');
    if(v.publish) await readdir(join(process.env.YOUTUBE_OUTPUT_DIR,'arena'));
    if(v.publish) assert.equal(resolve(process.env.YOUTUBE_OUTPUT_DIR),process.env.ORB_SHORTS_RECEIPT_ROOT,'Wrong production receipt root');
    if(v.publish)assert.equal(v.date||localDateKey(new Date()),localDateKey(new Date()),'Only publish today in Pacific time');
    const items=await run({date:v.date,slotId:v.slot,mode:v.publish?'publish':v.check?'check':'dry'});
    console.log(JSON.stringify(items,null,2));
    if(items.some(i=>i.status==='failed')) process.exitCode=1;
}
