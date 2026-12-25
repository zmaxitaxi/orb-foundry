import {reap,spatulaDamage,flipVelocity,tetherLinks} from './growth.mjs'
// Adjust the grip-space pose before building collision edges. Art consumes this same pose.
const {min,max,sin,cos,hypot}=Math
export const sunExtension=()=>28
export function windup(p,w,motor){
 const hits=p.bladeHits||0
 switch(p.name){
  case 'Lance':
   w.length+=36*w.kick
   break
  case 'Knuckle':{
   const combo=p.chain||0
   w.length+=combo*12
   w.d+=combo
   p.stat='Combo '+combo
   break
  }
  case 'Thud':{
   const mass=p.weight||0
   w.d+=mass*2
   w.length+=16
   p.stat='Mass +'+mass
   return w.active?12+mass:3.8
  }
  case 'Slice':
   w.d+=w.kick>.76?8:0
   p.stat='Snips '+(p.snips||0)
   return w.kick>.76?13:5.8
  case 'Tether':{
   const links=tetherLinks(p)
   w.length+=links*17
   p.stat='Links '+(links+1)
   return 5+links*.45
  }
  case 'Dusk':
   w.length+=32
   p.stat='Harvest '+p.stolen
   return w.active?11:4.9
  case 'Zenith':
   if(w.age>=44&&w.age<88){w.length+=sunExtension(p);return 14}
   return w.active?9:4.2
  case 'Butter':
   w.d=spatulaDamage(p)
   w.length+=64
   p.stat='Flips '+hits
   break
  case 'Mason':
   w.d+=min(5,p.banks%6)
   p.stat='Bricks '+(p.bricks||0)
   break
  case 'Doodle':
   w.length+=40
   p.stat='Lines '+hits
   break
 }
 return motor
}
export function followThrough(s,p,t,point,tools){
 const {heal,zone,stroke,xy,emit}=tools
 p.bladeHits=(p.bladeHits||0)+1
 const n=s.n
 switch(p.name){
  case 'Knuckle':
   p.chain=n-(p.lastJab??-300)<165?(p.chain||0)+1:1
   p.lastJab=n
   p.next=min(p.next,n+max(28,82-12*p.chain))
   break
  case 'Thud':
   t.vy=max(890,Math.abs(t.vy))+(p.weight||0)*72
   p.weight=0
   emit(s,p,'slam',point,3)
   break
  case 'Slice':
   if(p.arm.kick>.76){p.snips=(p.snips||0)+1;t.silence=max(t.silence,n+36)}
   break
  case 'Tether':{
   const a=Math.atan2(p.y-t.y,p.x-t.x)
   t.vx=cos(a)*810;t.vy=sin(a)*810
   break
  }
  case 'Dusk':
   if(p.bladeHits%3===0)heal(s,p,reap(p))
   break
  case 'Zenith':
   if(p.arm.age<44){p.spin=-p.spin;p.omega=p.spin*14}
   break
  case 'Butter':
   t.vy=-flipVelocity
   t.vx*=.42
   p.vy+=350
   break
  case 'Mason':{
   const pos={x:min(853,max(47,p.x)),y:min(853,max(47,p.y))}
   zone(s,p,pos,'brick',43,6,.22,2.3,'',{once:true})
   p.bricks=(p.bricks||0)+1
   break
  }
  case 'Doodle':
   if(p.mark&&hypot(point.x-p.mark.x,point.y-p.mark.y)>100)
    stroke(s,p,[p.mark,xy(point)],'thread',6,.18,1.15,8,'web')
   p.mark=xy(point)
   break
 }
}
