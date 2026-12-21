// Each row describes cast, 44-tick anticipation, 195-tick action, confirmed contact.
// A gesture is material, start Hz, end Hz, milliseconds, offset, gain.
// Rolls distribute independent strikes in time, not a delay on the battle bus.
const g=(m,f,to,d,o=0,a=1)=>[m,f,to,d,o,a]
const roll=(m,notes,step,d,offset=0,ratio=1,a=.8)=>notes.map((f,i)=>g(m,f,f*ratio,d,offset+i*step,a))
const row=(name,cast,call,action,hit)=>[name,...[cast,call,action,hit].map(x=>x.flatMap(a=>Array.isArray(a[0])?a:[a]))]
const reed=(...x)=>g('reed',...x),growl=(...x)=>g('growl',...x),wind=(...x)=>g('wind',...x),dust=(...x)=>g('dust',...x),buzz=(...x)=>g('buzz',...x),beam=(...x)=>g('beam',...x),pop=(...x)=>g('pop',...x),bass=(...x)=>g('bass',...x)
const ring=(m,f,d,o=0,a=1)=>g(m,f,f,d,o,a)
const wood=(...x)=>ring('wood',...x),steel=(...x)=>ring('steel',...x),glass=(...x)=>ring('glass',...x),pluck=(...x)=>ring('pluck',...x)
const programs=[
 row('Foil',[wind(3200,480,155),steel(1480,290,64)],[steel(785,360),wind(330,3700,360)],[wind(4400,190,270),steel(1160,710,47),wind(280,4200,320,285),steel(1724,830,560)],[steel(691,460),steel(1387,350,36)]),
 row('Pack',[wind(820,180,200),pop(370,110,135,60),wood(208,83,145)],[growl(70,155,363),pop(165,530,175,180)],[wind(230,1250,1180),roll('pop',[185,225,170,260,340,280,440],137,125,85,.31),growl(162,51,459,954)],[wood(132,160),dust(880,130,205,33)]),
 row('Halo',[glass(1175,420),beam(480,960,202)],[roll('glass',[587,880,1175],111,280)],[beam(147,294,1260),roll('glass',[880,1318,1760,1318,880,659],210,560),beam(294,147,559,843)],[glass(587,520),glass(1760,270,76)]),
 row('Knuckle',[wind(340,1930,104),bass(230,74,156,61),wood(358,76,80)],[glass(625,460),steel(629,410,9)],[roll('bass',[245,270,288,245,318,230,296,340,370,224],134,150,0,.31),roll('dust',[1400,730,2300,1440,1000,840,1900,1400,2000,620],134,91,14,.28)],[bass(355,59,219),wind(1100,231,196)]),
 row('Thud',[steel(410,340),bass(162,65,290,7),steel(809,239,251)],[growl(49,99,342),steel(275,490,220)],[wind(2100,95,665),steel(193,1160,600),bass(280,42,530,612),roll('steel',[618,814,375],131,380,769)],[steel(281,529),dust(550,90,280)]),
 row('Rivet',[wood(905,53),steel(563,161,46),dust(2330,330,143,88)],[roll('steel',[318,422,591,749],68,106),buzz(68,250,340)],[roll('dust',[1300,940,820,1280,720,1550],138,183,0,.17),roll('bass',[280,215,270,253,228,296],138,181,0,.28),roll('steel',[909,1192,773],132,251,932)],[steel(460,267),bass(280,77,177)]),
 row('Zip',[roll('wood',[440,530,610,683,790,924],22,41),buzz(110,388,140)],[buzz(440,90,290),wood(129,78,294)],[buzz(82,515,692),roll('steel',[320,460,510,674,814,1024,1310,1510],82,107),wood(98,210,705),beam(735,112,385,730)],[wood(770,114),wood(159,143,31)]),
 row('Scope',[steel(1920,109),wood(440,73,97),dust(1450,260,75,146)],[beam(810,811,74),beam(811,811,74,230)],[dust(4500,155,302),bass(173,44,402),wind(2300,174,886,104),dust(772,92,364,492,.5),steel(1341,282,941,.42)],[dust(3700,310,208),bass(173,54,440)]),
 row('Dealer',[roll('dust',[3110,2260,3800,2800],42,82,0,.55),wood(622,75,153)],[roll('wood',[340,385,440,535,620,719,860],43,63)],[roll('wind',[1800,2310,3060,2550,3900],95,265,0,.14),roll('pluck',[196,247,294,392,494],128,373,495)],[wood(294,130),dust(2410,520,186,42)]),
 row('Flare',[roll('reed',[238,356,476],109,136,0,1.14),wind(410,2400,322)],[beam(196,785,338),wind(110,1100,281)],[reed(196,392,849),reed(294,588,863),roll('wind',[470,810,1520,2300,1850,1490,1090,640,380],132,299,0,2.1),beam(785,196,662,813)],[reed(430,110,302),glass(785,449)]),
 row('Hiss',[wind(1900,5100,325),roll('dust',[3100,3610,4150],42,54,157)],[growl(132,64,323),dust(4200,3100,270)],[wind(5200,820,1320),buzz(38,91,1196),roll('dust',[4510,3940,3610,3220,2710,2300,1800,1300],144,129,198,.65),wood(214,160,1330)],[dust(4350,950,302),wood(507,92,13)]),
 row('Crypt',[roll('wood',[516,237,384],57,101),wind(650,198,237)],[reed(97,110,369),reed(148,165,313,55)],[growl(85,66,1240),roll('wood',[234,377,212,310,180,275,165],90,180),roll('bass',[132,125,118],298,305,516,.47)],[wood(96,254),wood(196,154,40),wood(394,85,88)]),
 row('Toad',[pop(214,821,151),growl(142,95,143,115)],[reed(146,73,169),reed(198,93,150,193)],[roll('pop',[117,165,196,247,330],325,199,0,2.7),roll('wind',[1080,1320,810,1200,1670],325,146,146,.22)],[pop(741,103,232),pop(132,525,163,110)]),
 row('Thorn',[dust(710,2810,151),pluck(142,329,79)],[roll('pluck',[131,196,262,330],77,291)],[roll('wood',[171,235,283,326,431,570,665,803,975,1250,1500],71,127),wind(342,3240,866),dust(2300,217,473,764),pluck(98,545,790)],[dust(1510,3260,141),pluck(116,451,32)]),
 row('Pip',[pop(580,188,140),wood(310,92,118),wood(520,84,181)],[wind(590,2600,278),wood(355,113,256)],[roll('wood',[523,392,440,330,392,294,330,247],132,231),roll('pop',[288,211,235,183,200,164,183,135],132,113,84,1.6)],[wood(261,154),pop(360,71,115,20)]),
 row('Dusk',[wind(1260,139,381),beam(294,74,304)],[reed(110,109,379),reed(165,164,340)],[beam(221,55,712),beam(55,221,730,693),wind(180,2400,720),wind(2400,180,721,707),glass(330,862,681)],[beam(660,55,321),steel(220,432)]),
 row('Buzz',[buzz(172,317,197),buzz(317,154,162,194)],[roll('buzz',[216,265,326],82,148,0,1.45)],[buzz(87,224,1291),buzz(164,427,1228,129),buzz(179,384,1076,314),roll('pluck',[329,415,494,622,741,988],157,123,204)],[buzz(395,82,192),pluck(741,227)]),
 row('Nimbus',[dust(4850,410,131),beam(1100,82,115),dust(3000,830,63,149)],[buzz(56,372,351),wind(480,4410,360)],[roll('dust',[4800,2410,3670,1570,4290],179,261,0,.061),roll('bass',[154,210,170,197,147],179,420,36,.3),growl(76,41,811,694)],[dust(5110,230,323),buzz(85,44,304)]),
 row('Chime',[glass(1319,582),glass(1661,421,103)],[glass(988,441),glass(1480,388,183)],[roll('glass',[392,494,587,784],219,933),roll('steel',[196,247,294,392],219,811,7,1,.43)],[glass(784,580),glass(1175,550,49)]),
 row('Brine',[pop(246,778,125),wind(370,1620,219),steel(1130,268,190)],[reed(147,221,362),pop(220,883,253,79)],[roll('steel',[294,440,587,880,1175],163,482),roll('wind',[280,710,1240,1730,2250],163,508,98,2),roll('pop',[334,417,512,773],92,152,966,.35)],[steel(587,417),wind(1850,210,267)]),
 row('Anchor',[roll('steel',[247,389,234,318],63,185),bass(128,65,186)],[buzz(46,99,353),steel(163,336,120)],[roll('steel',[288,279,264,246,218,193,187,151],105,210),bass(153,43,613,748),wind(1550,87,633,736)],[steel(121,540),steel(289,321,60)]),
 row('Toot',[reed(485,528,163),reed(601,660,153),reed(486,466,204,243),reed(615,587,212,243),wind(1920,760,213)],[reed(294,392,333),reed(349,466,303)],[roll('dust',[720,1100,679,1260,720,1310,810,1460],158,199,0,.4),reed(494,330,910,236),reed(622,415,894,244),roll('wood',[145,171,133,158],316,141)],[wind(2210,510,441),steel(249,220)]),
 row('Lucky',[roll('wood',[811,746,662],77,81),steel(988,235,170)],[roll('bit',[523,659,784,1047],81,73)],[roll('glass',[988,988,988],284,411),roll('steel',[1318,1568,1976,1568,1318,1976,1568,1976],80,308,692),bass(220,98,211,573)],[steel(1397,257),glass(2093,462,89)]),
 row('Wisp',[reed(415,622,351),wind(760,2420,333)],[beam(523,130,310),wind(2170,180,339)],[growl(61,134,601),growl(134,53,850,572),reed(165,82,922,292),dust(390,81,308,989)],[growl(176,54,449),wood(129,128)]),
 row('Bloom',[pluck(392,318),pluck(587,301,69),wood(124,114,207)],[pop(145,440,277),wind(420,1950,361)],[roll('pluck',[262,330,392,494,587,659,784],80,318),roll('wood',[524,440,391,330,294,220,131],69,172,849),roll('wind',[570,690,720,840,1080,1330,1730],144,369,77,2.2)],[wood(226,131),pluck(523,471,52)]),
 row('Stack',[wood(244,121),wood(486,103,54)],[roll('wood',[145,145,289,289],89,90)],[roll('wood',[148,312,166,352,187,393,210,441,235,495,264,556],81,156),roll('dust',[750,530,365],100,172,1000,.37),bass(151,59,343,1084)],[wood(112,229),wood(493,164,72)]),
 row('Lance',[wood(189,121),wood(269,91,87),wind(216,1380,275)],[reed(196,196,134),reed(294,294,207,144)],[reed(392,392,515),reed(494,494,487,4),roll('wood',[152,202,137,190,126,173],119,151),wind(430,2120,746,139),steel(695,584,853)],[wood(132,117),steel(521,379,26)]),
 row('Doze',[reed(262,247,172),glass(1319,330,238)],[reed(330,392,195),reed(392,330,174,180)],[roll('pluck',[659,784,988,784,659,494],193,422),roll('reed',[330,392,494,392,330,247],193,293,56,1.012,.5)],[pop(247,494,249),glass(659,455,27)]),
 row('Rift',[beam(110,1800,179),dust(3300,193,134,125)],[buzz(144,31,336),beam(1245,93,346)],[beam(57,1811,510),dust(4840,91,485,467),beam(1750,65,710,511),buzz(79,43,545,687)],[beam(1221,68,163),dust(641,2800,179,73)]),
 row('Prism',[glass(1760,317),glass(2217,268,57),beam(886,1330,169)],[glass(2093,352),beam(262,1047,372)],[roll('beam',[262,330,392,494,587,698],79,780,0,2),roll('glass',[2093,1760,1568,1318,1175,1047],121,407,594)],[glass(1568,470),glass(1976,377,19)]),
 row('Slice',[steel(1820,103),steel(1150,146,93),dust(2360,520,93,92)],[steel(540,252),steel(810,211,182)],[wind(170,2410,603),buzz(59,189,463),steel(367,765,592),wood(92,312,616),roll('steel',[908,736,494],93,228,795)],[steel(463,236),wood(112,143,9)]),
 row('Pixel',[g('bit',1175,147,162),g('bit',880,110,119,68)],[roll('bit',[220,165,110,82],88,84)],[roll('bit',[110,165,220,165,147,220,294,220,165,247,330,494,660,988],101,92),roll('bit',[55,73,82,110],404,185,0,.5,.62)],[g('bit',622,39,295),dust(815,150,124)]),
 row('Bang',[pluck(262,463),pluck(330,391,33),pluck(392,324,64)],[roll('pluck',[196,294,392,494,587],62,292)],[roll('pluck',[131,196,262,330,392,494,523,494,392,330,262,196],101,521),pluck(65,998),pluck(131,523,1131),pluck(523,531,1136)],[pluck(98,542),pluck(294,440),pluck(370,332,10)]),
 row('Inky',[roll('pop',[618,341,261,179],66,98,0,.29),dust(760,366,154)],[roll('pop',[131,154,189,237],87,141,0,1.6)],[wind(136,885,668),roll('pop',[384,292,416,219,331,246,186],81,210,539,.26),growl(81,45,484,844)],[pop(161,61,270),dust(884,105,303)]),
 row('Arc',[roll('pluck',[440,554,659],58,232),beam(660,1320,159,92)],[roll('glass',[349,440,523,698],80,241)],[roll('reed',[262,330,392,523,659,784],72,258),roll('pluck',[1568,1318,1047,784,659,523],75,305,817),wind(2200,370,409,935)],[pluck(784,293),glass(1047,489,116)]),
 row('Poles',[buzz(84,168,211),buzz(173,84,227),steel(334,137,193)],[beam(110,220,361),beam(330,220,360)],[roll('buzz',[55,110,55,110,55,110],238,244,0,2),roll('beam',[880,440,880,440,880,440],238,226,21,.5,.55)],[steel(222,291),buzz(129,54,265)]),
 row('Crash',[growl(86,187,143),wood(122,166,117),dust(1670,235,141,109)],[roll('wood',[116,178,116,178],76,114),growl(51,111,344)],[growl(68,193,780),growl(171,77,777),bass(248,46,490,813),roll('wood',[115,168,266,370,532,742],75,198,827),dust(3220,214,500,814)],[wood(82,306),dust(2380,248,202)]),
 row('Mason',[wood(134,130),dust(1150,330,200,41),steel(714,110,88)],[dust(206,1810,331),wood(90,170,256)],[roll('bass',[105,117,131,147,165],138,259,0,.61),roll('wood',[131,147,165,185,208],138,177,54),dust(1390,188,611,592),steel(164,619,911)],[dust(1110,150,380),wood(176,139,65)]),
 row('Cinder',[bass(139,49,309),roll('dust',[600,2100,910],73,136,42,.42)],[growl(45,92,373),dust(97,1860,331)],[roll('wind',[2410,1950,2770,1480,3160,1860,2090,1460],114,538,0,.13),roll('bass',[221,174,156,235,167,228,188,145],114,324,476,.31),dust(969,121,665,881)],[bass(230,44,480),dust(1710,80,434)]),
 row('Nova',[beam(1220,61,340),glass(1480,221,195)],[beam(1110,93,363),beam(779,93,363)],[beam(52,392,799),bass(201,53,441,757),roll('glass',[587,740,880,1109,1319],105,443,829),wind(2100,111,571,803)],[glass(1109,561),bass(171,58,403)]),
 row('Zenith',[steel(741,275),reed(370,554,239),wind(760,2110,171)],[steel(494,388),steel(988,341,101),steel(1480,250,180)],[roll('steel',[370,554],107,402),roll('steel',[740,1109],107,436,848),bass(144,61,386,815),roll('wind',[3170,2280,3100,2630],307,343,35,.09),reed(185,370,364,795)],[steel(740,521),reed(554,185,254)]),
 row('Drift',[roll('glass',[2093,1568,1047],68,240),dust(2710,3810,97,150)],[wind(550,4360,354),glass(2637,276,125)],[wind(730,3910,710),wind(3910,340,903,629),roll('glass',[1865,1245,2349,1568,1047,1976,1318,880,1175],136,384,87,1,.51)],[dust(3850,1110,183),glass(1865,393,33)]),
 row('Doodle',[reed(769,481,86),dust(2460,1100,102),wood(937,61,197),reed(523,988,117,243)],[roll('dust',[1630,3070,1290,2550],85,93,0,.52)],[wind(810,3120,369),reed(631,981,254),dust(3100,440,240,309),reed(850,340,281,492),wind(620,3710,226,790),wood(920,124,1191)],[dust(1620,3770,152),wood(849,133,110)]),
 row('Butter',[wood(350,122),pop(245,96,180,57),dust(2920,1800,218,31,.46)],[steel(621,205),wind(1320,311,287,44)],[roll('pop',[111,124,139,156,175,196,220,247,277],130,182,0,.54),roll('wood',[221,247,277,311,349,392,440,494,554],130,103,16),glass(1319,432,1244)],[pop(187,83,161),steel(555,257,66)]),
 row('Grove',[wood(587,154),wood(880,142,65),wood(1175,139,274),reed(1175,987,101,263,.26)],[wind(250,1210,331),reed(494,740,313)],[roll('wood',[196,294,392,247,370,494,294,440,587],123,254),roll('wind',[440,880,1760],366,409,62,2.2),reed(588,659,339,1083)],[wood(587,227),wood(293,248,49)]),
 row('Mist',[wind(370,1950,236),wind(1760,110,341,135),pop(262,610,124,215,.4)],[wind(92,1390,374),reed(98,146,347)],[wind(149,1710,743),wind(1790,117,959,590),dust(2600,354,689,729),bass(145,49,599,718)],[wind(1850,124,550),pop(551,192,205)]),
 row('Skitter',[roll('wood',[1520,835,1120,620],37,49),pluck(174,221,132)],[pluck(82,367),pluck(87,325,73),dust(1180,4290,291)],[roll('pluck',[98,185,104,196,110,208,117,220],173,335),roll('wood',[840,660,1590,916,1810,874,1140,593],173,76,74)],[pluck(93,391),wood(1520,81,34)]),
 row('Vortex',[beam(275,83,387),roll('pop',[193,159,122],90,155,0,1.8)],[pop(95,752,352),wind(107,920,350)],[beam(165,41,1421),wind(1330,88,1440),roll('pop',[550,506,462,418,374,330,286,242,198,154,110],111,203,102,.56)],[pop(755,51,354),beam(110,55,429)]),
 row('Bobber',[roll('wood',[996,911,851,775,681],37,61),wind(411,1826,250),pop(440,119,176,227)],[buzz(219,68,227),wood(518,129,189),pop(132,270,149,215)],[roll('wood',[564,577,601,610,625,650,670,710,775,840,930,1040],53,77),pluck(110,602),wind(2090,120,720,581),pop(113,560,292,822)],[pluck(165,355),pop(641,140,178)]),
 row('Tether',[steel(151,216),wind(1300,96,380),steel(311,141,268),steel(193,137,319)],[steel(127,332),buzz(45,93,344)],[roll('wind',[1430,1110,1370],414,506,0,.12),roll('steel',[117,146,98],414,452,233),roll('bass',[220,174,131],414,338,244,.37)],[steel(99,523),bass(157,51,314)]),
 row('Tilt',[steel(1180,154),beam(392,1175,104,28),wood(237,74,135)],[roll('beam',[294,392,494],108,113,0,2)],[roll('steel',[784,1175,988],73,187),roll('steel',[1568,784,988,1175],92,191,471),roll('steel',[1568,1976,1175,1568,2349],61,180,1105),roll('pop',[261,330,392,523,659,784],234,129,36,2.2)],[beam(880,1760,105),steel(1760,282,67)]),
 row('Fold',[dust(3210,1170,112),dust(1300,4200,146,83),wood(740,61,199)],[wind(411,3400,307),dust(3950,710,98,251)],[roll('dust',[1320,3220,1670,3460,1760,3910,1970],107,189,0,.48),wind(270,2410,716),wind(2450,390,741,687),reed(988,1319,301,923,.45)],[dust(4220,1020,123),dust(1740,3510,142,122)]),
 row('Dune',[dust(212,1510,278),roll('wood',[196,156,117],76,108,58)],[growl(47,81,333),wind(179,907,367)],[roll('dust',[423,730,1250,1900,2650],171,610,0,.22),roll('growl',[66,82,98,123,147],171,396,46,.54),wind(1410,199,571,931)],[dust(822,93,516),wood(145,225,74)]),
 row('Ember',[growl(134,52,387),bass(196,67,235),wind(150,1450,304),dust(2900,719,123,158,.54)],[growl(55,179,353),wind(248,3190,362)],[g('cry',340,721,423),g('cry',798,213,610,369),growl(151,84,502),roll('wind',[174,236,291],361,513,0,7),growl(142,58,716,803),dust(1910,233,663,817)],[growl(116,49,510),wind(1410,132,463)])
]
const bank=new Map(programs.map(([name,...parts])=>[name,parts]))
const sr=24000,T=Math.PI*2,sin=Math.sin
// Damped modes, inharmonic and harmonic respectively. Upper modes die first.
const partials={wood:[1,2.74,5.13],steel:[1,1.48,2.71,4.16],glass:[1,2.006,3.91],pluck:[1,2.004,3.012,4.032]}
function render(part,seed){
 const pcm=new Float32Array(24*Math.ceil(Math.max(...part.map(x=>x[3]+x[4]))+5))
 let random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 for(const [m,f,to,d,o,gain] of part){
  const N=d*24,off=o*24,modes=partials[m]
  let phase=0,lo=0,hi=0,jitter=0,filtered=0
  const soft=['wind','reed','growl','beam','buzz'].includes(m)
  for(let j=0;j<N;j++){
   const t=j/sr,q=j/N,r=random()
   jitter+=.009*(r-jitter)
   let freq=f+(to-f)*(m==='bass'?1-(1-q)**7:m==='pop'?1-(1-q)**3:q)
   if(m==='cry')freq*=1+.038*sin(289*t)+.105*sin(44*t)+jitter
   if(m==='growl')freq*=1+.13*sin(144*t)+1.6*jitter
   if(m==='reed')freq*=1+.013*sin(37*t)
   phase+=T*freq/sr
   let y=0
   if(modes){
    for(let k=0;k<modes.length;k++)if(f*modes[k]<10000)
     y+=sin(phase*modes[k])*Math.exp(-q*k*2)/(1+k*(m==='steel'?.47:m==='wood'?.65:1.7))
    if(m==='wood'||m==='pluck')y+=r*(m==='wood'?1.22:.42)*Math.exp(-j/65)
    if(m==='steel')y+=.36*sin(phase*1.022)*Math.exp(-q*2)+r*.51*Math.exp(-j/110)
   }else if(m==='dust'||m==='wind'){
    // Swept passband, with a slow irregular amplitude envelope for debris.
    const a=Math.min(.92,freq*.00021)
    lo+=a*.21*(r-lo);hi+=a*(r-hi)
    filtered+=Math.min(.89,a*.81)*((hi-lo)-filtered)
    y=filtered*1.55/Math.sqrt(a)*(m==='dust'?.38+Math.min(1,Math.abs(jitter)*9):1)
   }else if(m==='cry'){
    y=sin(phase+1.27*sin(.484*phase))+.32*sin(2.03*phase)+.23*r
   }else if(m==='growl'){
    const raw=Math.tanh(3*sin(phase)+1.4*sin(phase*2.03)+r*.9)
    lo+=.22*(raw-lo)
    y=(lo+.46*sin(phase*3.012)+.3*sin(phase*5.08))*(.66+.34*sin(188*t))
   }else if(m==='bit')y=Math.tanh(4*sin(phase)+1.3)
   else if(m==='buzz')y=Math.tanh(2.6*sin(phase+1.4*sin(phase*3.01)))*(.7+.3*sin(t*122))
   else if(m==='beam')y=sin(phase+1.73*(1-q)*sin(phase*2.01))
   else if(m==='reed')y=sin(phase)+.47*sin(phase*2.004)+.24*sin(phase*3.006)+.085*r
   else if(m==='bass'||m==='pop')y=sin(phase)+.33*sin(phase*2)+.16*sin(phase*3)+.32*r*Math.exp(-j/53)
   else throw Error(m)
   const env=soft?sin(Math.PI*q)**(m==='wind'?1.8:.61):Math.min(1,j/17)*(1-q)**(m==='glass'?1.6:2.6)
   pcm[j+off]+=gain*env*y
  }
 }
 // Match the loudest 50 ms, preserving gaps and tails. Limit isolated peaks.
 let sum=0,high=0
 for(let i=0;i<pcm.length;i++){
  sum+=pcm[i]**2-(i>=1200?pcm[i-1200]**2:0);high=Math.max(high,sum)
 }
 const noise=part.filter(([m])=>m==='wind'||m==='dust').length/part.length
 const scale=(.31-.075*noise)/Math.sqrt(high/1200)
 let body=0
 for(let i=0;i<pcm.length;i++){
  body+=.28*(pcm[i]-body)
  pcm[i]=Math.tanh((.74*pcm[i]+.26*body)*scale)
 }
 return pcm
}
const cache=new Map()
function clip(name,k){
 const key=name+k
 if(!cache.has(key)){
  if(cache.size>=32)cache.delete(cache.keys().next().value)
  cache.set(key,render(bank.get(name)[k],name.charCodeAt(0)*131+name.charCodeAt(1)+k*913))
 }
 return cache.get(key)
}
export function warmVoice(name,k){
 if(bank.has(name))clip(name,k)
}
// Reuse a short material accent for projectile / follow-through events.
// Keep the four principal gestures independent, including on a miss.
const cues={
 cast:[0,.50],ultimate:[1,.54],unleash:[2,.68],resolve:[3,.61],
 launch:[3,.34,1.34,.21],swing:[0,.24,1.29,.29],cut:[3,.37,1.45,.19],
 release:[3,.17,1.18,.18],shot:[3,.20,1.59,.16],moon:[0,.41],sting:[3,.37],
 rattle:[0,.23,1.45,.12],split:[3,.29,1.6,.18],wind:[0,.23,1.38,.17]
}
export function signature(e){
 if(!bank.has(e.name)||!Object.hasOwn(cues,e.kind))return
 const [k,vol,rate=1,cap=2]=cues[e.kind],src=clip(e.name,k)
 const speed=rate*(k===1||k===2?1:1+((e.n*17%13)-6)*.006)
 const size=Math.ceil(Math.min(cap*48000,src.length*2/speed)),L=new Float32Array(size),R=new Float32Array(size)
 // Temper high, sustained bells and give Foil a full swing (no cast event).
 const level=e.kind==='swing'&&e.name==='Foil'?.46:vol*(['Drift','Chime','Lucky','Tilt'].includes(e.name)?.79:1)
 const pan=Math.min(.54,Math.max(-.54,(e.x-450)/900))
 const l=level*Math.sqrt(.5-pan/2),r=level*Math.sqrt(.5+pan/2)
 for(let i=0;i<size;i++){
  const p=i*speed*.5,j=p|0,v=(src[j]+((src[j+1]||0)-src[j])*(p-j))*Math.min(1,(size-i)/360)
  L[i]=v*l;R[i]=v*r
  if(k===2){
   if(i>=3259)L[i]+=.19*R[i-3259]
   if(i>=4731)R[i]+=.17*L[i-4731]
  }
 }
 return [L,R]
}
