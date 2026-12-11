import {test,expect} from '@playwright/test';
import {GestureGate,classifyHand} from '../src/gestures';
test('open palm moves once per sweep; pointing, still palm and vertical motion never slide',()=>{
 const gate=new GestureGate();
 expect(gate.update('Open Palm',{x:.5,y:.4},0)).toBeNull();
 expect(gate.update('Open Palm',{x:.5,y:.4},400)).toBeNull();
 expect(gate.update('Open Palm',{x:.7,y:.4},550)).toBe('Swipe Right');
 expect(gate.update('Open Palm',{x:.9,y:.4},600)).toBeNull();
 gate.reset();expect(gate.update('Pointing',{x:.1,y:.4},2000)).toBeNull();expect(gate.update('Pointing',{x:.8,y:.4},2300)).toBeNull();
 gate.reset();gate.update('Open Palm',{x:.5,y:.2},4000);expect(gate.update('Open Palm',{x:.6,y:.7},4400)).toBeNull();
 gate.reset();gate.update('Open Palm',{x:.7,y:.4},5000);expect(gate.update('Open Palm',{x:.4,y:.4},5300)).toBe('Swipe Left');
});
test('thumb confirmation holds for 700ms, fires once, and can rearm after release',()=>{
 const gate=new GestureGate(),p={x:.5,y:.5};
 expect(gate.update('Thumbs Up',p,0)).toBeNull();expect(gate.update('Thumbs Up',p,699)).toBeNull();expect(gate.update('Thumbs Up',p,700)).toBe('Thumbs Up');expect(gate.update('Thumbs Up',p,2200)).toBeNull();
 gate.update('Pointing',p,2300);gate.update('Thumbs Up',p,2500);expect(gate.update('Thumbs Up',p,3200)).toBe('Thumbs Up');
});
test('cooldown does not permanently discard the next held gesture',()=>{
 const gate=new GestureGate(),p={x:.5,y:.5};gate.update('Pinch',p,0);expect(gate.update('Pinch',p,250)).toBe('Pinch');gate.update('Thumbs Up',p,300);expect(gate.update('Thumbs Up',p,1000)).toBeNull();expect(gate.update('Thumbs Up',p,1100)).toBe('Thumbs Up');
});
test('folded fist is not a pinch; raised thumb is recognized',()=>{
 const hand=Array.from({length:21},()=>({x:.5,y:.6}));hand[0]={x:.5,y:.9};hand[9]={x:.5,y:.6};
 for(const base of [5,9,13,17]){hand[base]={x:.5+(base-9)*.007,y:.6};hand[base+1]={x:hand[base].x,y:.55};hand[base+3]={x:hand[base].x,y:.7};}
 hand[4]={x:.5,y:.7};hand[3]={x:.5,y:.65};expect(classifyHand(hand)).toBe('Fist');hand[4]={x:.32,y:.35};hand[3]={x:.32,y:.55};expect(classifyHand(hand)).toBe('Thumbs Up');
});
test('fists never fire and V closing requires a deliberate 1.2 second hold',()=>{
 const gate=new GestureGate(),p={x:.5,y:.5};gate.update('Fist',p,0);expect(gate.update('Fist',p,2000)).toBeNull();gate.update('Peace',p,2200);expect(gate.update('Peace',p,3399)).toBeNull();expect(gate.update('Peace',p,3400)).toBe('Peace');expect(gate.update('Peace',p,5000)).toBeNull();
});
