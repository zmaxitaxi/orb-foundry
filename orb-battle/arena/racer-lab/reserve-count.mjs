export const notes={
 sylvester:'The readout uses the previous term to show the next Sylvester product.',
 lucas:'Two prior Lucas terms add into the new value.',
 tetration:'The height of the base-two power tower advances on contact.',
 progressive:'A filling ring follows the actual interval until the damage step.',
 random:'The die tumbles on a roll and the readout shows the rolled damage.',
 'super-x-power':'A nested exponent appears with its evaluated value before the cap.',
 phi:'The golden ratio and its exponent follow the growing rounded damage.',
 integral:'The triangular sum uses the current bounce index.',
 quadratic:'The power of two matches Double and remains a reserve variant.',
 centy:'The rising percentage tracks the fraction of original wall strength.',
 infinity:'A fixed infinity mark replaces an unwieldy damage integer.',
 cubed:'The base of the cube updates on each powered bounce.',
 tripler:'Tripling shows the previous term and its product.',
 multiplier:'The decimal multiplier stays visible without whole-number rounding.',
 '100x':'The previous value is multiplied by one hundred until the cap.',
 miner:'The shovel charges a drill and hot chips erupt at its point of contact.'
}
export const reserveNumbers=Object.keys(notes).filter(id=>!['miner','random','progressive'].includes(id))
export function auxiliary(c,p,x,y,z,t,b){
 if(p.raceOrbId!=='miner'||!p.raceMinerAttached||p.raceLayerIndex>=4)return
 const floor=b.y+b.height*(.25+.1425*p.raceLayerIndex)
 const drilling=p.raceMinerState==='drill'
 const f=Math.min(1,drilling?p.raceMinerDrillProgress:p.raceMinerUpgradeProgress)
 c.save();c.beginPath();c.rect(b.x,b.y,b.width,floor-b.y);c.clip()
 c.lineCap='round';c.strokeStyle=drilling?'#ff8726':'#f1c451';c.lineWidth=z*.12
 c.beginPath();c.arc(x,y,z*1.15,-Math.PI/2,Math.PI*(f*2-.5));c.stroke()
 if(drilling)for(let j=0;j<8;j++){
  const a=(t*(2.8+f)+j*.618)%1,side=j%2?1:-1
  c.fillStyle=j%3?'#eb8424':'#814b2b'
  c.globalAlpha=1-a
  c.fillRect(x+side*z*(.5+1.55*a),floor-z*(.14+.7*Math.sin(a*Math.PI)),6,6)
 }
 c.restore()
}
