import { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import {classifyHand,GestureGate,gestureLabels,type Gesture} from './gestures';
export type {Gesture} from './gestures';
export function useHands(onGesture:(g:Gesture,point:{x:number;y:number}|null)=>void){
 const video=useRef<HTMLVideoElement>(null),callback=useRef(onGesture);callback.current=onGesture;
 const [enabled,setEnabled]=useState(false),[status,setStatus]=useState('Kamera belum aktif'),[gesture,setGesture]=useState<Gesture|null>(null),[cursor,setCursor]=useState<{x:number;y:number}|null>(null);
 useEffect(()=>{
  if(!enabled)return;
  let cancelled=false,stream:MediaStream|undefined,model:HandLandmarker|undefined,frame=0,lastTime=-1;
  let smoothed:{x:number;y:number}|null=null;const gate=new GestureGate();
  const stop=()=>{stream?.getTracks().forEach(t=>t.stop());model?.close();model=undefined;};
  const fail=(error:unknown)=>{if(cancelled)return;stop();setStatus(error instanceof DOMException&&error.name==='NotAllowedError'?'Izin kamera ditolak. Gunakan mouse atau coba lagi.':'Kamera/model tidak tersedia. Gunakan mouse atau coba lagi.');setEnabled(false);};
  const loop=()=>{
   if(cancelled)return;
   try{const v=video.current,now=performance.now();
    if(v&&v.readyState>=2&&v.currentTime!==lastTime&&model){
     lastTime=v.currentTime;const hand=model.detectForVideo(v,now).landmarks[0];
     if(hand){const g=classifyHand(hand);setGesture(g);setStatus(g==='Thumbs Up'?'Tahan jempol untuk konfirmasi':g==='Open Palm'?'Geser telapak ke kiri atau kanan':'Tangan terdeteksi');
      // Freeze the cursor while pinching; closing the fingers should not move the target.
      if((g==='Pointing'||g==='Open Palm')||!smoothed){const x=Math.max(0,Math.min(1,(1-hand[8].x-.12)/.76))*innerWidth,y=Math.max(0,Math.min(1,(hand[8].y-.1)/.75))*innerHeight;smoothed=smoothed?{x:smoothed.x+(x-smoothed.x)*.4,y:smoothed.y+(y-smoothed.y)*.4}:{x,y};}
      setCursor({...smoothed!});const event=gate.update(g,{x:1-hand[9].x,y:hand[9].y},now);if(event)callback.current(event,smoothed);
     }else{gate.reset();smoothed=null;setCursor(null);setGesture(null);setStatus('Tunjukkan tangan Anda');}
    }frame=requestAnimationFrame(loop);
   }catch(error){fail(error);}
  };
  async function init(){try{
   setStatus('Menyiapkan kamera…');stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,facingMode:'user'},audio:false});
   if(cancelled){stop();return;}if(video.current){video.current.srcObject=stream;await video.current.play();}
   const vision=await FilesetResolver.forVisionTasks('/wasm');
   if(cancelled){stop();return;}
   model=await HandLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:'/models/hand_landmarker.task'},runningMode:'VIDEO',numHands:1});
   if(cancelled){stop();return;}setStatus('Tunjukkan tangan Anda');loop();
  }catch(error){fail(error);}}
  void init();return()=>{cancelled=true;cancelAnimationFrame(frame);stop();setCursor(null);setGesture(null);};
 },[enabled]);
 return {video,enabled,setEnabled,status,gesture,gestureLabel:gesture?gestureLabels[gesture]:'',cursor};
}
