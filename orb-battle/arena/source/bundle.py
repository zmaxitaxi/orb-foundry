from pathlib import Path
import re
def module(file,args,names):
 body=Path('source/'+file+'.mjs').read_text()
 body=re.sub(r'^import .*$', '',body,flags=re.M).replace('export const ','const ').replace('export function ','function ').replace('export async function ','async function ')
 if file=='watch':return body
 return 'const {'+names+'}=(()=>{'+body+'\nreturn {'+names+'}})()\n'
page=Path('index.html').read_text()
import base64
theme=Path('themes.css').read_text()
for font in Path('fonts').glob('*.woff2'):
 theme=theme.replace(str(font),'data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode())
page=page.replace('<link rel="stylesheet" href="themes.css?v=144">','<style>'+theme+'</style>')
code=''.join(module(k,None,v) for k,v in [
 ('creators','creators'),('discovery','discovery'),('community','community'),('saved','savedRuns'),('crossover','crossover'),('picker','createPicker'),('scenery','backdrop,colosseum'),('order','sortable'),('lore','lore,idleAnimation'),('home','titleScene'),('roster','roster'),('tuning','tuning'),('bosses','bosses,bossStep,bossArt'),('setpieces','construct,pose,growthUnit'),('finale','finaleParts'),('action','ordnance,stance,sight'),('fight','HZ,CAPTURE,enemy,setup,step,rng,dist,weapons,extension'),('armory','equipment'),('regalia','relic'),('creatures','creature'),('hud','pixels,meter,edgeText,smoothLabel'),('effects','effects'),('art','paint,loadArt'),('voices','signature,warmVoice'),('takes','takes'),('hybrid','mixTake,haveTakes'),('audio','sound,compress'),('series','series,tick,drawSeries'),('mux','muxLibrary'),('movie','movie'),('race','racers,goals,race,raceTick,validLayers,impactPower'),('raceart','raceOrb,raceDraw'),('raceaudio','raceSound,scoreLength'),('speedway','speedway'),('analysis','scalingChart'),('racestudio','installRace'),('watch','')])
page=page.replace('<script type="module" src="source/watch.mjs?v=144"></script>','<script type="module">'+code+'</script>')
page=page.replace('/cast/renders/','../cast/renders/').replace('href="/','href="../')
Path('watch.html').write_text(page)
