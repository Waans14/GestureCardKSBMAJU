import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import {useServiceTexture} from './useServiceTexture';
import {services} from './data';
function Card({index,active,onSelect}:{index:number;active:number;onSelect:(i:number)=>void}) {
 const group=useRef<THREE.Group>(null); const texture=useServiceTexture(index);
 let offset=(index-active+7)%7; if(offset>3) offset-=7;
 useFrame(({clock},delta)=>{ if(!group.current)return; const g=group.current; const a=1-Math.exp(-delta*6); g.position.lerp(new THREE.Vector3(offset*2.28, Math.sin(clock.elapsedTime*.8+index)*.07-Math.abs(offset)*.16, -Math.abs(offset)*1.65),a); g.rotation.y=THREE.MathUtils.lerp(g.rotation.y,-offset*.22,a); g.rotation.z=THREE.MathUtils.lerp(g.rotation.z,-offset*.035,a); const s=offset===0?1.12:.95; g.scale.lerp(new THREE.Vector3(s,s,s),a); });
 return <group ref={group} onClick={e=>{e.stopPropagation();onSelect(index)}} onPointerOver={()=>document.body.style.cursor='pointer'} onPointerOut={()=>document.body.style.cursor='auto'}><RoundedBox args={[3.5,2.22,.055]} radius={.09} smoothness={4}><meshStandardMaterial color={services[index].color} metalness={.65} roughness={.3}/></RoundedBox><mesh position={[0,0,.035]}><planeGeometry args={[3.45,2.18]}/><meshBasicMaterial map={texture} transparent opacity={offset===0?1:.88}/></mesh></group>
}
export default function Scene({active,onSelect}:{active:number;onSelect:(i:number)=>void}){return <Canvas camera={{position:[0,.2,7.4],fov:33}} dpr={[1,1.8]} gl={{alpha:true,antialias:true}}><ambientLight intensity={1.5}/><pointLight position={[0,4,5]} intensity={40} color="#e7c584"/><Suspense fallback={null}>{Array.from({length:7},(_,i)=><Card key={i} index={i} active={active} onSelect={onSelect}/>)}</Suspense><Sparkles count={55} size={1.6} scale={[18,7,5]} speed={.2} color="#d7bd83"/></Canvas>}
