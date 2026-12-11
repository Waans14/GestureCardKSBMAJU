import {useEffect,useMemo} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {useTexture} from '@react-three/drei';
import * as THREE from 'three';
import {services} from './data';
export function useServiceTexture(index:number){
 const original=useTexture('/assets/card-1.png');const s=services[index];
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=630;const ctx=canvas.getContext('2d')!;
  const gradient=ctx.createLinearGradient(0,0,1000,630);gradient.addColorStop(0,s.color);gradient.addColorStop(1,'#102334');ctx.fillStyle=gradient;ctx.fillRect(0,0,1000,630);
  ctx.strokeStyle='#ffffff30';ctx.lineWidth=2;ctx.beginPath();ctx.arc(940,40,240,0,Math.PI*2);ctx.stroke();ctx.strokeRect(12,12,976,606);
  ctx.fillStyle='#ffffffcc';ctx.font='500 23px sans-serif';ctx.fillText('KARTU KSB MAJU',60,70);ctx.textAlign='right';ctx.fillText(`0${index+1} / 07`,940,70);ctx.textAlign='left';
  ctx.fillStyle='#ffffff18';ctx.beginPath();ctx.roundRect(60,125,210,210,42);ctx.fill();
  ctx.save();ctx.translate(725,230);ctx.rotate(-.12);ctx.shadowColor='#00152990';ctx.shadowBlur=25;ctx.drawImage(original.image as CanvasImageSource,-185,-117,370,234);ctx.restore();
  ctx.fillStyle='#ffffffb0';ctx.font='20px sans-serif';ctx.fillText('KSB MAJU',60,407);ctx.fillStyle='white';ctx.font='bold 70px sans-serif';ctx.fillText(s.topic,56,490);ctx.fillStyle='#ffffffd0';ctx.font='23px sans-serif';ctx.fillText(s.tagline,60,550);
  const result=new THREE.CanvasTexture(canvas);result.colorSpace=THREE.SRGBColorSpace;return result;
 },[original,s,index]);
 useEffect(()=>{let cancelled=false;const Icon=s.icon;const icon=new Image();icon.onload=()=>{if(cancelled)return;const canvas=texture.image as HTMLCanvasElement;canvas.getContext('2d')!.drawImage(icon,95,160,140,140);texture.needsUpdate=true;};icon.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderToStaticMarkup(<Icon size={140} color="white" strokeWidth={1.5}/>))}`;return()=>{cancelled=true;};},[texture,s]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return texture;
}
