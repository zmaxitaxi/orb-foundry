// Local review selection only. The engine keeps its full ID registry.
export const groups={
 'Motion':'speed grower gravity sticky slammy piercer whirlwind orbital',
 'Numbers':'double x-squared fibonacci prime pi factorial x-power square-root',
 'Teams & copies':'duplicator twins snake bouncer commander scissor parasite vampire',
 'Weapons':'drill boomerang sawblade grappler sniper draftmaster mines shrapnel',
 'Arena':'poison tree rain architect artists trifecta black-hole meteor',
 'Power':'berserker jackpot reactor time-bomb antimatter-bomb phase-two-sun blue-sun purple-sun'
}
export const core=Object.values(groups).flatMap(s=>s.split(' '))
export const quiet=new Set('speed grower gravity double x-squared fibonacci prime pi factorial x-power square-root lucas sylvester tetration integral quadratic cubed tripler phi super-x-power multiplier 100x infinity centy'.split(' '))
export const bursts=new Set('trifecta black-hole meteor berserker jackpot reactor time-bomb antimatter-bomb phase-two-sun blue-sun purple-sun reality-bomb phase-three-sun hydrogen-bomb tsar-bomb'.split(' '))
