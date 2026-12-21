import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {roster} from '../orb-battle/arena/source/roster.mjs';
import {requireArsenal} from '../scripts/arena-planner.mjs';
import {runArena,verifyArenaPlan} from '../scripts/youtube-arena.mjs';
import {trackForDate,playlist} from '../scripts/arena-planner.mjs';
import {songIds} from '../orb-battle/arena/source/raceaudio.mjs';

const dateKey = '2026-12-21';
const emptyRoot=await mkdtemp(join(tmpdir(),'arena-dry-'));
after(()=>rm(emptyRoot,{recursive:true,force:true}));
const dry = await runArena({root:emptyRoot,batch:true,dateKey,getClient:()=>assert.fail('dry run contacted YouTube')});
const byId = ({slotId}) => dry.find(item=>item.id===slotId).plan;

test('Arena pilot renders the right games with strict titles, quality and daily music',()=>{
    assert.deepEqual(dry.map(i=>i.status),Array(4).fill('planned'));
    assert.deepEqual(dry.map(i=>i.plan.game),['battle','battle','race','battle']);
    assert.equal(dry[0].publishAt,'2026-12-21T20:00:00.000Z');
    assert.equal(dry[2].publishAt,'2026-12-21T23:00:00.000Z');
    for (const {metadata,plan,runTag,id} of dry) {
        assert.equal(metadata.title,plan.names.join(' vs '));
        assert(metadata.description.includes('#satisfying'));
        assert.equal(metadata.description.includes('#shorts'),!plan.config.wide);
        assert(metadata.tags.includes(runTag));
        const broken = structuredClone(plan);
        if (plan.game==='battle') broken.metrics.winnerHealthFraction=.21;
        else broken.config.song=null;
        assert.throws(()=>verifyArenaPlan(broken,id));
    }
    const songs=playlist.map((_,i)=>trackForDate(new Date(Date.UTC(2026,11,21+i)).toISOString().slice(0,10)));
    assert.deepEqual(new Set(songs),new Set(songIds));
    assert.equal(songs.length,songIds.length);
    assert.equal(dry[2].plan.config.song,songs[0]);
});

test('Arsenal 54 only, including reserves and the Friday long-form slot',async()=>{
    const approved = Object.keys(roster).filter(n=>roster[n].weapon);
    assert.equal(approved.length,54);
    requireArsenal(approved);
    for(const name of Object.keys(roster).filter(n=>!roster[n].weapon)){
        assert.throws(()=>requireArsenal([name]), /outside the approved Arsenal/);
    }
    const slotId='afternoon-longform';
    const [friday]=await runArena({root:emptyRoot,slotId,dateKey:'2026-12-25'});
    assert.equal(friday.status,'planned');
    const altered=structuredClone(friday.plan);
    altered.config.teams[0].at(-1).name='Auger';
    assert.throws(()=>verifyArenaPlan(altered,slotId), /outside the approved Arsenal/);
});

async function fixture(t) {
    const root=await mkdtemp(join(tmpdir(),'arena-test-'));
    t.after(()=>rm(root,{recursive:true,force:true}));
    const uploads=[];
    const client={
        findVideoByRunTag:async()=>null,
        uploadVideo:async request=>{uploads.push(request);return {id:'test-id'};},
    };
    return {client,uploads,opts:{mode:'publish',dateKey,root,clock:()=>0,getClient:async()=>client,
        planner:byId,makeMovie:async()=>({filePath:'stub.mp4'})}};
}

test('Skip existing runs, isolate failures, upload private and prevent blind repeats',async t=>{
    const {client,uploads,opts}=await fixture(t);
    client.findVideoByRunTag=async tag=>tag===dry[0].runTag?{id:'scheduled'}:null;
    const items=await runArena({...opts,batch:true,makeMovie:async plan=>{
        if(plan.game==='race')throw Error('missing audio');
        return {filePath:'stub.mp4'};
    }});
    assert.deepEqual(items.map(i=>i.status),['existing','uploaded','failed','uploaded']);
    assert.equal(uploads.length,2);
    assert.equal(uploads[0].privacyStatus,'private');
    assert.equal(uploads[0].publishAt,dry[1].publishAt);
    const [retry]=await runArena({...opts,slotId:'noon-longform'});
    assert.equal(retry.status,'failed');
    assert.match(retry.error,/EEXIST/);
    assert.equal(uploads.length,2);
});

test('Refuse a late publish and recheck for a competing upload after rendering',async t=>{
    const {client,uploads,opts}=await fixture(t);
    const slotId='afternoon-short';
    const [late]=await runArena({...opts,slotId,clock:()=>Date.UTC(2027,0,1)});
    assert.equal(late.status,'failed');
    let calls=0;
    client.findVideoByRunTag=async()=>++calls===2?{id:'other'}:null;
    const [dup]=await runArena({...opts,slotId});
    assert.equal(dup.status,'existing');
    assert.equal(uploads.length,0);
});

test('A broken last layer is valid while the runner-up is still airborne',async()=>{
    const [result]=await runArena({root:emptyRoot,dateKey:'2026-12-23',slotId:'afternoon-short'});
    assert.equal(result.status,'planned');
    assert.equal(result.plan.metrics.runnerUpHealthFraction,0);
});

test('Release history keeps the two preceding days clear in each studio',async t=>{
    const {opts}=await fixture(t);
    const slotId='afternoon-short';
    const [first]=await runArena({...opts,slotId});
    assert.equal(first.status,'uploaded');
    for (const day of [22,23,24]) {
        const planner=args=>{
            for (const name of first.plan.names) assert.equal(args.excluded.has(name),day<24);
            return first.plan;
        };
        const [next]=await runArena({root:opts.root,slotId,dateKey:'2026-12-'+day,planner:args=>{
            planner(args);
            return {...first.plan,config:{...first.plan.config,song:trackForDate(args.dateKey)}};
        }});
        assert.equal(next.status,'planned',next.error);
    }
});
