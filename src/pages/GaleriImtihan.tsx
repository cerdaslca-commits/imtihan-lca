import { useState, useEffect, useRef } from 'react'

import { photos, image } from '@/data/fotoImtihan8'
const posts = [
 ['YouTube Shorts','https://youtube.com/shorts/20JA7oGVRRA?si=iPEUa1BB1PsIMilv'],
 ['Instagram','https://www.instagram.com/lembagacerdasalquran/reel/DhK9RGhSMY6/'],
 ['Facebook','https://www.facebook.com/share/r/1AvdbCWESk/'],
 ['TikTok','https://www.tiktok.com/@lembagacerdasalquran23/video/7721543618841955636?is_from_webapp=1&sender_device=pc'],
] as const
const css = `
#galeri-imtihan .posts8{margin-top:32px;border-top:1px solid #ebce8838;padding-top:24px}
#galeri-imtihan .posts8 h3{font:normal clamp(21px,3vw,30px)/1.3 Georgia,serif;color:inherit;margin:0 0 16px}
#galeri-imtihan .posts8 div{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
#galeri-imtihan .posts8 a{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;min-height:48px;border:1px solid #ebce8855;border-radius:12px;background:#10352d;color:#fff5dd;font-size:15px;text-decoration:none}
#galeri-imtihan .posts8 span{color:var(--g)}
#galeri-imtihan .posts8 a:is(:hover,:focus-visible){outline:2px solid var(--g);outline-offset:2px}
@media(max-width:760px){#galeri-imtihan .posts8 div{grid-template-columns:repeat(2,1fr)}#galeri-imtihan .posts8 a{padding:10px;font-size:13px}}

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
#galeri-imtihan.compact8{padding:0;background:transparent}
#galeri-imtihan.compact8 .layout8{display:block}
#galeri-imtihan.compact8 .grid8{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}
#galeri-imtihan.compact8 .grid8 button{aspect-ratio:1.2;width:100%}
#galeri-imtihan.compact8 h2{font-size:26px;margin:6px 0 16px}
#galeri-imtihan.compact8 .tag8{display:none}
`
export default function GaleriImtihan({ compact = false }: { compact?: boolean }){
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
 return <section id="galeri-imtihan" className={compact ? "compact8" : undefined} ref={root} aria-labelledby="judul8" onKeyDown={e=>{if(e.key==='ArrowLeft')go(idx-1);if(e.key==='ArrowRight')go(idx+1)}}>
  <style>{css}</style><div className="wrap8"><div className="tag8">Dokumentasi · Imtihan Ke-8 · 2026</div><h2>{compact ? 'Galeri foto' : 'Dari ujian hingga penghargaan'}</h2>
  <div className="layout8"><div><button className="stage8" aria-label={'Perbesar: '+alt} onClick={()=>zoom(idx)}>
   <img loading="lazy" src={image(id)} alt={alt}/>{seen&&<img key={id} src={image(id,true)} alt=""/>}<span className="zoom8">⤢ Perbesar</span>
  </button>{controls()}</div>
  <div className="grid8">{photos.map(([n,label],i)=><button key={n} aria-current={idx===i} onClick={()=>zoom(i)}><img src={image(n)} loading="lazy" alt={label}/></button>)}</div></div>
  {!compact && <nav className="posts8" aria-labelledby="sosial8">
   <h3 id="sosial8">Tonton Imtihan Ke-8 di media sosial LCA</h3>
   <div>{posts.map(([name,url])=><a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Tonton Imtihan Ke-8 di ${name} (tab baru)`}>{name}<span aria-hidden="true">↗</span></a>)}</div>
  </nav>}</div>
  <dialog ref={modal} aria-label="Foto Imtihan" onClose={()=>expand(false)}>
   <button className="close8" aria-label="Tutup" onClick={()=>modal.current?.close()}>×</button>
   <div className="full8" onTouchStart={e=>{start.current=e.touches[0]!.clientX}} onTouchEnd={e=>{const d=e.changedTouches[0]!.clientX-start.current;if(Math.abs(d)>45)go(idx+(d<0?1:-1))}}>{open&&<img src={image(id,true)} alt={alt}/>}</div>
   {controls(true)}
  </dialog></section>
}
