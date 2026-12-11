export type Gesture='Pointing'|'Pinch'|'Open Palm'|'Fist'|'Peace'|'Thumbs Up'|'Swipe Left'|'Swipe Right';
type Landmark={x:number;y:number;z?:number};
export function classifyHand(hand:Landmark[]):Gesture|null {
 if(hand.length<21)return null;
 const dist=(a:number,b:number)=>Math.hypot(hand[a].x-hand[b].x,hand[a].y-hand[b].y);
 const scale=dist(0,9);if(scale<.025)return null;
 const extended=[8,12,16,20].map(i=>dist(i,0)>dist(i-2,0)*1.18 && dist(i,0)>dist(i-3,0)*1.35);
 const folded=extended.every(v=>!v);
 // A raised thumb must be separated from the curled fingers, not merely above its joint.
 const thumbUp=folded&&hand[4].y<hand[3].y-scale*.18&&hand[4].y<hand[6].y-scale*.25&&dist(4,5)>scale*.65;
 if(thumbUp)return 'Thumbs Up';
 if(extended.every(Boolean))return 'Open Palm';
 if(extended[0]&&extended[1]&&!extended[2]&&!extended[3]&&dist(8,12)>scale*.25)return 'Peace';
 // Folded fists also bring thumb/index close: require the index to reach away from its knuckle.
 if(dist(4,8)<scale*.32&&dist(8,5)>scale*.5)return 'Pinch';
 if(extended[0])return 'Pointing';
 return folded?'Fist':null;
}
export const gestureLabels:Record<Gesture,string>={'Pointing':'Telunjuk · arahkan','Pinch':'Cubit · pilih','Open Palm':'Telapak terbuka · geser','Fist':'Kepalan · netral','Peace':'Dua jari V · tahan 1,2 detik','Thumbs Up':'Jempol · tahan 0,7 detik','Swipe Left':'Geser ke kiri','Swipe Right':'Geser ke kanan'};
export class GestureGate {
 private candidate:Gesture|null=null;private since=0;private fired=false;private lastFire=-Infinity;
 private anchor:{x:number;y:number;time:number}|null=null;
 reset(){this.candidate=null;this.since=0;this.fired=false;this.anchor=null;}
 update(g:Gesture|null,palm:{x:number;y:number},now:number):Gesture|null {
  if(!g){this.reset();return null;}
  if(g!==this.candidate){this.candidate=g;this.since=now;this.fired=false;this.anchor=g==='Open Palm'?{...palm,time:now}:null;}
  if(g==='Open Palm'){
   if(!this.anchor||now-this.anchor.time>850)this.anchor={...palm,time:now};
   const dx=palm.x-this.anchor.x,dy=palm.y-this.anchor.y;
   if(now-this.since>=120&&Math.abs(dx)>.14&&Math.abs(dx)>Math.abs(dy)*1.5&&now-this.lastFire>850){this.lastFire=now;this.anchor={...palm,time:now};return dx>0?'Swipe Right':'Swipe Left';}
   return null;
  }
  const hold=g==='Thumbs Up'?700:g==='Peace'?1200:220;
  if(g!=='Pointing'&&g!=='Fist'&&!this.fired&&now-this.since>=hold&&now-this.lastFire>=850){this.fired=true;this.lastFire=now;return g;}
  return null;
 }
}
