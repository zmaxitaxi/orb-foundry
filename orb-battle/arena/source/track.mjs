// Store arc length rather than frame count. Cars maintain their spacing
// through banks, hit stop, slow effects and acceleration.
const {hypot,atan2}=Math
export function layTrack(p){
 const route=p.track??=[]
 const a=route.at(-1),d=a?hypot(p.x-a.x,p.y-a.y):0
 if(a&&d<26&&p.bank===p.trackTick)return
 const at=(a?.at||0)+d
 route.push({x:p.x,y:p.y,at})
 p.trackTick=p.bank
 while(route.length>2&&route[1].at<at-940)route.shift()
}
export function onRail(route,at){
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i]
  if(at>b.at||at<a.at)continue
  const k=(at-a.at)/(b.at-a.at||1)
  return {x:a.x+k*(b.x-a.x),y:a.y+k*(b.y-a.y),angle:atan2(b.y-a.y,b.x-a.x)}
 }
}
