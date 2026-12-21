import sys,json,re
from pathlib import Path
sys.path.insert(0,'../cast/source')
import draw as d
actions={i:(n,t,s) for i,n,t,s in (x.split('|') for x in Path('../cast/configs/actions.txt').read_text().splitlines())}
rows={}
def svg(x):
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="-110 -110 220 220"><g stroke="{d.K}" stroke-linejoin="round" stroke-linecap="round">{x}</g></svg>'
rules={}
for l in Path('configs/rules.txt').read_text().splitlines():
 if not l:continue
 name,cd,timbre,notes,rule=l.split(' ',4)
 rules[name]=dict(cd=float(cd),tone=timbre,notes=notes,rule=rule)
for line in Path('configs/signatures.txt').read_text().splitlines():
 name,motion,score,detail=line.split('|')
 shape,count=motion.split()
 cues=[]
 for note in score.split():
  pitch,_,ms=note.partition(':')
  cues.append([pitch[0],int(pitch[1:]),int(ms or 0)])
 assert 'score' not in rules[name]
 rules[name].update(shape=shape,count=int(count),score=cues,detail=detail)
for line in (Path('configs/rebuilds.txt').read_text()+Path('configs/second.txt').read_text()).splitlines():
 name,title,detail=line.split('|')
 rules[name].update(rule=title,detail=detail)
elite=Path('configs/arsenal.txt').read_text().splitlines()
assert len(elite)==54
for line in elite:
 name,weapon,ultimate,style=line.split('|')
 assert 'weapon' not in rules[name]
 rules[name].update(style=style,weapon=weapon,ultimate=ultimate)
creatures=Path('configs/creatures.txt').read_text().splitlines()
assert {line.split('|')[0] for line in creatures}=={n for n,v in rules.items() if v.get('style')=='form'}
for line in creatures:
 name,title,detail=line.split('|')
 rules[name].update(rule=title,detail=detail)
marks=set()
for line in Path('configs/pixels.txt').read_text().splitlines():
 name,mask,motion,note=line.split(' ',3)
 assert len(mask)==16 and mask not in marks and 'mask' not in rules[name]
 marks.add(mask)
 rules[name].update(mask=list(bytes.fromhex(mask)),motion=motion)
assert len(marks)==len(rules)
assert all('detail' in rule for rule in rules.values())
palettes={n:('#'+a,'#'+b) for n,a,b in (line.split() for line in Path('configs/palettes.txt').read_text().splitlines())}
assert palettes.keys()==rules.keys() and len(set(palettes.values()))==143
for j,row in enumerate(d.designs):
 i,name,pal,an,m,k,action=row
 c,dark=palettes[name]
 art=d.draw(row)
 charm=art.split('</g></g><g transform="')[-1].split('"><g class="prop">')
 pos=art.split('"><g class="prop">')[0].split('<g transform="')[-1]
 prop=art.split('"><g class="prop">')[1].removesuffix('</g></g></g></svg>')
 prop=prop.replace('#'+d.colors[pal].split('-')[0],c).replace('#'+d.colors[pal].split('-')[1],dark)
 body=d.body(an,c,dark)
 # Tailor repeated body families before the moving face is composited.
 if name=='Fold':
  body=d.p('-41 -17L-96 -52L-72 8L-89 38L-37 23Z',dark)+d.p('-57 -4L-18 -56L31 -44L58 1L17 57L-36 37Z',c,5)+d.p('-57 -4L17 57L-36 37Z',dark,0)+d.p('-49 -15L-52 -72L-8 -35Z',d.W,3)
 if name=='Lance':body+=d.p('-46 -28Q-27 -76 21 -62L49 -30L7 -35L-33 -23Z',dark)+d.p('-26 -56Q-66 -49 -80 -79Q-57 -67 -24 -79L-8 -59Z',d.R)+d.p('-36 -32L23 -43L45 -33L-33 -23Z',d.G)
 if name=='Dart':body+=d.p('-40 -37L-78 -65L-27 -55L-60 -88L6 -51Z',d.W)
 if name=='Bang':body+=d.p('-38 -40L-42 -69H29V-40Z',d.K)+d.p('-50 -39H45',d.N,10)+d.p('-40 -54H30V-46H-40Z',d.R,0)
 if name=='Flush':body+=d.p('-41 -35L-58 -70L-24 -55L-11 -85L5 -55L31 -67L24 -39Z',d.G)
 if name=='Pogo':body+=d.p('-46 -30L37 -40L40 -29L-37 -20Z',d.B)
 if name=='Pip':body+=d.p('0 -43Q-46 -46 -45 -77Q-6 -81 0 -43Z','#86cf4b')
 if name=='Radish':body=d.p('-34 23L19 39L2 78Z',d.W)+body+d.p('-9 -37L-37 -66L-19 -67L-10 -55L2 -89L16 -74L9 -58L38 -69L24 -39Z','#92d955')
 if name=='Doze':body+=d.p('-42 -37Q-38 -93 12 -67L68 -28Q3 -53 -42 -29Z','#7350cd')+d.e(66,-28,12,d.W)
 if name=='Taffy':body=d.mirror(d.p('34 0L68 -33L83 -8L68 28Z',dark)+d.p('48 0L78 -8',d.N,4))+body
 if name=='Skip':body+=d.p('-53 -30L-33 -47L6 -47L53 -33L27 -22L-22 -30Z',dark)
 if name=='Vault':body+=d.p('-41 -33H37L64 -25L32 -21H-43Z',d.R)
 if name=='Trio':body+=d.e(0,-45,18,c)+d.e(0,-47,12,d.W,w=0)+d.e(3,-47,6,d.K,w=0)
 if name=='Arc':
  for j,col in enumerate(['#ff5576','#ffca42','#87efcf']):body+=d.p(f'-47 {-28+j*5}Q-3 {-75+j*6} 47 {-28+j*5}',d.N,6).replace('<path',f'<path stroke="{col}"')
 if name=='Stack':body+=d.p('-44 -35L-33 -60L47 -42L39 -18Z',d.W)+''.join(d.e(i,-43+i*.22,5,d.K,w=0) for i in [-24,0,24])
 if name=='Tile':body+=d.p('-41 -29V-61H-9V-29Z M-9 -29V-61H23V-29Z',dark)+d.p('-37 -33V-57H-13V-33Z',d.W,0)
 if name=='Pixel':body=d.p('-62 -24H-44V-47H-21V-60H22V-47H45V-24H61V32H44V48H18V57H-20V48H-44V32H-62Z',dark)+d.p('-56 -20H-40V-41H-16V-53H17V-41H41V-20H55V24H39V36H-40V24H-56Z',c,0)
 if name=='Cubit':body+=d.p('-54 -31L-4 -65L52 -33L4 -21Z',d.W)+d.p('-4 -65L52 -33L4 -21Z',dark,0)
 if name=='Plummet':body+=d.e(0,-62,23,dark)+d.e(0,-62,11,d.K)+d.p('-44 -36L-35 -54H36L45 -36Z',dark)
 if name=='Poles':body+=d.p('-36 -31V-74H-17V-48H18V-74H37V-31Z','#567cff')+d.p('-36 -31V-74H-17V-31Z',d.R,0)
 if name=='Jitter':body+=d.p('-62 -40H-14V-54H41V-44H16V-33H-62Z',d.B)
 if name=='Patch':body+=d.mirror(''.join(d.p(f'42 {y}H72V{y+8}H42Z',d.G,3) for y in [-27,-6,15]))
 if name=='Tick':body+=d.mirror(d.e(18,-64,15,d.G)+d.e(18,-64,5,d.K))
 if name=='Lux':body+=d.p('-48 -34L-25 -59H27L43 -34Z',dark)+d.p('-31 -40L-17 -53H23L31 -40Z',d.W,0)

 if name=='Dusk':
  body=d.p('-39 -33L-93 -29L-73 -1L-97 36L-33 42Z','#503da1')+d.e(0,0,55,'#322e65')+d.p('-54 -9L-38 -52L0 -75L35 -52L54 -9L1 -24Z',dark)+d.p('-51 -7L-8 8L34 -9L20 32L-6 44L-43 28Z','#191739')+d.p('-27 -53L-9 -31L-2 -47L8 -30L26 -50L0 -19Z',c)
 if name=='Zenith':
  body=d.p('-33 9L-94 -56L-87 -7L-54 25L-87 34L-22 35Z',d.G)+d.e(0,0,55,dark)+d.e(0,-7,49,c,w=0)+d.p('-48 -22L-63 -57L-23 -39L0 -86L17 -43L63 -57L45 -24L0 -34Z',d.G)+d.star(0,-47,d.W,.65)
 if name=='Pack':body+=d.p('-26 -46L-31 -72L-10 -61L0 -82L12 -61L31 -72L26 -46Z',d.G,4)
 if name=='Maw':body+=d.e(0,0,49,'#8856f0')
 if name=='Nimbus':
  body=d.e(0,5,54,'#e39128')+''.join(d.e(x,y,r,c) for x,y,r in [(-36,-1,28),(30,-4,32),(-6,-27,36),(0,20,33)])+d.e(0,0,49,c,w=0)
 if name=='Ember':
  body=d.p('-43 -7Q-55 -43 -24 -59L-20 -38Q0 -45 5 -84Q42 -55 35 -40L49 -53Q62 -26 48 2Z','#ff4d23',4)+d.e(0,3,54,dark)+d.e(0,-1,50,c,w=0)+d.p('-31 -19Q-26 -45 -9 -54L-7 -36L13 -57L26 -24Z',d.G,0)
 if name=='Vortex':body+=d.mirror(d.p('25 -16Q72 -92 87 -44Q81 -4 45 4Q80 34 53 51L25 23Z','#a263ff',4)+d.e(60,-26,9,d.B,w=0))
 if name=='Knuckle':body+=d.p('-45 -32Q-5 -44 46 -32L43 -46Q-2 -59 -45 -45Z',d.R)
 if name=='Nectar':body+=d.p('-12 -39Q-27 -61 -10 -60L0 -54Q15 -73 18 -53L0 -32Z',d.R,3)
 if name=='Thorn':body+=d.p('-46 -31Q0 -43 47 -31L44 -45Q0 -55 -42 -44Z',d.G)
 if name=='Foil':body+=d.p('-42 -38L-25 -57L15 -62L39 -46L29 -39L17 -45Z',d.W,3)
 if name=='Scope':body+=d.p('-53 -25Q-7 -9 51 -34L43 -45L-42 -44Z',d.K)
 if name=='Halo':body+=d.p('-39 -26Q-29 -50 -7 -45',d.N,6).replace('<path','<path stroke="white"')
 face=d.p('-29 -10L-6 -2L-16 7L-32 1Z M31 -10L8 -2L18 7L33 1Z','#93e6ff',2) if name=='Dusk' else d.face(m)
 art=[body,face,d.g(prop,pos),d.prop(k,c,dark)]
 title,_,sound=actions[i]
 rows[name]=dict(j=j,key=i,name=name,c=c,dark=dark,action=action,title=title if name!='Undertow' else 'Riptide',art=[svg(v) for v in art],**rules[name])
assert len(rows)==len(rules)==143
Path('source/roster.mjs').write_text('export const roster='+json.dumps(rows,separators=(',',':'))+'\n')
