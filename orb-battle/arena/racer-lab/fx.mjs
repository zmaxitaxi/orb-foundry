const clamp=v=>Math.min(1,Math.max(0,v)),ink='#12101b'
const accents={
 'purple-sun':'#9230ef','blue-sun':'#028fc6','phase-two-sun':'#fa570a','phase-three-sun':'#f3aa04',
 'hydrogen-bomb':'#eda800','time-bomb':'#e64019','antimatter-bomb':'#df1774','reality-bomb':'#b3163d',
 professor:'#3264ad',roulette:'#e81293','black-hole':'#6038a5', 'x-squared':'#2776ce',
 prime:'#009476',breaker:'#e24a0a',tripler:'#3258bf',factorial:'#933dae',speed:'#de202a',orbital:'#1783cc',
 duplicator:'#dd3caa',fibonacci:'#d18b08',grower:'#56a122',slammy:'#7065da',trifecta:'#f28600',
 gravitator:'#743cd2',phi:'#bc8700',poison:'#4d9623',sticky:'#cc4189',piercer:'#5f728b',
 bouncer:'#ec2679',whirlwind:'#0492b8',lucas:'#128675'
}
export function finish(c,m,args,tick,secondsAfterFinish){
 const who=m.winner.raceTeamIndex??+m.winner.id.at(-1),s=clamp(secondsAfterFinish/.45),pulse=1+Math.sin(Math.PI*s)*.095
 const col=args[6]?.racer===args[who]?args[6].color:accents[args[who]]||'#f5a400'
 c.save()
 const open=1-(1-s)**4
 c.translate(540,960)
 c.fillStyle='#fff5e7';c.fillRect(-540,-99,1080,198)
 c.fillStyle=ink;c.beginPath();c.moveTo(-452,-84);c.lineTo(478,-84);c.lineTo(452,84);c.lineTo(-478,84);c.fill()
 for(let side of [-1,1]){
  c.save();c.scale(side,1)
  for(let k=0;k<3;k++){
   c.fillStyle=k===1?'#fff':col;c.fillRect(392+18*k+27*open,-63,10,126)
  }
  c.restore()
 }
 c.scale(pulse,pulse)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe263';c.font='76px Impact'
 c.fillText(args[4+who].toUpperCase()+' WINS!',0,-23,720)
 c.fillStyle='white';c.font='bold 32px Arial'
 const rival=m.fighters.find(p=>p.raceTeamIndex===1-who)||m.fighters[1-who],left=rival.raceLayerHealth.filter(h=>h>0).length
 c.fillText((tick/120).toFixed(2)+' s   /   '+(left===0?'BOTH CLEARED':'FINISH TIME'),0,47,700)
 c.restore()
}
