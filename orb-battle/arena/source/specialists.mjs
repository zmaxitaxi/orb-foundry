// Experimental rules. These fighters trade their cinematic for a stronger
// ordinary contact under a condition that follows from their own mechanics.
// Label, trigger, multiplier while active. No time-based charge or rank cap.
const rules={
 Foil:['Long edge',p=>p.reach>=370,1.15],
 Knuckle:['Combo',p=>p.chain>=2,1.22],
 Thud:['Loaded',p=>p.weight>=2,1.18],
 Slice:['Snap',p=>p.arm?.kick>.76,1.28],
 Mason:['Brick wall',(p,s)=>s.zones.some(z=>z.p===p&&z.type==='brick'&&s.n>=z.start),1.24],
 Butter:['Air juggle',(p,s,t)=>t.vy<0,1.18],
 Tether:['Full swing',p=>p.arm?.active,1.27],
 Pack:['Hunting pack',(p,s)=>s.shots.filter(m=>m.p===p&&m.type==='mini'&&!m.dead).length>=3,1.14],
 Halo:['Alignment',p=>p.orbit.length>=3,1.15],
 Thorn:['Wall charge',(p,s)=>s.n-p.bank<72&&p.bank>0,1.18],
 Grove:['Volley',p=>p.cleanHits>=4,1.15],
 Scope:['Long shot',(p,s,t)=>Math.hypot(p.x-t.x,p.y-t.y)>420,1.22],
 Doodle:['Ink trap',(p,s)=>s.zones.some(z=>z.p===p&&z.style==='thread'),1.26],
 Pip:['Harvest',p=>p.hp>=p.maxHp*.5,1.12],
 Stack:['Chain fall',(p,s)=>s.zones.some(z=>z.p===p&&z.design==='Stack'&&s.n-z.start>38),1.2],
 Drift:['Ice break',(p,s)=>s.zones.some(z=>z.p===p&&z.design==='Drift'&&s.n-z.start>44),1.17]
}
export const specialistNames=Object.keys(rules)
export const traitName=p=>rules[p.name]?.[0]
export const boosted=(p,s,t)=>!!(p.specialist&&rules[p.name][1](p,s,t))
export const traitFactor=p=>rules[p.name]?.[2]??1
export const adjustment={Slice:1.115,Stack:1.055,Thud:1.025,Mason:.96}
