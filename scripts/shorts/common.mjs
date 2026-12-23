import {createRequire} from 'node:module'
export const {createCanvas,loadImage,GlobalFonts,Path2D,Image}=createRequire(process.cwd()+'/orb-battle/arena/package.json')('@napi-rs/canvas')
globalThis.Path2D=Path2D
globalThis.document={createElement(){return make()}}
export function make(){let c=createCanvas(1080,1920);c.style={};c.dataset={};return c}
export const {createSimulation,stepSimulation}=await import('../../orb-battle/arena/racer-lab/legacy/simulation.js')
export const {SocialBattleRenderer}=await import('../../orb-battle/arena/racer-lab/legacy/social-renderer.js')
export function sim(a,b,ls,seed=44){return createSimulation({gameplayMode:'orb-race',raceTeams:[[a],[b]],raceLayerCount:ls.length,raceLayerStrengths:ls,seed,spawnSeed:seed})}
if(!GlobalFonts.has('Impact')){
 const {readFileSync}=await import('node:fs')
 if(!GlobalFonts.register(readFileSync(new URL('../../orb-battle/arena/racer-lab/barlow-condensed-latin-900-normal.woff',import.meta.url)),'Impact'))throw Error('Condensed display face unavailable')
}
