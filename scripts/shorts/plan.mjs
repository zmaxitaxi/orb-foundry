import {voiced} from '../../orb-battle/arena/racer-lab/pit-lane.mjs'
import {stages} from '../../orb-battle/arena/racer-lab/phases.mjs'
import {series,tick} from '../../orb-battle/arena/source/series.mjs'
import {requireArsenal} from '../arena-planner.mjs'
import assert from 'node:assert/strict'
import {HZ} from '../../orb-battle/arena/source/fight.mjs'
import fs from 'node:fs'
// The receipt family stays B1. The ruleset is part of the simulation digest,
// independent of the publisher version and the existing retry / ownership tags.
export const battleRevision = 'V19'
export function assertBattle(plan) {
    const {config, names} = plan
    requireArsenal(names)
    assert.equal(plan.game, 'battle')
    assert.equal(plan.presentation, 'simple')
    assert.equal(config.ruleset, battleRevision)
    assert(config.impact && config.signature && config.specialists)
    assert(!config.wide && !config.relay && !config.together && !config.inset)
    assert.equal(new Set(names).size, 2)
    assert.equal(names.length, 2)
    const hp = config.teams[0][0].hp
    assert([155,175,195,215].includes(hp))
    assert.deepEqual(config.teams, names.map(name => [{name,hp,radius:54}]))
    assert.deepEqual(plan.display, names.map(displayName))
    assert(Number.isInteger(plan.tick) && plan.tick >= 1950 && plan.tick <= 4260)
    assert([0,1].includes(plan.winner))
}

export function battleCandidate(names, seed) {
    const hp = [155,175,195,215][seed % 4]
    const config = {
        ruleset:battleRevision, impact:true, signature:true, specialists:true,
        wide:false, seed, relay:false, together:false, inset:0,
        teams:names.map(name => [{name,hp,radius:54}]),
    }
    const match = series(config)
    let leader = 0, leadChanges = 0, lastChange = 0
    while (!match.over && match.tick < 4260) {
        tick(match)
        if (match.tick === 230 && !match.events.some(e => e.kind === 'hit')) return
        const [a,b] = match.s.balls
        const next = Math.sign(a.hp - b.hp)
        if (leader && next && leader !== next) {
            leadChanges++
            lastChange = match.tick
        }
        if (next) leader = next
    }
    const {winner,balls} = match.s
    if (!match.over || winner < 0 || match.tick < 1950) return
    // Passive fighters have no ultimate. Require a showcase from every caster.
    if (balls.some(p => !p.specialist && !p.ultimates)) return
    const winnerHealthFraction = balls[winner].hp / hp
    if (winnerHealthFraction > .2 || leadChanges < 4) return
    const hits = match.events.filter(e => e.kind === 'hit')
    if (!hits.length) return
    let last = 0, gap = 0
    for (const e of hits) {
        gap = Math.max(gap, e.n - last)
        last = e.n
    }
    if (gap > 3 * HZ) return
    const metrics = {
        seconds:match.tick / HZ, firstHitSeconds:hits[0].n / HZ,
        signatureMoments:match.events.filter(e => e.kind === 'ultimate').length,
        passiveFighters:balls.filter(p => p.specialist).length,
        longestGapSeconds:gap / HZ, winnerHealthFraction, leadChanges,
        lateReversal:lastChange > match.tick * .75, copies:1,
    }
    return {game:'battle',presentation:'simple',names,config,tick:match.tick,winner,metrics}
}
import {sim,stepSimulation} from './common.mjs'
import {createHash} from 'node:crypto'
const fighters=fs.readFileSync(new URL('../../orb-battle/arena/configs/arsenal.txt',import.meta.url),'utf8').trim().split(/\r?\n/).map(l=>l.split('|')[0])
import {displayName} from '../../orb-battle/arena/source/display-names.mjs'
const readJSON=file=>JSON.parse(fs.readFileSync(new URL(file,import.meta.url)))
const courses=[...readJSON('phase-courses.json'),...readJSON('bank.json'),...readJSON('extra.json'),...readJSON('courses.json'),...readJSON('new.json')].filter(row=>voiced(...row)&&!row.slice(0,2).some(id=>['batman','godzilla','flash'].includes(id)))
import {label,theme} from '../../orb-battle/arena/racer-lab/ids.mjs'
export const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
export const pair=names=>[...names].sort().join('|').toLowerCase()
export function raceCandidate([a,b,ls],seed){
    const names=[label(a),label(b)]
    const m=sim(a,b,ls,seed), breaks=[[],[]], upgrades=[]
    if(m.fighters.some((p,i)=>p.raceOrbId!==[a,b][i]))return
    let n=0
    while(!m.finished&&n<39*120){
        stepSimulation(m,1/120); n++
        for(const e of m.events.splice(0)){
            if(e.type==='race-layer-break')breaks[+e.fighterId.at(-1)].push(n)
            if(e.type==='race-phase')upgrades.push({tick:n,id:e.raceOrbId,level:e.level})
        }
    }
    if(!m.finished||n<18.8*120||breaks.some(t=>t.length!==4))return
    const gap=Math.abs(breaks[0][3]-breaks[1][3])
    if(gap>120)return
    // Show both upgrades in full and keep them clear of the call and finish.
    if(upgrades.length!==2*[a,b].filter(id=>stages[id]).length)return
    if(upgrades.some((u,i)=>u.tick<576||u.tick>n-174||(i&&u.tick-upgrades[i-1].tick<110)))return
    return {game:'race',names,tick:n,winner:+m.winner.id.at(-1),args:[a,b,ls,seed,...names],
        config:{ruleset:'R1-phases',wide:false,music:false,course:ls.map(x=>x.toLocaleString('en-US')).join(' → ')},
        metrics:{layers:4,seconds:n/120,breaks,gap,upgrades}}
}
export function select(game,date,excluded=new Set(),recent=new Set(),used=new Set(),policy={}){
    const racing=game==='race'
    const seedFor=x=>parseInt(digest([date,game,x]).slice(0,8),16)
    const choices=racing?courses:fighters.flatMap((a,i)=>fighters.slice(i+1).map(b=>[a,b]))
    const candidates=choices.map(row=>{
        const names=racing?row.slice(0,2).map(label):row
        let rank=seedFor(row)
        if(racing){
            const category=theme(row.slice(0,2))
            const bonus=(policy.boost?.[category]||0)+(policy.concept&&row.slice(0,2).includes(policy.concept.racer)?.70:0)
            rank*=1-bonus
        }
        return {row,names,rank,score:rank+(recent.has(pair(names))?2**35:0)+(racing&&!row[3]?2**33:0)}
    }).filter(o=>!o.names.some(x=>excluded.has(x))).sort((a,b)=>a.score-b.score)
    let winner,best=-Infinity,count=0,tried=0
    for(const {row,names,rank} of candidates){
        if(winner&&recent.has(pair(names)))break
        for(let j=0;j<(racing?5:3);j++){
            const seed=(racing&&row[3]&&j===2)?row[3]:(seedFor(row)+j)%999999+1
            const p=racing?raceCandidate(row,seed):battleCandidate(names,seed)
            if(++tried>400)break
            if(!p)continue
            const id=digest([game,p.args||p.config])
            if(used.has(id))continue
            const m=p.metrics
            if(!racing&&(!m.lateReversal||m.winnerHealthFraction<=0))continue
            const score=racing?-m.gap:m.leadChanges*.28-m.winnerHealthFraction*21-m.firstHitSeconds*.6-m.longestGapSeconds
            if(score+(racing?2*(1-rank/2**32)*60:0)>best){
                best=score+(racing?2*(1-rank/2**32)*60:0)
                winner={...p,auto:true,id,file:(racing?'R1':'B1')+'-'+date+'-'+names.join('-vs-').replaceAll(' ','-')+'.mp4'}
            }
            if(++count>=4)break
        }
        if(count>=4||tried>400)break
    }
    if(!winner)throw Error('No qualifying '+game+' candidate. Leave this slot open.')
    if(racing){
        winner.theme=theme(winner.args.slice(0,2))
        const concept=policy.concept
        if(concept&&winner.args.slice(0,2).includes(concept.racer)){
            winner.concept=concept
            winner.args[6]=concept
            winner.args[4+winner.args.slice(0,2).indexOf(concept.racer)]=concept.name
        }
    }
    winner.display=racing?winner.args.slice(4,6):winner.names.map(displayName)
    winner.file=(racing?'R1':'B1')+'-'+date+'-'+winner.display.join('-vs-').replaceAll(' ','-')+'.mp4'
    if(!racing)assertBattle(winner)
    return winner
}
