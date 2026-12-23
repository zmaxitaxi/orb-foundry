// Each row scores an action as a little sequence of physical sounds.
// Notation: source, onset in ms, center frequency, decay in ms, optional gain.
const score={
 duplicator:['duplicate','bubble 0 286 90; bubble 42 426 93; bubble 68 578 81 .62'],
 speed:['bounce','air 0 1360 82; tap 5 856 42 .6'],
 orbital:['bounce','bell 0 672 196; glass 39 1369 121 .39'],
 drill:['drill','burr 0 122 126; knock 47 221 60; knock 95 216 52'],
 'x-squared':['bounce','chip 0 504 89; chip 39 1008 72 .67'],
 fibonacci:['bounce','wood 0 403 81; wood 23 506 72 .68; wood 61 655 94 .57'],
 sylvester:['bounce','bell 0 307 173; bell 38 688 113 .6; chip 96 1612 49 .39'],
 lucas:['bounce','wood 0 618 81; tap 32 322 59; wood 51 935 97 .48'],
 tetration:['bounce','raise 0 318 132; chip 82 1690 65 .4'],
 professor:['professor-spin professor-transform','chip 0 516 59; chip 56 665 51; chip 98 809 51; bell 125 1117 131'],
 trifecta:['trifecta-shockwave','drum 0 95 243; drum 78 148 163; drum 141 238 169; air 0 1288 196 .43'],
 gravitator:['gravitator-pull','suck 0 118 321; drum 242 81 182 .78'],
 grower:['bounce','bubble 0 193 123; drum 26 105 141 .86'],
 lazer:['laser-hit laser-tick','zap 0 510 126; glass 17 1698 58 .3'],
 sticky:['sticky-tick bounce','bubble 0 182 78; suck 6 308 157 .86; bubble 108 429 67 .56'],
 unarmed:['bounce','knock 0 156 102; snap 0 1867 66 .54'],
 slammy:['bounce','drum 0 84 223; snap 3 835 62 .61'],
 'super-slammy':['bounce','drum 0 57 272; snap 0 657 120; knock 68 102 152; drum 81 81 194'],
 piercer:['piercer-sweep','air 0 2645 170; glass 38 1954 97; glass 70 1041 93; glass 102 441 101'],
 'ying-yang':['ying-yang-switch','raise 0 233 154; zap 116 222 218'],
 poison:['poison-applied poison-tick','bubble 0 286 64; fizz 11 3600 192 .37; bubble 82 455 55 .48'],
 'hydrogen-bomb':['hydrogen-bomb-explosion hydrogen-bomb-countdown-start','raise 0 123 291; crash 229 79 674; drum 238 49 632'],
 'antimatter-bomb':['antimatter-detonation','suck 0 94 149; crush 131 116 441; zap 154 66 322'],
 'time-bomb':['time-bomb-midnight','bell 0 457 801; glass 2 1497 570 .52; fizz 0 4810 460 .35'],
 'reality-bomb':['reality-shift reality-spawn','chip 0 307 65; zap 48 370 123; raise 123 351 162; snap 289 1920 95'],
 'tsar-bomb':['tsar-bomb-countdown-start tsar-bomb-reactor-hit tsar-bomb-explosion','burr 0 69 258; knock 21 134 126; drum 113 48 380'],
 'all-in-one':['all-in-one-activate all-in-one-hydrogen-countdown-start','raise 0 161 282; bell 111 652 359; crash 236 92 413; chip 238 527 230'],
 breaker:['breaker-crit bounce','crush 0 211 169; glass 35 1256 86 .51'],
 'square-root':['square-root-hit','chip 0 971 59; wood 41 486 132'],
 progressive:['progressive-boost','tap 0 455 92; tap 68 676 132; bell 137 911 114 .54'],
 random:['random-damage','wood 0 733 45; tap 29 341 65; wood 63 895 43; tap 82 535 88'],
 lag:['lag-glitch-start lag-glitch-tick','chip 0 333 56; chip 55 333 51; chip 106 166 65; fizz 28 5000 139 .2'],
 twins:['twins-teleport twins-heal twins-return bounce','bell 0 548 182; bell 49 554 178 .9'],
 scissor:['scissor-split','snap 0 3964 71; glass 6 1927 105 .49; snap 82 2661 48; tap 84 818 93 .64'],
 whirlwind:['bounce','air 0 2070 113; glass 8 897 62 .65; air 61 2390 86 .4'],
 rgb:['rgb-cycle','chip 0 418 58; chip 50 543 72; chip 100 846 88'],
 'x-power':['bounce','tap 0 519 105; raise 7 282 121 .62'],
 'super-x-power':['bounce','burr 0 188 196; raise 0 325 183; glass 135 1937 111 .48'],
 phi:['bounce','bell 0 499 214; bell 18 807 175 .84'],
 factorial:['bounce','tap 0 411 82; tap 57 538 69; tap 85 817 55; tap 101 1041 61'],
 prime:['bounce','glass 0 883 191; knock 2 188 69 .47'],
 integral:['bounce','suck 0 209 189; bell 114 548 134'],
 quadratic:['bounce','zap 0 282 93; raise 75 212 124'],
 pi:['bounce','bell 0 314 206; glass 11 1593 98 .44'],
 flash:['flash-supercharge bounce','snap 0 2861 62; air 0 3540 167; zap 43 522 138 .38'],
 batman:['batarang batman-grapple-fire','air 0 905 159; tap 36 408 63; glass 66 940 79 .41'],
 boomerang:['boomerang boomerang-hit','air 0 1390 209; air 148 2256 173; wood 263 544 57'],
 magnet:['bounce','suck 0 370 102; glass 91 832 137; tap 94 288 72'],
 mines:['mine-drop mine-explosion','knock 0 232 102; chip 83 1237 69 .71'],
 gravity:['gravity-change bounce','zap 0 86 265; drum 144 75 237'],
 jackpot:['jackpot-lever jackpot-result jackpot','tap 0 624 58; glass 76 1624 281; bell 132 1002 392'],
 'speed-impact':['speed-impact','air 0 671 137; knock 52 113 199; snap 51 2380 119'],
 ricochet:['ricochet-fire ricochet-bounce','snap 0 1640 74; zap 4 632 165; glass 101 1819 126 .44'],
 commander:['commander-drone-hit commander-missile commander-bombs','burr 0 177 112; snap 32 941 77; snap 91 952 74'],
 shrapnel:['shrapnel-wall shrapnel-hit shrapnel-burst','crush 0 392 103; glass 19 1749 111; tap 51 2033 51; glass 71 921 93'],
 roulette:['roulette-absorb','suck 0 239 397; raise 109 171 278 .7; bubble 354 142 147'],
 architect:['architect-build-start architect-build','wood 0 262 109; wood 98 375 108; snap 200 1804 87; knock 201 172 139'],
 sawblade:['sawblade-fire sawblade-hit','burr 0 309 189; fizz 4 1691 114 .45; glass 125 1303 95'],
 meteor:['meteor-launch meteor-giant meteor-hit','air 0 481 246; crash 123 121 324'],
 'black-hole':['black-hole-teleport-out black-hole-start black-hole-impact','suck 0 61 423; drum 296 53 424; zap 313 55 392'],
 godzilla:['godzilla-step godzilla-impact','drum 0 64 344; crush 3 118 234; knock 71 151 167'],
 centy:['bounce','chip 0 536 67; glass 26 1067 171 .65'],
 infinity:['bounce','bell 0 586 260; bell 75 583 218 .52; bell 150 586 198 .24'],
 charger:['charger-teleport charger-slam','raise 0 115 171; knock 130 91 134; crash 132 105 210'],
 bouncer:['bouncer-spawn bounce','bubble 0 338 119; bubble 67 602 68 .66; bubble 111 912 61 .41'],
 'blue-sun':['blue-sun-start','zap 0 369 281; glass 31 1588 360 .47; zap 151 591 195'],
 'purple-sun':['purple-sun-start','burr 0 152 282; bell 38 782 318 .54; zap 84 135 223'],
 'phase-three-sun':['phase-three-sun-start','crash 0 151 586; raise 0 189 271; glass 97 1293 430 .82'],
 'phase-two-sun':['phase-two-sun-start','fizz 0 782 482; burr 0 208 402; drum 14 108 321'],
 snake:['snake-grow snake-split','fizz 0 4431 279; wood 109 585 76; wood 168 677 91'],
 vampire:['vampire-steal','snap 0 1554 49; suck 0 164 245; bubble 213 274 93'],
 cubed:['bounce','chip 0 321 61; chip 33 642 51; chip 66 963 61'],
 double:['bounce','wood 0 386 96; wood 57 772 77 .8'],
 tripler:['bounce','wood 0 351 83; wood 49 526 81; wood 98 1053 74'],
 turret:['turret-fire turret-hit','knock 0 202 105; snap 0 2589 68; zap 1 352 83 .57'],
 leech:['leech-tick','suck 0 273 99; bubble 76 178 111'],
 crusher:['crusher-impact','crush 0 78 295; knock 12 96 317; tap 108 222 137 .6'],
 berserker:['berserker-rage bounce','burr 0 81 239; drum 0 115 241; crash 121 183 177 .53'],
 reactor:['reactor-explosion bounce','burr 0 132 109; burr 99 185 95; snap 160 902 137'],
 parasite:['parasite-spawn parasite-tick','bubble 0 563 59; fizz 37 2258 99 .37; bubble 53 308 93'],
 draftmaster:['draft-sword-swing draft-upgrade draft-fire','air 0 2277 165; glass 57 1192 284; snap 66 2468 68'],
 needle:['needle-pierce','glass 0 2186 82; air 0 3713 48; tap 28 1139 53'],
 multiplier:['bounce','raise 0 207 119; chip 64 831 104'],
 sniper:['sniper-fire sniper-pierce','snap 0 3850 117; drum 0 121 206; air 38 2552 198'],
 snowball:['snowball-drain bounce','crush 0 713 89; fizz 7 3042 142; drum 0 173 154 .59'],
 countdown:['countdown-blast bounce','tap 0 1210 78; knock 0 401 79'],
 copycat:['copycat-roulette-start copycat-transform','chip 0 791 97; chip 81 791 97 .69; raise 116 299 149 .48'],
 critical:['critical-hit bounce','snap 0 1722 85; glass 0 1105 183; knock 4 171 146'],
 '100x':['bounce','drum 0 82 204; bell 0 820 155; chip 44 1640 72 .48'],
 grappler:['grappler-fire grappler-pull-start','snap 0 804 77; burr 19 235 187; glass 139 715 103'],
 artists:['artist-paint-start artist-painting-hit','air 0 1744 149; bubble 45 335 87; bubble 82 719 55 .42'],
 pancake:['pancake-flip pancake-patch-create','air 0 763 132; wood 127 128 142; snap 125 1291 54 .66'],
 tree:['tree-roots-start tree-root-tick','wood 0 124 139; crush 16 293 118 .7; wood 85 228 102'],
 rain:['rain-start rain-drop','bubble 0 647 62; bubble 36 926 77 .57; fizz 0 3709 176 .19'],
 hacker:['hacker-start hacker-result','chip 0 1062 62; chip 47 467 41; chip 100 1192 74; burr 130 419 87 .51'],
 miner:['miner-attach miner-drill-tick miner-upgrade','knock 0 179 94; snap 0 728 57; knock 56 159 81; glass 59 711 94 .57']
}
export function signature(id){return Object.hasOwn(score,id)?'foley/'+id:null}
export function triggers(id,e){return !!signature(id)&&score[id][0].split(' ').includes(e.type.replace(/^race-/,''))}
export function buildFoley(id){
 const parts=score[id][1].split(';').map(v=>v.trim().split(' '))
 const buf=new Float32Array(Math.ceil(48*Math.max(...parts.map(v=>+v[1]+ +v[3]))))
 const sin=Math.sin,exp=Math.exp;let seed=9217
 for(const [kind,start,hz,len,gain=1] of parts){
  let lp=0,hp=0
  for(let j=0;j<len*48;j++){
   const t=j/48000,u=j/(len*48),p=t*hz*Math.PI*2
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   const n=seed/2147483648-1
   lp+=.038*(n-lp);hp+=.44*(n-hp)
   const air=hp-lp,low=lp*4
   let v,env=exp(-4*u)
   switch(kind){
    case 'bubble':v=sin(p*(.68+u*.94));env=sin(Math.PI*u)**1.3;break
    case 'wood':v=sin(p)+.52*sin(p*1.64)+.36*air;break
    case 'knock':v=sin(p*(1+.48*exp(-6*u)))+.68*low+.78*air;break
    case 'chip':v=Math.tanh(2.5*sin(p))+.12*sin(p*2.1);break
    case 'bell':v=sin(p)+.54*sin(p*2.46)+.31*sin(p*4.17);break
    case 'glass':v=sin(p)+.6*sin(p*1.503)+.21*sin(p*3.59)+air*.42;break
    case 'tap':v=sin(p)+.65*sin(p*2.1)+.83*air;break
    case 'drum':v=sin(p+8*(1-exp(-140*t)))+.4*sin(p*2.07);break
    case 'zap':v=sin(p*(1+2.9*exp(-3*u))+.36*sin(p*2));break
    case 'raise':v=sin(p*(1+u*1.2)+.5*sin(p*2));env=sin(Math.PI*u);break
    case 'burr':v=Math.tanh(sin(p)*3+.46*low)*(.66+.34*sin(188*t));break
    case 'air':v=(air+.34*low)*(.81+.19*sin(p));env=sin(Math.PI*u)**2;break
    case 'suck':v=sin(p*(2.2-u))+.67*low+.47*air;env=u*u*(1-u)*7;break
    case 'crash':v=low+.87*air+.8*sin(p);break
    case 'crush':v=(low+air)*(.6+.4*sin(329*t))+.5*sin(p);break
    case 'fizz':v=(n-hp)*(.77+.23*sin(p));env=sin(Math.PI*u);break
    case 'snap':v=air+sin(p)*.34;env=exp(-7*u);break
    default:throw Error(kind)
   }
   buf[start*48+j]+=gain*v*env*Math.min(1,j/29,(len*48-j)/300)
  }
 }
 let peak=.01
 for(const v of buf)peak=Math.max(peak,Math.abs(v))
 return buf.map(x=>x/peak)
}
