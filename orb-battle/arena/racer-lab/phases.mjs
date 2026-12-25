// Cumulative counters drive both the simulation and the HUD. Phase indices are zero-based.
export const stages={
 speed:{stat:'raceSpeed',levels:[50,140],colors:['#60c6ff','#39e0ec','#ffae24']},
 breaker:{stat:'raceBreakerCritChance',levels:[12,28],colors:['#ff8790','#ff983b','#ffe652']},
 orbital:{stat:'raceOrbiters',levels:[15,30],colors:['#54dfff','#39e9bf','#ffbf48']},
 vampire:{stat:'raceVampireStealPercent',levels:[.15,.35],colors:['#f17c9c','#f24a76','#ffc534']},
 commander:{stat:'raceCommanderBombs',levels:[12,23],colors:['#7797ed','#66e3ff','#ffd644']},
 bouncer:{stat:'raceBouncerSequence',levels:[6,16],colors:['#fa95bf','#ff5986','#ffcc44']},
 grower:{stat:'raceOrbScale',levels:[2,3.6],colors:['#b2ef58','#70df76','#ffd13a']},
 sawblade:{stat:'raceSawbladeShots',levels:[4,10],colors:['#c9d7e6','#ff9826','#ff663f']},
 duplicator:{stat:'raceDuplicates',levels:[1,3],colors:['#ff95ea','#eb61fa','#ffc32e']}
}
export function phase(p){
 const rule=stages[p.raceOrbId]
 if(!rule)return 0
 const value=p[rule.stat]
 return Number(value>=rule.levels[0])+Number(value>=rule.levels[1])
}
export const growthImpact=p=>[1,1.25,1.6][phase(p)]
export const baseCriticalShare=.5
export const criticalShare=p=>[baseCriticalShare,.60,.75][phase(p)]
export const drainStep=p=>[.01,.015,.02][phase(p)]
export const inheritShare=p=>[0,.15,.30][phase(p)]
export const jetGain=p=>[1,1.2,1.5][phase(p)]
export const ringSpeed=p=>[3,4.5,6][phase(p)]
