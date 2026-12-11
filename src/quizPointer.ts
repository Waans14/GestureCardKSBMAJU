export type Point={x:number;y:number};
export function answerAtPoint(point:Point,rects:{left:number;right:number;top:number;bottom:number}[]){
 return rects.findIndex(r=>point.x>=r.left-12&&point.x<=r.right+12&&point.y>=r.top-5&&point.y<=r.bottom+5);
}
export class DwellSelection {
 private target=-1;private since=0;private fired=false;
 reset(){this.target=-1;this.since=0;this.fired=false;}
 update(target:number,now:number){if(target<0){this.reset();return {progress:0,select:false};}if(target!==this.target){this.target=target;this.since=now;this.fired=false;}const progress=Math.min(1,(now-this.since)/650);const select=progress===1&&!this.fired;if(select)this.fired=true;return {progress,select};}
}
