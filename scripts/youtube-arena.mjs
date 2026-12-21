import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile, unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { planArena, trackForDate, playlist, requireArsenal } from './arena-planner.mjs';
import { createYouTubeApiClient } from './youtube-publish.mjs';
import { loadYouTubePublishingConfig, localDateKey, scheduledPublishAt, youtubeRunTag } from './youtube-publishing.mjs';

export function arenaMetadata(plan, runTag) {
    const [left, right] = plan.names;
    const racing = plan.game === 'race';
    const tags = racing ? ['satisfying', 'simulation', 'maths'] : ['satisfying', 'animation', 'physics', 'weaponballs'];
    if (!plan.config.wide) tags.push('shorts');
    const question = racing
        ? 'Who breaks the last of ' + plan.metrics.layers + ' layers first, ' + left + ' or ' + right + '?'
        : 'Who wins the ' + (plan.config.wide ? plan.metrics.copies + '-a-side relay' : 'duel') + ', ' + left + ' or ' + right + '?';
    const rules = racing ? 'Orb Racer · ' + plan.config.course :
        'Orb Battle Ground · ' + plan.config.teams[0][0].hp + ' HP per orb';
    return {
        title: left + ' vs ' + right,
        description: question + '\n' + rules + '\n\n' + tags.map(tag => '#' + tag).join(' '),
        tags: [...tags, 'orb', racing ? 'orb-racer' : 'orb-battle-ground', runTag],
    };
}

export function verifyArenaPlan(plan, slotId) {
    const {config, metrics, names, tick, winner} = plan;
    const wide = slotId.endsWith('longform');
    assert.equal(config.wide, wide);
    assert.equal(plan.game, slotId === 'afternoon-short' ? 'race' : 'battle');
    assert(names.length === 2 && names[0] !== names[1] && [0, 1].includes(winner));
    assert.equal(tick / 120, metrics.seconds);
    assert(metrics.seconds >= (wide ? 120 : 25) && metrics.seconds <= (wide ? 240 : 45));
    if (plan.game === 'race') {
        assert.deepEqual(config.names, names);
        assert(playlist.includes(config.song) && metrics.notes > 0);
        // Both final blocks can break before the first orb crosses the line.
        assert(metrics.layers > 1 && metrics.runnerUpHealthFraction >= 0 && metrics.runnerUpHealthFraction <= .15);
    } else {
        requireArsenal(names);
        requireArsenal(config.teams.flat().map(p => p.name));
        assert(metrics.firstHitSeconds <= 3 && metrics.signatureMoments >= 4);
        assert(metrics.winnerHealthFraction > 0 && metrics.winnerHealthFraction <= .2);
        assert.equal(config.teams.length, 2);
        assert(config.teams.every((team,i) => team.length === metrics.copies &&
            team.every(p => p.name === names[i] && p.hp === config.teams[0][0].hp)));
    }
}

export function verifyStreams(path, plan) {
    const {streams} = JSON.parse(execFileSync(process.env.FFPROBE_PATH || 'ffprobe',
        ['-v','error','-show_streams','-of','json',path], {encoding:'utf8'}));
    const video = streams.find(s => s.codec_type === 'video');
    const audio = streams.find(s => s.codec_type === 'audio');
    assert.equal(video.codec_name, 'h264');
    assert.equal(audio.codec_name, 'aac');
    assert.equal(audio.channels, 2);
    assert.deepEqual([video.width,video.height], plan.config.wide ? [1920,1080] : [1080,1920]);
    assert.equal(video.avg_frame_rate, '60/1');
    const expectedFrames = Math.ceil(plan.tick/2) + 95;
    assert.equal(Number(video.nb_frames), expectedFrames);
    assert(Math.abs(Number(audio.duration) - expectedFrames/60) < .1);
}

async function produce(plan, dir) {
    const { renderArena } = await import('./arena-render.mjs');

    const input = join(dir,'game.mp4');
    const output = join(dir,'final.mp4');
    if (plan.game === 'race') {
        const render = await renderArena(plan, output);
        assert.equal(render.view.night, false);
        verifyStreams(output, plan);
        const pcm = execFileSync(process.env.FFMPEG_PATH || 'ffmpeg',
            ['-v','error','-i',output,'-vn','-ar','8000','-ac','1','-f','s16le','-'],{maxBuffer:2000000});
        const samples = new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2);
        const rms = Math.sqrt(samples.reduce((sum,x) => sum + x*x,0) / samples.length);
        assert(rms > 32, 'Silent Racer score');
        return {filePath:output,render,music:{song:plan.config.song,notes:plan.metrics.notes,rms}};
    }
    const { announceArena } = await import('./arena-audio.mjs');
    const render = await renderArena(plan, input);
    assert(render.view.light && !render.view.plain);
    const announcer = await announceArena(plan, input, output);
    assert(announcer, 'Missing announcer evidence');
    verifyStreams(output, plan);
    await unlink(input);
    return {filePath:output, render, announcer};
}

async function recentRosters(root, dateKey, schedule) {
    const recent = {battle:new Set(),race:new Set()};
    for (let days = 0; days <= 2; days++) {
        const date = new Date(Date.parse(dateKey) - days * 86400000).toISOString().slice(0,10);
        for (const slot of schedule) {
            const file = join(root,youtubeRunTag(date,slot.id)+'.receipt.json');
            try {
                const record = JSON.parse(await readFile(file,'utf8'));
                for (const name of record.names || []) recent[record.game].add(name);
            } catch (error) {
                if (error.code !== 'ENOENT') throw error;
            }
        }
    }
    return recent;
}

// Separate entry point. A dry run never initializes an API client. Keep the Classic
// command intact for scheduler rollback. Every Battle slot uses Arsenal 54.
export async function runArena({
    mode = 'dry', dateKey = localDateKey(new Date()), slotId, batch = false,
    root = resolve(process.env.YOUTUBE_OUTPUT_DIR || 'artifacts/youtube','arena'),
    clock = Date.now, getClient = createYouTubeApiClient, makeMovie = produce,
    planner = planArena,
} = {}) {
    assert(['dry','render','publish'].includes(mode));
    assert(/^\d{4}-\d\d-\d\d$/.test(dateKey) && new Date(dateKey).toISOString().startsWith(dateKey));
    assert(batch !== Boolean(slotId), 'Choose either --batch or --slot=ID');
    const config = await loadYouTubePublishingConfig();
    const slots = config.schedule.filter(s => batch || s.id === slotId);
    assert(slots.length, 'Unknown slot');
    const recent = await recentRosters(root,dateKey,config.schedule);
    const items = [];
    let client;
    for (const slot of slots) {
        const id = slot.id;
        const runTag = youtubeRunTag(dateKey, id);
        const publishAt = scheduledPublishAt(dateKey, slot.localTime, config.timeZone);
        const item = {id, dateKey, runTag, publishAt};
        items.push(item);
        try {
            if (mode === 'publish') {
                client ??= await getClient();
                const existing = await client.findVideoByRunTag(runTag);
                if (existing) {
                    Object.assign(item,{status:'existing', videoId:existing.id});
                    continue;
                }
                assert(Date.parse(publishAt) > clock(), 'Slot has passed');
            }
            const excluded = id === 'afternoon-short' ? recent.race : recent.battle;
            const plan = planner({dateKey, slotId:id, excluded});
            verifyArenaPlan(plan, id);
            if (plan.game === 'race') assert.equal(plan.config.song, trackForDate(dateKey));
            plan.names.forEach(name=>excluded.add(name));
            const metadata = arenaMetadata(plan, runTag);
            Object.assign(item,{plan,metadata,status:'planned'});
            if (mode === 'dry') continue;
            await mkdir(root,{recursive:true});
            const dir = await mkdtemp(join(root,runTag+'-'));
            item.directory = dir;
            const movie = await makeMovie(plan,dir);
            Object.assign(item,{movie,status:'rendered'});
            const save = () => writeFile(join(dir,'metadata.json'),JSON.stringify(item,null,2));
            await save();
            if (mode !== 'publish') continue;
            verifyArenaPlan(plan, id);
            assert.deepEqual(metadata, arenaMetadata(plan, runTag));
            const existing = await client.findVideoByRunTag(runTag);
            if (existing) {
                Object.assign(item,{status:'existing',videoId:existing.id});
            } else {
                assert(Date.parse(publishAt) > clock(), 'Slot passed during rendering');
                // Atomic, persistent receipt. An ambiguous API error must never lead
                // to a blind second upload by another process or the morning retry.
                const receipt = join(root,runTag+'.receipt.json');
                await writeFile(receipt,JSON.stringify({dir,status:'pending',game:plan.game,names:plan.names}),{flag:'wx'});
                const uploaded = await client.uploadVideo({
                    ...metadata,filePath:movie.filePath,privacyStatus:'private',publishAt,
                });
                assert(uploaded.id,'Missing YouTube video ID. Check Studio before retrying.');
                Object.assign(item,{status:'uploaded',videoId:uploaded.id});
                await writeFile(receipt,JSON.stringify({dir,videoId:uploaded.id,status:'uploaded',game:plan.game,names:plan.names}));
            }
            await save();
        } catch (error) {
            Object.assign(item,{status:'failed',error:error.message});
        }
    }
    return items;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
    const {values} = parseArgs({options:{
        batch:{type:'boolean'},slot:{type:'string'},date:{type:'string'},
        'dry-run':{type:'boolean'},render:{type:'boolean'},publish:{type:'boolean'},
    }});
    assert([values['dry-run'],values.render,values.publish].filter(Boolean).length <= 1,'Conflicting actions');
    const items = await runArena({batch:values.batch,slotId:values.slot,dateKey:values.date,
        mode:values.publish ? 'publish' : values.render ? 'render' : 'dry'});
    console.log(JSON.stringify(items,null,2));
    if (items.some(item => item.status === 'failed')) process.exitCode = 1;
}
