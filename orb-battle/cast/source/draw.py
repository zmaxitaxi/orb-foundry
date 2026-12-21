from pathlib import Path
import math,json,html,sys
base=Path(__file__).resolve().parents[1]
index=json.loads((base/'configs/index.json').read_text())
designs=[l.split() for l in (base/'configs/designs.txt').read_text().splitlines()]
assert len({d[1] for d in designs})==len(designs)==len(index) and set(index)=={d[0] for d in designs}
K='#1b1528';W='#fffefa';G='#ffdc39';R='#ff5060';B='#3be4ff';M='#fff1ca';N='none'
colors=dict(zip('lemon violet rose red berry sky moss lime orange sea pink plum ice mint'.split(),('ffdc33-f99223 ad84ff-6741da ff6288-c62a69 ff5541-d11a38 e153a2-842f91 53bdff-3877ed a1da57-389653 c6f539-6dbc21 ff9b27-ef5025 1cd5ff-116adf ff9ed5-ee579f 8765cb-49398c b9f5ff-61b1ff 52efbc-13b29e').split()))
def e(x,y,r,c=K,b=None,w=4):return f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{b or r}" fill="{c}" stroke-width="{w}"/>'
def p(s,c=N,w=4):return f'<path d="M{s}" fill="{c}" stroke-width="{w}"/>'
def g(s,t):return f'<g transform="{t}">{s}</g>'
def mirror(s):return s+g(s,'scale(-1 1)')
def radial(s,n):return ''.join(g(s,f'rotate({360*i/n})') for i in range(n))
def star(x,y,c=G,r=1):return g(p('0 -21 Q3 -3 18 0 Q3 3 0 21 Q-3 3 -18 0 Q-3 -3 0 -21Z',c,3),f'translate({x} {y}) scale({r})')
def face(m):
 if m=='focus':return e(6,1,31,W,25,5)+e(11,1,15)+e(5,-6,5,W,w=0)+p('-18 -26 L31 -20',K,6)
 eye=e(21,0,9,K,14,0)+e(18,-5,3.6,W,w=0)
 closed=p('11 2 Q21 -11 31 2',N,5)
 if m in ['fierce','grit','grin','fang']:eye=e(21,0,14,W,14)+e(18,2,6,K,9,0)+p('5 -4 L36 -19',K,6)
 if m=='scared':eye=e(21,0,14,W,17)+e(20,1,5)
 if m=='sleep':eye=p('11 0 Q22 11 32 0',N,5)
 if m=='smug':eye=p('10 -5 H33 Q26 18 10 -5Z',W)+e(21,-1,3)
 eyes=mirror(eye) if m!='wink' else eye+g(closed,'scale(-1 1)')
 mouth={'grit':p('-16 29 Q-15 15 1 19 Q16 17 16 29Z',W,3)+p('0 21v7',N,2),'grin':p('-19 19 Q0 23 20 14 Q14 47 -19 19Z',W),'fang':p('-19 16 Q0 21 19 16 L12 33 L5 20 H-6 L-12 33Z',W,3),'scared':e(0,25,7,R,9),'open':e(0,22,15,K,13)+e(0,28,8,R,4,0),'fierce':p('-10 23 L8 19'),'smug':p('-7 20Q4 27 13 16'),'sleep':e(1,22,4,R)}.get(m,p('-10 18 Q0 33 10 18'))
 return eyes+mouth+mirror(e(32,17,7,'#ff8877',4,0))
def body(an,c,d):
 back='';front='';shell=e(0,0,56,d,w=5)+e(0,-6,52,c,48,0)
 if an in ['tank','box','robot']:
  shell=p('-55 27V-25Q-55 -51 -30 -51H30Q55 -51 55 -24V27Q55 51 30 51H-30Q-55 51 -55 27Z',d,5)+p('-52 18V-25Q-52 -48 -29 -48H30Q52 -48 52 -26V18Q52 37 28 37H-30Q-52 37 -52 18Z',c,0)
  if an=='tank':back=p('-65 26H65V57H-65Z',K)+''.join(e(x,46,10,M) for x in [-49,-23,3,29,52])
  if an=='robot':back=p('0 -45V-71',N,6)+e(0,-72,9,R)+mirror(e(53,1,11,G,21))
 if an in ['bird','duck','fish','shark','puffer','whale']:
  back=p('-43 0L-79 -30Q-90 0 -76 30Z',d)
  if an in ['shark','fish']:back+=p('-35 -34L-53 -76Q-14 -74 5 -40Z',d)
  if an=='bird':back+=p('-28 -39L-51 -72L-20 -62L-23 -79L11 -46Z',R)
  front=p('-32 10Q-60 -7 -75 30Q-48 35 -32 10Z',d)
  if an=='duck':front+=e(4,22,21,'#ff9821',10)
 if an in ['fox','cat','bat','owl','lizard']:
  back=mirror(p('7 -38 L51 -68 L51 -8Z',d,5)+p('23 -37L44 -55L42 -22Z',M,0))
  if an=='bat':back+=mirror(p('36 -10L88 -35Q70 -11 84 2Q58 1 55 32Z',d))
  if an=='owl':front=mirror(e(21,0,22,M,24,0))+p('-6 14H6L0 21Z',G,2)
  if an=='fox':front=p('-50 0L-20 7L0 33L20 7L50 0Q28 45 0 44Q-30 44 -50 0',M,0)
  if an=='cat':front=mirror(p('41 10L62 5M40 18L61 23',N,3))
  if an=='lizard':back+=p('-44 -16 L-72 -34L-61 -4L-81 5L-55 22L-68 39L-28 36Z',G)
 if an in ['bear','mole','hare','frog','ogre']:
  back=mirror(e(37,-41,22,d)+e(37,-41,12,M,w=0));front=e(0,22,22,M,15,0)
  if an=='hare':back=mirror(g(e(28,-58,15,c,36)+e(28,-64,7,M,23,0),'rotate(12)'))
  if an=='frog':front=mirror(e(26,-36,22,c)+e(26,-32,21,c,26,0)+e(25,-32,8,d,w=0))
  if an=='mole':front=mirror(p('35 25L54 22L63 44L42 36L37 46Z',M))
  if an=='ogre':front+=mirror(p('18 35L28 16L31 36Z',W,3))
 if an in ['ram','bull']:
  back=mirror(p('30 -16Q83 -13 72 -70Q58 -40 22 -49Z',M,5))
  if an=='ram':front=mirror(e(48,-31,20,G)+p('45 -12Q73 -26 51 -40Q34 -42 45 -28'))
  else:front=e(0,24,22,M,14,2)
 if an in ['moon','sun','flower','germ','hedgehog','puffer','void']:
  if an=='moon':front=e(-29,-30,8,d,w=0)+e(-40,-14,4,d,w=0)+e(17,36,6,d,w=0)
  if an in ['sun','hedgehog','puffer']:back=radial(p('-16 -49L0 -75L14 -49Z',G if an!='hedgehog' else d),12 if an=='sun' else 9)
  if an in ['flower','germ']:back=radial(e(0,-53,20 if an=='flower' else 10,d),10)
  if an=='void':shell=e(0,0,56,K)+e(0,0,47,d)+e(0,0,40,c)
 if an in ['crab','spider','tick','mantis']:
  back=mirror(''.join(p(f'44 {y}l19 -10l13 19',N,7) for y in [-9,12,33]))
  if an=='crab':back+=mirror(p('34 -27Q85 -19 78 -58L62 -44L58 -66Q26 -58 34 -27Z',c))
  if an=='spider':front=mirror(e(12,-29,5,K)+e(27,-22,3,K))
  if an=='mantis':back+=mirror(p('12 -42L30 -73')+e(30,-73,6,G))
 if an in ['bee','moth','snail']:
  back=mirror(p('16 -42Q14 -64 32 -68')+e(32,-68,7,G))
  if an!='snail':back+=mirror(e(52,-14,31,W if an=='bee' else d,36)+e(54,21,23,M))
  if an=='bee':front=mirror(p('32 -37L42 -5L23 -23Z',K,0))+p('-24 -47L0 -21L24 -47Z',K,0)
  if an=='snail':back+=e(-39,10,40,G)+p('-58 -14Q-86 18 -48 36Q-16 33 -31 2Q-50 -6 -51 13')
 if an in ['ghost','slime','cloud','clam']:
  back=mirror(e(43,19,21,d)+e(25,40,21,d))+e(0,43,20,d)
  if an=='cloud':back+=mirror(e(35,-29,27,c))+e(0,-40,29,c)
  if an=='clam':back=radial(e(0,-44,21,M),10)
 if an=='gem':shell=p('-56 -20L-25 -53H25L56 -20L43 34L0 60L-43 34Z',d,5)+p('-53 -19L-23 -50H23L53 -19L0 44Z',c,0)+p('-25 -47L-36 -20H-5Z',W,0)
 if an=='snake':back=p('-20 26Q-92 52 -71 -27Q-44 -10 -17 8Z',d)
 if an=='fruit':back=p('0 -38Q-4 -58 8 -70',N,7)+p('0 -51Q-4 -88 -42 -72Q-33 -45 0 -51Z','#8be455')
 if an=='bomb':back=p('-16 -43V-64H14V-42Z',K)+p('0 -61Q-5 -84 -38 -68',N,6)+star(-39,-68)
 return back+shell+front+p('-31 -30Q-24 -38 -15 -39',W,5).replace('<path','<path stroke="white"')
def prop(key,c,d):
 blade=p('0 30L-10 -26L0 -49L10 -26Z',W)+p('0 -35V23',B,2)+p('-19 17H19V24H-19Z',G)
 bolt=p('7 -37L-24 5H-5L-12 35L25 -10H5Z',G)
 wing=p('-19 28L-9 -24L28 -38L17 -13L2 -6L9 13Z',W)
 orb=e(0,0,18,c)+e(-5,-6,6,W,w=0)
 cog=radial(p('-12 -16L0 -35L10 -14Z',W,3),9)+e(0,0,20,d)+e(0,0,8,G)
 die=p('-22 -22H22V22H-22Z',W)+e(-10,-10,3,R)+e(10,10,3,R)+e(0,0,3,R)
 glove=e(-12,10,15,R)+e(5,-4,23,R)+p('-10 13H17V27H-10Z',W)+p('-4 -14L6 -18',W,3).replace('<path','<path stroke="white"')
 bee=e(0,0,13,G,10,3)+p('-3 -9V8')+e(7,-1,2)+e(-6,-12,7,W,6,2)
 ring=e(0,0,24,N,w=6)+e(0,0,16,N,w=3)
 mini=lambda a:g(a,'scale(.6)')
 trio=lambda a:''.join(g(mini(a),f'translate({x} {y})') for x,y in [(-12,-24),(10,0),(-12,25)])
 flame=p('0 33Q-40 15 -16 -18L-9 -6L4 -41Q48 17 0 33Z',R)+p('-8 20L1 -7L11 17Z',G,0)
 props={
 'blade':g(blade,'rotate(27)'),'school':trio(orb),'orbit':ring+e(-17,-18,10,G)+e(17,18,7,B),
 'fists':glove,'anvil':p('-34 -20H33L11 2V12L27 22H-20L-7 10V0Z','#8f94b6'),
 'drop':p('0 -34Q-46 23 0 26Q43 24 0 -34Z',R)+e(-6,5,5,W,w=0),
 'barrel':p('-22 14L13 -29L28 -17L7 25Z',d)+e(18,-24,13,K)+e(18,-24,6,G,w=0)+e(-7,16,17,c),
 'bolt':bolt,'atom':radial(e(0,0,11,N,33,3),3)+e(0,0,9,R),
 'sight':e(0,0,24,N)+p('-32 0H32M0 -32V32')+e(0,0,5,R),
 'cards':g(die,'rotate(-22)')+g(mini(blade),'rotate(24)'),
 'rays':radial(p('0 -12L0 -35',N,6),8)+e(0,0,16,B),'disk':e(0,0,26,K)+g(e(0,0,39,N,10,5).replace('<ellipse','<ellipse stroke="#ff9323"'),'rotate(-32)'),
 'thread':p('-11 -23V23H11V-23Z',R)+p('-17 -24H17M-17 24H17M0 4Q36 0 25 -27'),
 'fuse':star(0,0,G,1.6)+star(0,0,R,.65),'skull':e(0,-4,22,M)+p('-10 9V23H10V9',M)+mirror(e(9,-5,5)),
 'bottle':p('-8 -23H8V-8Q35 23 0 24Q-34 23 -8 -8Z',W)+p('-10 0H10Q29 20 0 21Q-26 20 -10 0','#8cde13',0)+p('-11 -25H11',N,7),
 'spikes':radial(p('-8 -7L0 -34L8 -7Z',M),6)+e(0,0,12,c),
 'tail':e(-14,17,15,d)+e(2,0,13,c)+e(6,-17,10,d)+e(0,-31,7,G),
 'germs':trio(radial(e(0,-11,4,d,w=2),6)+e(0,0,10,c)),
 'shards':radial(p('-6 -7L7 -34L6 -11Z',R,3),7),'web':radial(p('0 0V-36M0 -14L14 -8M0 -27L24 -14',N,2.5),6),
 'bite':e(0,0,20,R)+e(13,-13,9,M,w=2)+p('0 -20Q-9 -32 -21 -29Q-18 -17 0 -20Z','#7bd33a'),
 'straw':p('-10 28V-12L18 -28L24 -18L2 -6V28Z',R)+e(23,-37,6,B),
 'return':p('-21 24Q-38 -30 25 -24L8 -8L-7 -6Z',G),
 'yin':e(0,0,26,W)+p('0 -26A26 26 0 0 0 0 26Q25 11 0 0Q-22 -12 0 -26Z',K,0)+e(0,-13,4)+e(0,13,4,W,w=0),
 'rope':trio(e(0,0,28,N,14,5)),'bees':trio(bee),'thunder':p('0 -32L31 23H-31Z',W)+mini(bolt),
 'glass':radial(p('-6 -3L-11 -32L9 -23Z',B,3),5),
 'twin':e(0,-15,12,G)+e(0,15,12,G),'spread':''.join(g(e(0,-25,7,R),f'rotate({a})') for a in [10,50,90,130,170]),
 'rounds':''.join(e(x,y,7,G,10,3) for x,y in [(0,-23),(-11,0),(11,0),(0,23),(21,-23)]),
 'saws':g(mini(cog),'translate(0 -21)')+g(mini(cog),'translate(0 21)'),
 'shears':mirror(p('0 15L21 -35L0 -4Z',R)+e(11,20,9,W)),'fork':p('0 -36V36M-20 -24V0H20V-24',N,7)+mirror(p('13 -20L20 -34L27 -20Z',G,2)),
 'beam':e(0,0,13,R)+p('0 -37V37',N,7).replace('<path','<path stroke="#ff3054"'),
 'portal':e(0,0,14,K,39)+bolt,'latch':mirror(p('0 -19Q40 -16 10 24L12 0Z',M)),
 'hook':p('1 -33V14Q30 25 21 0L15 9L27 -11L34 11L28 5Q27 38 -9 24V-33Z',W),
 'chimney':p('-10 25L-17 -7H17L10 25Z',d)+e(0,-18,10,W)+e(-13,-33,7,W),
 'flake':radial(p('0 0V-34M-9 -26L0 -18L9 -26',N,4),6)+e(0,0,8,B),
 'slot':p('-21 -27H21V27H-21Z',W)+p('-13 -14H11L-3 14',N,9).replace('<path','<path stroke="#f0324b"'),
 'glove':g(glove,'rotate(32)')+star(15,-30,G,.66),'brush':p('-19 27L7 -12L17 -3Z',G)+p('6 -10Q4 -27 28 -33Q35 -7 16 -3Z',R),
 'clubs':p('-11 -28H19L27 -8L0 28L-16 21L-25 -7Z',d)+p('-10 -19V-4M2 -19V-4M14 -19V-4'),
 'wand':p('-18 30L7 -13',N,7)+star(8,-14,G,1.2),'drones':trio(p('-20 -8H20L12 10H-12Z',K)+e(0,0,6,R,w=0)),
 'wind':wing+p('-32 -8H-10M-39 3H-8M-28 15H-14'),'drill':p('-23 17L34 -31L8 30Z',M)+p('-9 6L16 16M3 -5L21 4M15 -15L25 -7'),
 'square':p('-24 -24H24V24H-24Z',W)+p('-13 -13H13V13H-13Z',c),
 'spiral':p('24 21C-7 44 -49 2 -14 -23C13 -42 41 -3 13 9C0 15 -10 4 -4 -4',N,6),
 'petals':radial(e(0,-17,9,G,14,3),6)+e(0,0,10,R),'seeds':mirror(e(11,0,8,M,16))+p('0 15V31'),
 'tower':''.join(e(0,h,r,c) for h,r in [(17,18),(-9,13),(-29,8)]),
 'glasses':mirror(e(15,0,13,W)+p('11 -4L17 2',B,3))+p('-3 0H3'),
 'triple':radial(p('0 -30L12 -8H-12Z',G),3),'sink':e(0,17,31,N,9)+p('-12 -28H12V-6H21L0 17L-21 -6H-12Z',B),
 'swell':orb,'drip':p('-20 -23H20V11Q11 27 6 8V-4H0V27Q-9 38 -12 23V0H-20Z',c),
 'weight':e(0,-18,13,N,w=7)+p('-17 -8H17L30 26H-30Z',d),
 'spear':g(p('0 -45L12 -11L0 0L-12 -11Z',M)+p('0 0V36',N,6),'rotate(38)'),
 'eclipse':e(0,0,27,G)+e(9,-5,24,K),'clock':e(0,0,26,W)+p('0 -20V0L13 9',N,5),
 'split':p('-15 -28L7 -28L-7 3L6 1L-15 32Z',B)+p('20 -25L3 -3H16L2 28H22Z',R),
 'nuke':radial(p('-7 -12L-16 -27H16L7 -12Z',K),3)+e(0,0,6,G),
 'spectrum':radial(star(0,-21,G,.6),5)+e(0,0,11,R),
 'hammer':g(p('-6 -18H6V33H-6Z',G)+p('-26 -28H26V-5H-26Z',W),'rotate(27)'),
 'root':p('-26 -6L-15 -10L-3 18L12 -26H29',N,7),'dial':ring+p('0 0L15 -13',N,6),
 'dice':g(die,'rotate(24)'),'glitch':p('-25 -20H10V-7H25V4H-9V14H19V26H-21V0H-4V-9H-25Z',B),
 'twinhead':e(0,0,24,c)+mirror(e(9,0,3))+p('-5 9Q0 15 5 9'),
 'snips':g(mirror(p('0 0L26 -26L5 9Z',W)+e(10,15,10,R)),'rotate(38)'),
 'spiralwind':''.join(e(0,y,r,W,6,3) for y,r in [(21,8),(8,15),(-5,22),(-18,29)]),
 'rgb':e(-11,9,15,R)+e(11,9,15,B)+e(0,-10,15,'#91fa53'),
 'x':p('-17 -17L17 17M17 -17L-17 17',N,10),'xx':star(0,0,G,1.7)+p('-17 -17L17 17M17 -17L-17 17',N,7),
 'golden':ring+p('-11 -31L11 31',N,6),'bang':p('-9 -28H9L4 7H-4Z',G)+e(0,21,6,G),
 'prime':p('0 -32L22 6L0 28L-22 6Z',M)+e(0,0,4),'integral':p('18 -25Q0 -38 0 0Q0 38 -18 25',N,7),
 'arc':p('-24 -22Q0 70 24 -22',N,5)+e(0,23,6,R),'pie':e(0,0,25,'#ed9945')+p('-18 -11H18M-9 -10L-11 12M8 -10V12',N,5),
 }
 props.update({
 'boomerang':p('-27 -22L0 -14L31 17L15 24L-6 0L-29 -3Z',G)+p('6 -6L-1 4'),
 'magnet':p('-25 -23H-10V6Q0 22 10 6V-23H25V9Q0 46 -25 9Z',R)+p('-24 -13H-11M11 -13H24'),
 'mines':radial(p('0 0V-29',N,6),8)+e(0,0,20,K)+e(6,-5,7,R,w=0),
 'down':p('-10 -30H10V2H25L0 28L-25 2H-10Z',G),
 'streak':g(flame,'rotate(-106)')+e(12,4,14,M),'bank':p('-25 20L5 -22L28 18')+e(17,5,11,c),
 'wheel':e(0,0,29,W)+radial(p('0 0L0 -26L15 -20Z',R,2),4)+e(0,0,8,G),
 'bricks':p('-26 -18H26V18H-26ZM-26 0H26M-9 -18V0M10 0V18',R),
 'bladejet':cog+p('-39 1H-13M-34 11H-10'),'meteor':g(flame,'rotate(30)')+e(-5,14,16,d),
 'stomp':e(0,6,21,c)+radial(e(0,-23,7,M),4),
 'percent':p('-19 23L19 -23',N,6)+e(-11,-13,8,W)+e(11,13,8,W),
 'infinity':p('0 0C-41 -56 -41 56 0 0C41 -56 41 56 0 0',N,7),
 'spring':p('-17 -20L18 -12L-17 -2L18 8L-17 18L17 24',N,5)+e(0,-21,17,R,7),
 'flare':radial(star(0,-20,c,.64),6)+e(0,0,13,W),
 'corona':radial(mini(flame),7)+star(0,0,G,1.4),'rise':e(0,0,20,G)+radial(p('0 -23V-33'),9),
 'cube':p('0 -28L23 -14V14L0 28L-23 14V-14ZM-23 -14L0 0L23 -14M0 0V28',B),
 'two':mirror(e(14,0,13,G)),'three':radial(e(0,-16,13,G),3),
 'suck':e(0,0,24,R)+e(0,0,15,K)+radial(p('-4 -18L0 -10L4 -18Z',W,1),8),
 'press':p('-23 -26H23V-13H6V14H23V27H-23V14H-6V-13H-23Z',d),
 'rage':flame+mirror(p('4 3L16 -6',N,5)),'brood':trio(e(0,0,17,c)+e(0,0,6,K)),
 'needle':g(p('0 -41L6 23Q0 40 -6 23Z',W,3)+e(0,21,2)+p('0 21Q-29 23 -19 -2'),'rotate(35)'),
 'times':g(mirror(e(13,0,9,G,29)),'rotate(44)')+p('-17 -16L17 16',N,7),
 'snow':e(0,10,20,W)+e(0,-14,14,W)+e(5,-15,2)+p('11 -12L24 -8L11 -6Z',G,2),
 'timer':e(0,0,24,M)+p('0 -24V-33M-8 -33H8M0 -14V0L12 -3',N,5),
 'mirror':p('0 0V35',N,8)+e(0,-7,19,B,24)+p('-8 -5L4 -15M-4 3L8 -7',W,3),
 'crit':star(0,0,R,1.75)+e(0,0,8,G),'hundred':p('-29 11V-12L-34 -7',N,5)+e(-8,0,9,G,16)+e(16,0,9,G,16),
 'palette':e(0,0,26,M)+e(12,8,7,W)+e(-10,9,5,B,w=0)+e(-11,-9,6,R,w=0)+e(6,-13,5,G,w=0),
 'cakes':''.join(e(0,y,27,'#ffba52',10) for y in (15,2,-11))+p('-10 -23H9V-13H-10Z',G,2),
 'tree':p('0 0V29',N,9)+e(0,-10,22,'#84db3a')+e(10,-8,6,R,w=1),
 'rain':trio(p('0 -21Q28 15 0 18Q-27 15 0 -21Z',B)),
 'code':mirror(p('12 -14L26 0L12 14',N,6))+p('5 -22L-5 22'),
 'pick':g(p('0 -21V32',N,8)+p('-30 -8Q0 -44 30 -8Q0 -16 -30 -8Z',W),'rotate(32)'),
 'gate':e(0,0,19,B,34)+e(0,0,11,K,25)+star(12,-22,G,.55),
 'punch':glove+p('-34 -14H-17M-42 -3H-18M-30 8H-13'),
 'merge':e(-13,-10,15,R)+e(12,11,15,B)+star(0,0,W,.8),
 'rod':p('-17 26Q-5 -44 23 -27V4')+e(23,9,7,R),
 'pearl':radial(e(0,-24,8,W,8,2),8)+orb,'shield':p('-24 -20L0 -28L24 -20Q26 14 0 29Q-26 14 -24 -20Z',d)+star(0,-3,G,.8),
 'masks':radial(e(0,-21,12,c)+e(0,-21,4),5),'crescent':p('16 -30Q-46 0 16 30Q-14 0 16 -30Z',M),
 'vault':g(blade,'rotate(43)')+p('-31 -19L-18 -31L-5 -19'),
 'iron':radial(p('0 -36L8 -9L-8 -9Z','#ced0e3',3),7),
 'chains':trio(e(0,0,15,N,24,7)),'doors':mirror(e(15,0,10,c,29))+p('-15 0H15'),
 'hand':''.join(g(mini(die),f'rotate({a}) translate(0 -15)') for a in [-54,0,54]),
 'sling':p('-21 -24L0 6L21 -24M0 6V30',N,8)+p('-21 -24Q0 -10 21 -24')+e(0,-18,8,R),
 'bumper':ring+star(0,0,R,.7),'paper':p('-31 -19L34 -4L-12 23L-10 4ZM-10 4L34 -4',W),
 'scarab':e(0,-13,10,K)+e(0,4,18,B,23)+p('-18 0H18M0 0V27M-17 6H-25M17 6H25'),
 'wheels':mirror(e(15,0,14,K)+e(15,0,6,B,w=0)),'flame':flame,
 'lance':p('-17 17L18 -36L9 14L-12 27Z',B)+p('-12 18L13 -21'),
 'four':''.join(g(glove,f'translate({x} {y}) scale(.54)') for x in [-14,14] for y in [-15,15]),
 'shell':e(0,0,28,G)+radial(p('0 -27L10 -6H-10Z',M,2),5)
 })
 return props[key]
motion=dict(spin='rotate(360deg)',cut='rotate(-72deg)',pulse='scale(1.32)',burst='translate(8px,-8px) scale(1.2)',dash='translateX(-18px) skewX(-14deg)',stretch='translateX(10px) scaleY(1.29)',jab='translateX(16px)',bite='rotate(29deg) scale(.77)',recoil='translateX(-14px) rotate(-18deg)',slam='translateY(20px) scaleY(.8)',float='translateY(-17px)',wiggle='rotate(37deg)',spill='rotate(86deg)')
def draw(row):
 id,name,pal,an,m,key,action=row
 c,d=['#'+h for h in colors[pal].split('-')]
 style='@keyframes move{to{transform:'+motion[action]+'}}@keyframes hop{50%{transform:translateY(-5px) rotate(-4deg)}}@keyframes blink{48%,55%{transform:scaleY(1)}51%{transform:scaleY(.12)}}.actor{animation:hop 1.35s infinite}.face{animation:blink 3.1s infinite}.prop{animation:move '+('1.8s linear infinite' if action=='spin' else '.72s ease-in-out infinite alternate')+'}@media(prefers-reduced-motion:reduce){g{animation:none!important}}'
 s=body(an,c,d)+g('<g class="face">'+face(m)+'</g>','translate(5 1) scale(.88)')
 charm=prop(key,c,d)
 pos='translate(52 21)'
 if key in 'orbit atom thread rays wheel eclipse disk iron flake petals spectrum golden portal infinity flare corona rise masks pearl gate shell'.split():
  pos='translate(0 0)';s=g(s,'translate(12 0)')
  charm=radial(g(charm,'translate(0 -72) scale(.44)'),3 if key not in ['rays','iron','corona','pearl','rise'] else 6)
 elif key in 'saws fists clubs glove four doors latch twin two chains snips shears wheels'.split():
  s=g(s,'translate(12 0)');pos='translate(0 0)'
  charm=mirror(g(charm,'translate(60 27) scale(.81)'))
 elif key in 'slot timer fuse dial glasses code crown cakes tower flower hammer hundred bumper glasses dice bricks nuke spike tree sight'.split():
  pos='translate(-10 -56) scale(.8)'
  if key=='glasses':
   s=body(an,c,d)+g(face('happy'),'translate(0 0) scale(.85)')
   charm=mirror(e(19,0,18,N)+p('28 -8L33 -4'))+p('-2 0H2M-35 0L-54 -5M35 0L55 -5')
   pos='translate(-12 4)'
 elif key in 'rocket drones bees brood germs mines rain shards glass three seeds rounds'.split():
  pos='translate(0 0)';s=g(s,'translate(12 0)')
  charm=g(charm,'translate(70 -11) scale(.86)')+g(charm,'translate(-71 15) scale(.68)')
 elif key in 'blade spear wand pick fork vault brush rod punch brush needle shield boomerang return'.split():
  s+=g(e(0,0,12,c),'translate(52 29)');pos='translate(55 4) scale(1.14)'
 elif key in 'wind meteor tail drip spiralwind wing streak bank'.split():
  pos='translate(-58 12)';s=g(s,'translate(32 0)')
 elif key in 'twinhead'.split():
  pos='translate(34 -24) scale(1.5)'
 if key in ['saws','fists','glove','chains','snips','spear','punch','vault','needle','blade','fork','clubs','four','latch','doors','shears']:
  pos+=' scale(.9)'
 if key in ['clock','dial','yen','yin','spiral','eclipse','suck','swell','cube','mirror','root','magnet']:
  pos+=' scale(.95)'
 if key=='clock':pos='translate(4 -47) scale(.9)'
 if key=='anvil':pos='translate(-8 52)'
 if key=='chimney':pos='translate(2 -53) scale(.9)'
 if key=='rain':s+=p('-23 64L-33 79M-4 69L-14 84M15 67L5 82',N,5)
 if key=='percent':pos='translate(25 -47) scale(.84)'
 if key=='rocket':pos='translate(0 0)'
 if key=='press':pos='translate(-14 51)'
 if key=='beam':pos='translate(58 5)'
 if key=='punch':pos='translate(54 19)'
 if key=='timer':pos='translate(27 -38) scale(.79)'
 if key=='glasses':style=style.replace('translateY(-17px)','translateY(-4px)')
 if key=='sight':pos='translate(-6 3) scale(1.25)'
 if key=='sight':style=style.replace('translateX(-14px) rotate(-18deg)','scale(.8)')
 if key=='saws':style=style.replace('1.8s','1s')
 if key=='beam':charm+=p('0 0H27',N,6).replace('<path','<path stroke="red"')
 if key=='spectrum':pos='translate(0 0)'
 if key=='tree':pos='translate(-7 -60) scale(.89)'
 if key=='brood':pos='translate(0 0)'
 if key=='crit':pos='translate(11 3) scale(.68)'
 if key=='straw':pos='translate(5 31) scale(.77)'
 if key=='down':pos='translate(-8 58) scale(.85)'
 if key=='fuse':pos='translate(-50 -65) scale(.78)'
 if key=='bang':pos='translate(39 -42) scale(.82)'
 if key=='shield':pos='translate(42 19) scale(1.3)'
 if key=='spiral':pos='translate(-53 14) scale(.89)'
 if key=='tower':pos='translate(-10 -59) scale(.88)'
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440" viewBox="-110 -110 220 220"><title>{name}</title><style>{style}</style><g stroke="{K}" stroke-linejoin="round" stroke-linecap="round"><g class="actor"><g transform="translate(-12 3)">{s}</g></g><g transform="{pos}"><g class="prop">{charm}</g></g></g></svg>'
if __name__=='__main__':
 for row in designs:(base/'renders'/(row[0]+'.svg')).write_text(draw(row))
