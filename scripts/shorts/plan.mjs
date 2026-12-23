import {series,tick} from '../../orb-battle/arena/source/series.mjs'
import {roster} from '../../orb-battle/arena/source/roster.mjs'
import {HZ} from '../../orb-battle/arena/source/fight.mjs'
import fs from 'node:fs'
function battleCandidate(names, seed, wide, hp, copies) {
    const config = {
        wide, seed, relay: wide, together: false, inset: 0,
        teams: names.map(name => Array.from({length: copies}, () => ({
            name, hp, radius: roster[name].radius || 54,
        }))),
    };
    const match = series(config);
    let leader = 0, leadChanges = 0, lastChange = 0;
    while (!match.over && match.tick < (wide ? 240 : 45) * HZ) {
        tick(match);
        if (match.tick === 3 * HZ && !match.events.some(e => e.kind === 'hit')) return;
        const [a, b] = match.s.balls;
        const next = Math.sign(a.hp - b.hp + hp * (match.at[1] - match.at[0]));
        if (leader && next && leader !== next) {
            leadChanges++;
            lastChange = match.tick;
        }
        if (next) leader = next;
    }
    const winner = match.s.winner;
    if (!match.over || winner < 0 || match.tick < (wide ? 120 : 25) * HZ) return;
    if (match.at.some(index => index !== copies - 1)) return;
    const winnerHealthFraction = match.s.balls[winner].hp / hp;
    const signatureMoments = match.events.filter(e => e.kind === 'ultimate').length;
    if (winnerHealthFraction > .2 || signatureMoments < 4) return;
    const firstHitSeconds = match.events.find(e => e.kind === 'hit').n / HZ;
    const metrics = {
        seconds: match.tick / HZ, firstHitSeconds, signatureMoments, winnerHealthFraction,
        leadChanges, lateReversal: lastChange > match.tick * .75, copies,
    };
    return {game: 'battle', names, config, tick: match.tick, winner, metrics};
}
import {sim,stepSimulation} from './common.mjs'
import {createHash} from 'node:crypto'
const fighters=fs.readFileSync(new URL('../../orb-battle/arena/configs/arsenal.txt',import.meta.url),'utf8').trim().split(/\r?\n/).map(l=>l.split('|')[0])
import {displayName} from '../../orb-battle/arena/source/display-names.mjs'
const readJSON=file=>JSON.parse(fs.readFileSync(new URL(file,import.meta.url)))
const courses=[...readJSON('bank.json'),...readJSON('extra.json'),...readJSON('courses.json'),...readJSON('new.json')].filter(row=>!row.slice(0,2).some(id=>['batman','godzilla','flash'].includes(id)))
import {label,theme} from '../../orb-battle/arena/racer-lab/ids.mjs'
export const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
export const pair=names=>[...names].sort().join('|').toLowerCase()
export function raceCandidate([a,b,ls],seed){
    const names=[label(a),label(b)]
    const m=sim(a,b,ls,seed), breaks=[[],[]]
    if(m.fighters.some((p,i)=>p.raceOrbId!==[a,b][i]))return
    let n=0
    while(!m.finished&&n<39*120){
        stepSimulation(m,1/120); n++
        for(const e of m.events.splice(0))if(e.type==='race-layer-break')breaks[+e.fighterId.at(-1)].push(n)
    }
    if(!m.finished||n<18.8*120||breaks.some(t=>t.length!==4))return
    const gap=Math.abs(breaks[0][3]-breaks[1][3])
    if(gap>120)return
    return {game:'race',names,tick:n,winner:+m.winner.id.at(-1),args:[a,b,ls,seed,...names],
        config:{wide:false,music:false,course:ls.map(x=>x.toLocaleString('en-US')).join(' → ')},
        metrics:{layers:4,seconds:n/120,breaks,gap}}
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
            const p=racing?raceCandidate(row,seed):battleCandidate(names,seed,false,[180,200,220][seed%3],1)
            if(++tried>400)break
            if(!p)continue
            const id=digest([game,p.args||p.config])
            if(used.has(id))continue
            const m=p.metrics
            if(!racing&&(!m.lateReversal||m.winnerHealthFraction<=0))continue
            const score=racing?-m.gap:m.leadChanges*.28-m.winnerHealthFraction*21-m.firstHitSeconds*.6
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
    return winner
}
