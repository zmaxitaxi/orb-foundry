// Production contract for the Shorts planner and the offline Colosseum bank.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {assertBattle,battleCandidate} from './plan.mjs'
import {announce,cues,fighters,sampleRate} from './colosseum/announcer.mjs'
import {displayName} from '../../orb-battle/arena/source/display-names.mjs'
import {verifyCall} from './speak.mjs'

const roster=readFileSync(new URL('../../orb-battle/arena/configs/arsenal.txt',import.meta.url),'utf8')
    .trim().split(/\r?\n/).map(line=>line.split('|')[0])
assert.equal(roster.length,54)
assert.deepEqual(new Set(fighters),new Set(roster))
for (const left of roster) for (const right of roster) {
    const segments=cues(displayName(left),displayName(right))
    assert.deepEqual(segments.map(q=>q.id),[left,'vs',right,'pick'])
    for (const {pcm,start} of segments) {
        assert(pcm.length>9000 && pcm.some(sample=>Math.abs(sample)>4000))
        assert(start+pcm.length < sampleRate*6)
    }
}
for (const [names,seed] of [
    [['Thud','Butter'],406], [['Fold','Dune'],83],
    [['Arc','Prism'],32], [['Zip','Skitter'],47],
]) {
    const plan=battleCandidate(names,seed)
    assert(plan,'No qualifying battle for '+names)
    assert.deepEqual(battleCandidate(names,seed),plan)
    plan.display=names.map(displayName)
    assertBattle(plan)
    if(names[0]==='Thud') {
        assert.equal(plan.metrics.passiveFighters,2)
        assert.equal(plan.metrics.signatureMoments,0)
    }
    for(const key of ['impact','signature','specialists']){
        assert.throws(()=>assertBattle({...plan,config:{...plan.config,[key]:false}}))
    }
    assert.throws(()=>assertBattle({...plan,presentation:'detailed'}))
    const ref=Float32Array.from(announce(...names),v=>v/32768)
    assert.equal(verifyCall(plan,ref,ref).length,4)
    for(const {start,pcm} of cues(...names)){
        assert.throws(()=>verifyCall(plan,ref,ref.slice().fill(0,start,start+pcm.length)),/Spoken audio/)
    }
}
console.log('V19 replay, passive eligibility and 2,916 ordered Colosseum calls passed')
