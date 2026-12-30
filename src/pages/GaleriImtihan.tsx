import { useState, useEffect, useRef } from 'react'

const photos = [
  [2,'Para penerima penghargaan bersama keluarga di panggung Imtihan'],
  [8,'Santri membaca Al-Qur’an di hadapan penguji'],
  [6,'Penguji menyimak bacaan santri'],
  [7,'Peserta ujian membaca dengan mikrofon'],
  [1,'Penyerahan piagam dan piala'],
  [3,'Santri berpeci menerima piagam dan piala'],
  [4,'Santri berkerudung biru muda menunjukkan piagam dan piala'],
  [5,'Santri berkalung medali berfoto bersama pendamping'],
] as const
const image = (n:number,large=false) => `/media/imtihan-8/${large?'besar':'pratinjau'}/imtihan-0${n}.webp`
const css = `
#galeri-imtihan{background:#071b18;color:#f8f4e6;padding:clamp(36px,6vw,88px) 5%;scroll-margin-top:80px;font:16px/1.5 system-ui,sans-serif;--g:#ebce88}
#galeri-imtihan *{box-sizing:border-box}
#galeri-imtihan .wrap8{max-width:1110px;margin:auto}
#galeri-imtihan .tag8{font-size:11px;font-weight:700;color:var(--g);letter-spacing:.2em;text-transform:uppercase}
#galeri-imtihan h2{font:normal clamp(32px,4.6vw,58px)/1.12 Georgia,serif;letter-spacing:-.035em;margin:12px 0 28px;color:inherit}
#galeri-imtihan button{background:none;border:0;color:inherit;cursor:pointer;padding:0;font:inherit;display:grid;place-items:center;touch-action:manipulation}
#galeri-imtihan button:focus-visible{outline:3px solid white;outline-offset:3px}
#galeri-imtihan .layout8{display:grid;grid-template-columns:1.55fr 1fr;align-items:center;gap:4%}
#galeri-imtihan .stage8{width:100%;aspect-ratio:4/3;position:relative;overflow:hidden;border-radius:16px;background:#03110f}
#galeri-imtihan img{display:block;width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
#galeri-imtihan .grid8{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
#galeri-imtihan .grid8 button{position:relative;aspect-ratio:1.85;border-radius:9px;overflow:hidden;opacity:.8}
#galeri-imtihan .grid8 img{object-fit:cover;object-position:50% 38%}
#galeri-imtihan .grid8 button:is(:hover,[aria-current=true]){opacity:1;outline:2px solid var(--g);outline-offset:2px}
#galeri-imtihan .bar8{display:flex;align-items:center;gap:8px;margin-top:14px;color:var(--g);font-variant-numeric:tabular-nums;font-size:14px}
#galeri-imtihan .bar8 button,#galeri-imtihan .close8{width:44px;height:44px;border:1px solid #ebce8855;border-radius:50%;font-size:22px}
#galeri-imtihan .bar8 button:hover{background:#ebce8820}
#galeri-imtihan .zoom8{position:absolute;bottom:12px;right:12px;border-radius:8px;background:#061411dc;color:white;padding:6px 11px;font-size:13px}
#galeri-imtihan dialog{background:#03110f;color:white;position:fixed;margin:auto;inset:0;width:100%;max-width:100%;height:100%;max-height:100%;padding:16px;border:none}
#galeri-imtihan dialog[open]{display:flex;flex-direction:column;align-items:center;gap:10px}
#galeri-imtihan dialog::backdrop{background:#03110f}
#galeri-imtihan .close8{align-self:flex-end;flex-shrink:0}
#galeri-imtihan .full8{flex:1;width:100%;position:relative}
@media(max-width:760px){#galeri-imtihan .layout8{display:block}#galeri-imtihan .grid8{grid-template-columns:repeat(4,1fr);gap:9px;margin-top:22px}#galeri-imtihan .grid8 button{aspect-ratio:1}}
`
export default function GaleriImtihan(){
 const [idx,select]=useState(0)
 const [play,setPlay]=useState(()=>typeof window!=='undefined'&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [seen,show]=useState(false)
 const [open,expand]=useState(false)
 const root=useRef<HTMLElement>(null), modal=useRef<HTMLDialogElement>(null), start=useRef(0)
 const [id,alt]=photos[idx]!
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>show(!!entry?.isIntersecting),{threshold:0.15})
  if(root.current)observer.observe(root.current)
  return ()=>observer.disconnect()
 },[])
 useEffect(()=>{
  if(!seen||!play||open)return
  const timer=window.setInterval(()=>{if(!document.hidden)select(i=>(i+1)%photos.length)},5000)
  return ()=>window.clearInterval(timer)
 },[seen,play,open])
 function go(i:number){setPlay(false);select((i+photos.length)%photos.length)}
 function zoom(i:number){go(i);expand(true);modal.current?.showModal()}
 function controls(full=false){return <div className="bar8">
  <span style={{marginRight:'auto'}}>0{idx+1} / 08</span>
  <button aria-label="Foto sebelumnya" onClick={()=>go(idx-1)}>←</button>
  {!full&&<button aria-label={play?'Jeda slideshow':'Putar slideshow'} onClick={()=>setPlay(!play)}><span style={{fontSize:15}}>{play?'Ⅱ':'▶'}</span></button>}
  <button aria-label="Foto berikutnya" onClick={()=>go(idx+1)}>→</button>
 </div>}
 return <section id="galeri-imtihan" ref={root} aria-labelledby="judul8" onKeyDown={e=>{if(e.key==='ArrowLeft')go(idx-1);if(e.key==='ArrowRight')go(idx+1)}}>
  <style>{css}</style><div className="wrap8"><div className="tag8">Dokumentasi · Imtihan Ke-8</div><h2>Dari ujian hingga penghargaan</h2>
  <div className="layout8"><div><button className="stage8" aria-label={'Perbesar: '+alt} onClick={()=>zoom(idx)}>
   <img loading="lazy" src={image(id)} alt={alt}/>{seen&&<img key={id} src={image(id,true)} alt=""/>}<span className="zoom8">⤢ Perbesar</span>
  </button>{controls()}</div>
  <div className="grid8">{photos.map(([n,label],i)=><button key={n} aria-current={idx===i} onClick={()=>zoom(i)}><img src={image(n)} loading="lazy" alt={label}/></button>)}</div></div></div>
  <dialog ref={modal} aria-label="Foto Imtihan" onClose={()=>expand(false)}>
   <button className="close8" aria-label="Tutup" onClick={()=>modal.current?.close()}>×</button>
   <div className="full8" onTouchStart={e=>{start.current=e.touches[0]!.clientX}} onTouchEnd={e=>{const d=e.changedTouches[0]!.clientX-start.current;if(Math.abs(d)>45)go(idx+(d<0?1:-1))}}>{open&&<img src={image(id,true)} alt={alt}/>}</div>
   {controls(true)}
  </dialog></section>
}
