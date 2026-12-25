// Direct weapons have collision edges. Launchers show a firing direction.
// Spellwork is already visible in the arena and needs no second prop on the body.
export const loadouts=Object.freeze({
 contact:'Foil Knuckle Thud Dusk Lance Rift Slice Zenith Mason Doodle Butter Tether'.split(' '),
 launcher:'Rivet Scope Brine Anchor Pixel Inky Grove'.split(' '),
 casting:'Dealer Bobber'.split(' '),
 bare:'Pack Halo Zip Flare Hiss Crypt Toad Thorn Pip Buzz Nimbus Chime Toot Lucky Wisp Bloom Stack Doze Prism Bang Arc Poles Crash Cinder Nova Drift Mist Skitter Vortex Tilt Fold Dune Ember'.split(' ')
})
export function drawGrip(p,n){
 return loadouts.contact.includes(p.name)||loadouts.launcher.includes(p.name)||
  loadouts.casting.includes(p.name)&&(p.next-n<26||n-p.cast<48)
}
