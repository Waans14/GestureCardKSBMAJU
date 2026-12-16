import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowRight,ArrowLeft,ChevronRight,Volume2,VolumeX,Maximize,Minimize,ScanLine,Hand,MousePointer2,Camera,CameraOff,Star,Trophy,X,Check,RotateCcw,Info,ShieldCheck,MoveHorizontal,Pointer,Grab,ThumbsUp,HelpCircle} from 'lucide-react';
import gsap from 'gsap';
import {Howl} from 'howler';
import Scene from './Scene';
import ServiceFace from './ServiceFace';
import CameraPanel from './CameraPanel';
import {answerAtPoint,DwellSelection,type Point} from './quizPointer';
import {services} from './data';
import {useHands,type Gesture} from './useHands';
import './fonts.css';
import './style.css';
function Victory({size=24,strokeWidth=1.5}:{size?:number;strokeWidth?:number}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 13 5 4a2 2 0 0 1 3.6-1.6L12 10l2.2-8a1.8 1.8 0 0 1 3.5.9L16 12h2a2 2 0 0 1 2 2v3a5 5 0 0 1-5 5h-3a5 5 0 0 1-4-2l-4-6a2 2 0 0 1 3-2l4 4"/><path d="M16 12v4m-4-4v3"/></svg>}
const gestures=[{icon:Hand,name:'Telapak terbuka',action:'Geser kiri / kanan'},{icon:Pointer,name:'Telunjuk',action:'Arahkan kursor'},{icon:Grab,name:'Cubit',action:'Ambil kartu'},{icon:Victory,name:'Dua jari V',action:'Tutup info · tahan 1,2 dtk'},{icon:ThumbsUp,name:'Jempol',action:'Tahan untuk konfirmasi'}];
function shuffleOptions(previous:number[]){
 const order=[...previous];
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [order[i],order[j]]=[order[j],order[i]];
 }
 if(order.every((value,i)=>value===previous[i])){
  [order[0],order[1]]=[order[1],order[0]];
 }
 return order;
}
function App(){
 const [orders,setOrders]=useState(()=>services.map(s=>s.options.map((_,i)=>i)));
 const [flipped,setFlipped]=useState(false);
 const [hoverAnswer,setHoverAnswer]=useState(-1),[dwellProgress,setDwellProgress]=useState(0); const dwell=useRef(new DwellSelection());
 const [active,setActive]=useState(0),[started,setStarted]=useState(false),[results,setResults]=useState<Record<number,boolean>>({}),[modal,setModal]=useState<'info'|'quiz'|'reward'|'finish'|'help'|'scores'|null>(null),[answer,setAnswer]=useState<number|null>(null),[sound,setSound]=useState(true),[full,setFull]=useState(false),[kiosk,setKiosk]=useState(false),[elapsed,setElapsed]=useState(0),[scores,setScores]=useState<{score:number;time:number;date:string}[]>(()=>{try{return JSON.parse(localStorage.getItem('ksb-scores')||'[]')}catch{return []}});
 const panel=useRef<HTMLDivElement>(null),soundRef=useRef<Howl|null>(null),pointer=useRef<{x:number;y:number}|null>(null);
 const hands=useHands(handleGesture);pointer.current=hands.cursor;
 const service=services[active]; const ServiceIcon=service.icon;
 useEffect(()=>{soundRef.current=new Howl({src:['/assets/chime.wav'],volume:.22});return()=>{soundRef.current?.unload();speechSynthesis.cancel();}},[]);
 useEffect(()=>{if(panel.current&&modal)gsap.fromTo(panel.current,{y:28,opacity:0,scale:.97},{y:0,opacity:1,scale:1,duration:.35,ease:'power3.out'});},[modal]);
 useEffect(()=>{if(!started||modal==='finish')return;const id=setInterval(()=>setElapsed(t=>t+1),1000);return()=>clearInterval(id)},[started,modal]);
 useEffect(()=>{if(modal==='info'&&sound&&'speechSynthesis' in window){const speech=new SpeechSynthesisUtterance(`${service.title}. ${service.tagline} ${service.info} Tujuan: ${service.goal}`);speech.lang='id-ID';speech.rate=.95;speechSynthesis.speak(speech);}return()=>speechSynthesis.cancel();},[modal,active,sound]);
 useEffect(()=>{if(!kiosk||modal!=='finish')return;const id=setTimeout(reset,25000);return()=>clearTimeout(id)},[kiosk,modal]);
 useEffect(()=>{const onFull=()=>setFull(!!document.fullscreenElement);document.addEventListener('fullscreenchange',onFull);return()=>document.removeEventListener('fullscreenchange',onFull)},[]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setModal(null);if(!modal&&e.key==='ArrowRight')move(1);if(!modal&&e.key==='ArrowLeft')move(-1);};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[modal]);
 useEffect(()=>{if(!modal)return;const prior=document.activeElement as HTMLElement;const first=panel.current?.querySelector<HTMLElement>('button');first?.focus();const trap=(e:KeyboardEvent)=>{if(e.key!=='Tab')return;const els=Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input')||[]);const first=els[0],last=els.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}};document.addEventListener('keydown',trap);return()=>{document.removeEventListener('keydown',trap);prior?.focus()}},[modal]);
 const done=Object.keys(results).map(Number);
 const stars=done.filter(i=>results[i]).length;
 const recorded=useRef(false);
 function showChallenge(){
  setAnswer(null);
  setModal(done.includes(active)?'reward':'quiz');
 }
 function ping(){if(sound)soundRef.current?.play()}
 function move(d:number){setActive(a=>(a+d+7)%7);ping()}
 function open(i=active){setFlipped(false);setStarted(true);setActive(i);setAnswer(null);setModal('info');ping()}
 function reset(){setOrders(orders.map(shuffleOptions));setResults({});recorded.current=false;setActive(0);setStarted(false);setElapsed(0);setModal(null);setAnswer(null)}
 function confirm(){
  if(answer===null || done.includes(active))return;
  const correct=orders[active][answer]===service.answer;
  if(correct)ping();
  setResults(previous=>({...previous,[active]:correct}));
  setModal('reward');
 }
 function finish(){
  const nextCard=services.findIndex((_,i)=>!done.includes(i));
  if(nextCard!==-1){setActive(nextCard);setModal(null);return}
  if(!recorded.current){
   const entry={score:stars,time:elapsed,date:new Date().toLocaleDateString('id-ID')};
   const next=[...scores,entry].sort((a,b)=>b.score-a.score||a.time-b.time).slice(0,5);
   recorded.current=true;
   setScores(next);
   try{localStorage.setItem('ksb-scores',JSON.stringify(next))}catch{}
  }
  setModal('finish');
 }
 function answerTarget(p:Point|null){if(!p)return -1;const overlay=document.elementFromPoint(p.x,p.y);if(overlay?.closest('.floating-camera'))return -1;return answerAtPoint(p,Array.from(panel.current?.querySelectorAll<HTMLButtonElement>('[data-answer]')||[]).map(el=>el.getBoundingClientRect()));}
 useEffect(()=>{if(modal!=='quiz'||hands.gesture!=='Pointing'||!hands.cursor){dwell.current.reset();setHoverAnswer(-1);setDwellProgress(0);return;}const target=answerTarget(hands.cursor);const result=dwell.current.update(target,performance.now());setHoverAnswer(target);setDwellProgress(result.progress);if(result.select){setAnswer(target);}},[modal,hands.gesture,hands.cursor]);
 function handleGesture(g:Gesture,p:Point|null){
  if(g==='Fist'||g==='Open Palm')return;
  // Closing gestures are deliberately disabled during the quiz.
  if(g==='Peace'){if(modal==='info')setModal(null);return;}
  if(g==='Swipe Left'&&!modal){move(1);return}if(g==='Swipe Right'&&!modal){move(-1);return}
  if(g==='Thumbs Up'){if(modal==='quiz')confirm();else if(modal==='info'){showChallenge()}else if(modal==='reward')finish();else if(!modal)open();return;}
  if(g==='Pinch'){
   if(modal==='quiz'){const target=answerTarget(p);if(target>=0){setAnswer(target);}return;}
   const target=p?document.elementFromPoint(p.x,p.y)?.closest('button'):null;
   // Closing a dialog always requires the deliberate V gesture or an actual click.
   if(target instanceof HTMLButtonElement&&target.getAttribute('aria-label')!=='Tutup'&&!target.closest('.floating-camera'))target.click();else if(!modal&&!target)open();
  }
 }
 async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
 return <div className="app" style={{'--service-color':service.color} as React.CSSProperties}>
 <header><a className="brand" href="/" aria-label="KSB Maju beranda"><span className="brand-mark"><Hand size={26}/></span><span>KSB<span className="gold"> MAJU</span><small>GESTURE CARD EXPERIENCE</small></span></a><nav><span className="live-dot"/> INTERAKTIF. EDUKATIF. TANPA SENTUH.</nav><div className="header-actions"><button className="icon-btn" aria-label={sound?'Matikan suara':'Aktifkan suara'} onClick={()=>setSound(!sound)}>{sound?<Volume2 size={19}/>:<VolumeX size={19}/>}</button><button className="icon-btn" aria-label="Layar penuh" onClick={fullscreen}>{full?<Minimize size={19}/>:<Maximize size={19}/>}</button><button className="help-btn" onClick={()=>setModal('help')}><HelpCircle size={17}/> Panduan</button></div></header>
 <main><div className="intro"><div className="eyebrow"><span/> SATU KARTU, BANYAK KEMUNGKINAN</div><h1>Layanan dalam <em>genggaman.</em></h1><p>Gerakkan tangan. Temukan manfaat. Jadilah bagian dari KSB Maju.</p></div>
 <div className="dashboard"><div className="experience-label"><span className="tiny-line"/> JELAJAHI 7 LAYANAN</div><div className="progress-area"><span>Perjalanan Anda</span><div className="segments">{services.map((_,i)=><i key={i} className={done.includes(i)?'filled':''}/>)}</div><b>{stars}<span> / 7</span></b><Star size={15} className="gold"/></div></div>
 <section className="playground" aria-label="Carousel kartu layanan"><div className="orb one"/><div className="orb two"/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="stage-caption"><span className="live-dot"/> {started?'EKSPLORASI DIMULAI':'PENGALAMAN BARU, DI UJUNG JARI'}</div><div className="scene"><Scene active={active} onSelect={i=>i===active?open(i):setActive(i)}/></div><button className="carousel-arrow prev" aria-label="Kartu sebelumnya" onClick={()=>move(-1)}><ArrowLeft size={20}/></button><button className="carousel-arrow next" aria-label="Kartu selanjutnya" onClick={()=>move(1)}><ArrowRight size={20}/></button>
 <div className="card-label"><span className="card-number">0{active+1} <span>/ 07</span></span><h2><ServiceIcon size={24}/>{service.title} {done.includes(active)&&<Check size={18}/>}</h2><p>{service.tagline}</p><button className="primary" onClick={()=>open()}><Grab size={18}/>{started?'Buka kartu layanan':'Mulai eksplorasi'}<ArrowRight size={17}/></button><span className="interaction-hint">Telapak terbuka: geser · Cubit: ambil · Jempol: konfirmasi</span></div>
 <div className="side-note"><div className="spark-icon">✧</div><p>Tujuh penemuan.<br/>Satu langkah lebih maju.</p></div>

 </section>
 <div className="carousel-dots" aria-label="Pilih layanan">{services.map((_,i)=><button key={i} aria-label={`Pilih layanan ${i+1}`} aria-current={active===i} className={`${active===i?'selected':''} ${done.includes(i)?'completed':''}`} onClick={()=>setActive(i)}>{done.includes(i)?<Check size={10}/>:<span/>}</button>)}</div>
 <section className="gesture-guide"><div className="guide-title"><span className="eyebrow">SEMUA DIMULAI DARI TANGAN</span><h3>Gerakan kecil.<br/>Pengalaman baru.</h3></div>{gestures.map(({icon:Icon,name,action},i)=><div className="gesture-item" key={name}><span className="gesture-icon"><Icon size={25} strokeWidth={1.4}/><small>0{i+1}</small></span><strong>{name}</strong><span>{action}</span></div>)}</section>
 <footer><span><ShieldCheck size={14}/> Pemrosesan kamera lokal. Video tidak disimpan.</span><span className="placeholder"><Info size={13}/> Manfaat layanan mengikuti ketentuan program.</span><button onClick={()=>setModal('scores')}><Trophy size={14}/> Papan pencapaian</button></footer>
 </main>
 <CameraPanel {...hands}/>
 {hands.cursor&&<div className={`hand-cursor ${hands.gesture==='Pinch'?'pinching':''}`} style={{left:hands.cursor.x,top:hands.cursor.y}}><span/></div>}
 {modal&&<div className="modal-backdrop" onClick={()=>{if(modal!=='quiz')setModal(null)}}><div ref={panel} role="dialog" aria-modal="true" aria-label={modal==='quiz'?'Tantangan layanan':'Informasi permainan'} className="modal" onClick={e=>e.stopPropagation()}><button className="close icon-btn" onClick={()=>setModal(null)} aria-label="Tutup"><X size={20}/></button>
 {modal==='info'&&<><div className="modal-card-art"><button className={`flip-card ${flipped?'flipped':''}`} aria-label="Balik kartu" onClick={()=>setFlipped(!flipped)}><span className="flip-front"><ServiceFace index={active}/></span><span className="flip-back"><small>LAYANAN 0{active+1}</small><ServiceIcon size={32}/><strong>{service.topic}</strong><span>{service.tagline}</span></span></button><small className="flip-hint">Klik atau cubit untuk membalik kartu</small></div><span className="eyebrow">LAYANAN 0{active+1} · KARTU KSB MAJU</span><h2 className="service-title"><ServiceIcon size={28}/>{service.title}</h2><p className="service-tagline">{service.tagline}</p><p>{service.info}</p><div className="notice"><ServiceIcon size={22}/><span><strong>Tujuan program</strong><br/>{service.goal}</span></div><button className="primary wide" onClick={()=>{showChallenge()}}>{done.includes(active)?'Lihat penilaian':'Mulai tantangan'} <ArrowRight size={17}/></button></>}
 {modal==='quiz'&&<><span className="modal-symbol"><Star size={30}/></span><span className="eyebrow">TANTANGAN 0{active+1} · RAIH SATU BINTANG</span><h2>{service.question}</h2><p>Arahkan telunjuk ke jawaban selama 0,65 detik atau cubit untuk memilih. Setelah terpilih, tahan jempol 0,7 detik untuk konfirmasi. Gesture tutup dinonaktifkan selama kuis.</p><div className="answers">{orders[active].map((option,i)=><button data-answer={i} aria-pressed={answer===i} className={`${answer===i?'chosen':''} ${hoverAnswer===i?'gesture-hover':''}`} style={{'--dwell':`${hoverAnswer===i?dwellProgress*100:0}%`} as React.CSSProperties} key={option} onClick={()=>{setAnswer(i)}}><span>{String.fromCharCode(65+i)}</span>{service.options[option]}{answer===i&&<Check size={17}/>}</button>)}</div><button className="primary wide" disabled={answer===null} onClick={confirm}><ThumbsUp size={18}/>Konfirmasi jawaban</button><button className="text-btn" onClick={()=>setModal('info')}>Baca kembali informasi</button></>}
 {modal==='reward'&&<div className="celebration"><div className="big-star">{results[active]?'★':'☆'}</div><span className="eyebrow">PENGETAHUAN BARU, LANGKAH BARU</span><h2>{results[active]?'Jawaban Anda tepat!':'Jawaban belum tepat'}</h2><p>{results[active]?'Anda mendapat 1 bintang.':'Anda mendapat 0 bintang.'}<br/>Anda telah mengumpulkan {stars} dari 7 bintang.</p><div className="reward-stars">{services.map((_,i)=><Star key={i} size={27} fill={results[i]?'currentColor':'none'}/>)}</div><button className="primary wide" onClick={finish}>{done.length===7?'Lihat penghargaan':'Jelajahi kartu berikutnya'}<ArrowRight size={18}/></button></div>}
 {modal==='finish'&&<div className="celebration"><span className="modal-symbol"><Trophy size={44}/></span><span className="eyebrow">KSB MAJU · PENGHARGAAN VIRTUAL</span><h2>Penjelajah KSB Maju</h2><p>Selamat! Anda menyelesaikan tujuh tantangan.<br/>Terus belajar, terus bergerak maju.</p><div className="finish-stat"><b>{stars} / 7<small>BINTANG</small></b><b>{Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,'0')}<small>WAKTU BERMAIN</small></b></div><button className="primary wide" onClick={reset}><RotateCcw size={17}/>Main lagi</button>{kiosk&&<p className="muted">Kembali ke awal secara otomatis setelah 25 detik.</p>}</div>}
 {modal==='help'&&<><span className="modal-symbol"><Hand size={32}/></span><span className="eyebrow">PANDUAN BERMAIN</span><h2>Satu gerakan, satu penemuan.</h2><p>Aktifkan kamera, beri izin akses, lalu posisikan satu tangan di tempat yang cukup terang. Tahan gesture sejenak agar terbaca.</p><ul className="help-list"><li><Hand/> Buka telapak, lalu geser ke kiri / kanan untuk berpindah satu kartu. Telapak diam tidak memilih kartu.</li><li><Pointer/> Arahkan telunjuk ke tombol, lalu cubit untuk memilih.</li><li><ThumbsUp/> Tunjuk jawaban selama 0,65 detik atau cubit untuk memilih, lalu tahan jempol ke atas 0,7 detik untuk konfirmasi. Jempol juga membuka kartu dan melanjutkan tantangan. Turunkan jempol sebelum mengulang.</li><li><Victory/> Tahan dua jari membentuk V selama 1,2 detik untuk menutup informasi. Kepalan tidak melakukan tindakan. Saat kuis, gesture tutup dinonaktifkan; gunakan tombol × jika ingin keluar.</li><li><MousePointer2/> Mouse / sentuh juga tersedia. Tombol ← → menggeser kartu, Esc menutup dialog.</li></ul><label className="kiosk"><input type="checkbox" checked={kiosk} onChange={e=>setKiosk(e.target.checked)}/> Mode kiosk: kembali ke awal 25 detik setelah selesai</label><button className="primary wide" onClick={()=>setModal(null)}>Siap menjelajah<ArrowRight size={17}/></button></>}
 {modal==='scores'&&<><span className="modal-symbol"><Trophy size={32}/></span><span className="eyebrow">PAPAN PENCAPAIAN</span><h2>Para penjelajah terbaik.</h2><p>Lima skor tertinggi di browser ini. Jika skor sama, waktu tercepat menang.</p>{scores.length?scores.map((s,i)=><div className="score-row" key={i}><b>0{i+1}</b><span>Penjelajah {i+1}<small>{s.date}</small></span><span>★ {s.score}/7</span><b>{Math.floor(s.time/60)}:{String(s.time%60).padStart(2,'0')}</b></div>):<div className="notice">Belum ada pencapaian. Selesaikan tujuh kartu untuk menjadi penjelajah pertama!</div>}<button className="primary wide" onClick={()=>setModal(null)}>Kembali bermain<ArrowRight size={17}/></button></>}
 </div></div>}
 </div>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
