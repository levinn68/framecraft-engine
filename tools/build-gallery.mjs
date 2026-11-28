#!/usr/bin/env node
/**
 * FRAMECRAFT v2.2.0 Interactive Workbench & 302-Style Live Demo Studio (`tools/build-gallery.mjs`)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENGINE_ROOT = path.resolve(__dirname, '..');

export function buildGallery() {
  const catalog = JSON.parse(fs.readFileSync(path.join(ENGINE_ROOT, 'styles', 'catalog.json'), 'utf8'));
  const compactData = {
    version: '2.2.0', totalStyles: catalog.styles.length, totalCategories: catalog.categories.length,
    engines: catalog.engines, categories: catalog.categories,
    styles: catalog.styles.map((s) => ({
      slug: s.slug, en: s.name_en, id: s.name_id, cat: s.category_id, eng: s.engine, fps: s.fps, bpm: s.bpm,
      pal: [s.palette.background, s.palette.surface, s.palette.ink, s.palette.muted, s.palette.accent], sum: s.summary
    }))
  };

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<title>FRAMECRAFT v2.2.0 — 302-Style Live Demo Studio & Workbench</title>
<style>
:root{--bg:#07090f;--panel:#101522;--card:#141b2d;--border:rgba(255,255,255,.09);--ink:#f8fafc;--muted:#94a3b8;--accent:#38bdf8}
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;background:radial-gradient(circle at 20% 0%,#111b36 0%,var(--bg) 48%);color:var(--ink)}
header{padding:34px 24px 20px;max-width:1360px;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:18px}
.badge{display:inline-block;font-size:11.5px;font-weight:700;padding:5px 12px;border-radius:999px;background:rgba(56,189,248,.13);color:var(--accent);border:1px solid rgba(56,189,248,.3)}
h1{margin:10px 0 6px;font-size:clamp(26px,3.8vw,44px);letter-spacing:-.03em}.sub{color:var(--muted);max-width:720px;margin:0;font-size:14.5px}
.stats{display:flex;gap:10px;flex-wrap:wrap}.stat{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:9px 15px;min-width:104px}.stat b{display:block;font-size:21px}.stat span{font-size:11.5px;color:var(--muted)}
.controls{position:sticky;top:0;z-index:20;backdrop-filter:blur(16px);background:rgba(7,9,15,.86);border-top:1px solid var(--border);border-bottom:1px solid var(--border)}
.controls-inner{max-width:1360px;margin:0 auto;padding:12px 24px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}
input,select,button{background:var(--panel);color:var(--ink);border:1px solid var(--border);border-radius:10px;padding:8px 12px;font-size:13px;font-family:inherit}
input[type=search]{flex:1 1 250px}button{cursor:pointer;font-weight:600}button.primary{background:linear-gradient(135deg,#2563eb,#7c3aed);border-color:transparent;color:#fff}button.rec{background:#dc2626;border-color:transparent;color:#fff}
main{max-width:1360px;margin:0 auto;padding:22px 24px 48px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px}
.card{background:var(--card);border:1px solid var(--border);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}.thumb-wrap{position:relative;cursor:pointer}.preview{width:100%;height:156px;display:block}
.play-pill{position:absolute;right:10px;bottom:10px;background:rgba(7,9,15,.84);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:700}
.card-body{padding:13px 14px 14px;display:flex;flex-direction:column;gap:7px;flex:1}.meta{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);font-family:monospace}
.title{font-size:15.5px;font-weight:700;margin:0}.desc{font-size:12.5px;color:var(--muted);margin:0;flex:1}.swatches{display:flex;gap:5px}.sw{width:13px;height:13px;border-radius:4px;border:1px solid rgba(255,255,255,.18)}
.actions{display:flex;gap:6px;margin-top:4px}.actions button{flex:1;padding:7px 8px;font-size:12px}
.modal{position:fixed;inset:0;background:rgba(3,5,10,.86);backdrop-filter:blur(12px);z-index:100;display:none;align-items:center;justify-content:center;padding:18px}.modal.open{display:flex}
.modal-box{width:100%;max-width:980px;background:#0d1320;border:1px solid rgba(255,255,255,.14);border-radius:18px;overflow:hidden}.modal-head{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--border);gap:10px;flex-wrap:wrap}
.modal-head h2{margin:0;font-size:18px}#demoCanvas{width:100%;height:auto;display:block;aspect-ratio:16/9}.modal-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 18px;background:#0a0f1a;border-top:1px solid var(--border)}.modal-bar input[type=range]{flex:1 1 200px}
.toast{position:fixed;bottom:24px;right:24px;background:#0f172a;border:1px solid var(--accent);padding:11px 16px;border-radius:12px;font-size:13px;display:none;z-index:200}
</style></head><body>
<header><div><span class="badge">FRAMECRAFT v2.2.0 · 302 LIVE 60FPS DEMO VIDEOS · UNIVERSAL AI AGENT STUDIO</span><h1>Every Style Has a Live Demo Film</h1>
<p class="sub">Click <strong>▶ Watch Demo</strong> on any of the <strong>${compactData.totalStyles} styles</strong> across <strong>${compactData.totalCategories} stations</strong> to play its live 60fps video with BPM-synced audio and 1-click WebM download.</p></div>
<div class="stats"><div class="stat"><b>${compactData.totalStyles}</b><span>Live Demos</span></div><div class="stat"><b>${compactData.totalCategories}</b><span>Stations</span></div><div class="stat"><b>${compactData.engines.length}</b><span>Engines</span></div><div class="stat"><b>14+</b><span>AI Agents</span></div></div></header>
<section class="controls"><div class="controls-inner"><input id="q" type="search" placeholder="Search 302 styles..." /><select id="cat"><option value="">All 24 Stations</option></select><select id="eng"><option value="">All 8 Engines</option></select><select id="ratio"><option value="16:9">16:9</option><option value="9:16">9:16 Reels</option><option value="1:1">1:1</option><option value="4:5">4:5</option></select><button id="langBtn">Lang: EN</button><button id="rndDemoBtn" class="primary">▶ Random Style Demo</button></div></section>
<main><div id="countLabel" style="margin-bottom:14px;color:var(--muted);font-size:13px"></div><div id="grid" class="grid"></div></main>
<div id="modal" class="modal"><div class="modal-box"><div class="modal-head"><div><h2 id="mTitle">Style Demo</h2><div id="mSub" style="font-size:12px;color:var(--muted);font-family:monospace"></div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="mAudioBtn">Audio: OFF</button><button id="mRecBtn" class="primary">Download 12s WebM</button><button id="mCopyBtn">Copy Prompt</button><button id="mCloseBtn">Close ✕</button></div></div><canvas id="demoCanvas" width="1280" height="720"></canvas><div class="modal-bar"><button id="mPlayBtn" class="primary">Pause</button><input id="mScrub" type="range" min="0" max="12" step="0.01" value="0" /><span id="mTime" style="font-family:monospace;font-size:12px;color:var(--muted)">00.00s / 12.0s</span></div></div></div>
<div id="toast" class="toast"></div>
<script>
const DATA=${JSON.stringify(compactData)};let lang='en';
const catEl=document.getElementById('cat'),engEl=document.getElementById('eng'),qEl=document.getElementById('q'),ratioEl=document.getElementById('ratio'),gridEl=document.getElementById('grid'),countEl=document.getElementById('countLabel'),toastEl=document.getElementById('toast');
DATA.categories.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.id+' · '+c.name_en;catEl.appendChild(o)});
DATA.engines.forEach(e=>{const o=document.createElement('option');o.value=e;o.textContent='Engine: '+e;engEl.appendChild(o)});
function showToast(m){toastEl.textContent=m;toastEl.style.display='block';clearTimeout(window.__t);window.__t=setTimeout(()=>toastEl.style.display='none',2400)}
function hashSlug(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),easeOut=t=>1-Math.pow(1-clamp(t),3);
function renderStyleFrame(ctx,w,h,s,t,dur=12,isThumb=false){
  const [bg,surf,ink,muted,acc]=s.pal,seed=hashSlug(s.slug),beat=(t*s.bpm)/60,bf=beat-Math.floor(beat),pulse=Math.exp(-bf*5.5),cat=Number(s.cat),prog=clamp(t/dur);
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  if(cat===4||cat===24){const cx=w*0.68,cy=h*0.5;for(let r=1;r<=6;r++){const rad=r*Math.min(w,h)*0.075*(0.85+0.15*easeOut(t/1.4));ctx.strokeStyle=r%2===0?acc:ink+'55';ctx.lineWidth=isThumb?1.5:2.5;for(let k=0;k<8;k++){const a=t*0.35*(r%2?1:-1)+k*Math.PI/4;ctx.beginPath();ctx.arc(cx+Math.cos(a)*rad*0.55,cy+Math.sin(a)*rad*0.55,rad*0.32,0,Math.PI*2);ctx.stroke()}}}
  else if(cat===12||cat===16||cat===20){const cx=w*0.68,cy=h*0.5,R=Math.min(w,h)*0.22;for(let k=0;k<48;k++){const a=(k/48)*Math.PI*2+t*0.4,amp=(0.35+0.65*Math.abs(Math.sin(k*0.45+t*5.2)))*R*(0.65+0.35*pulse);ctx.strokeStyle=k%2===0?acc:ink+'88';ctx.lineWidth=isThumb?2:4;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*R*0.6,cy+Math.sin(a)*R*0.6);ctx.lineTo(cx+Math.cos(a)*(R*0.6+amp),cy+Math.sin(a)*(R*0.6+amp));ctx.stroke()}}
  else if(cat===7||cat===14||cat===19){const cx=w*0.68,cy=h*0.5,R=Math.min(w,h)*0.32,ang=t*1.4+(seed%7);ctx.strokeStyle=acc+'88';ctx.lineWidth=isThumb?1.5:2.5;ctx.beginPath();ctx.arc(cx,cy,R,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(cx,cy,R,R*0.32,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle=acc;ctx.lineWidth=isThumb?2:4;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(ang)*R,cy+Math.sin(ang)*R*0.78);ctx.stroke()}
  else if(cat===18||cat===8){const fy=h*0.78,dash=Math.sin(t*2.2)*0.5+0.5,fx=w*(0.48+dash*0.24),fy2=fy-h*(0.24+Math.sin(dash*Math.PI)*0.14);ctx.fillStyle=surf;ctx.fillRect(0,fy,w,h-fy);ctx.fillStyle=acc;ctx.fillRect(0,fy,w,isThumb?2:4);ctx.strokeStyle=ink;ctx.lineWidth=isThumb?3:8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(fx,fy2);ctx.lineTo(fx+w*0.03,fy2-h*0.14);ctx.lineTo(fx+w*0.11,fy2-h*0.16);ctx.stroke();ctx.fillStyle=ink;ctx.beginPath();ctx.arc(fx+w*0.04,fy2-h*0.19,isThumb?6:16,0,Math.PI*2);ctx.fill();ctx.strokeStyle=acc;ctx.lineWidth=isThumb?3:10;ctx.beginPath();ctx.arc(fx+w*0.06,fy2-h*0.1,h*(0.15+0.08*pulse),-1.8,0.7);ctx.stroke()}
  else{for(let c=0;c<3;c++){const dy=Math.sin(t*2+c*1.1)*(isThumb?5:14),x=w*(0.52+(c%2)*0.21),y=h*(0.18+Math.floor(c/2)*0.34)+dy,cw=c===2?w*0.41:w*0.19,ch=h*0.28;ctx.fillStyle=surf;ctx.strokeStyle=c===0?acc:muted+'55';ctx.lineWidth=isThumb?1.5:2.5;ctx.beginPath();ctx.roundRect(x,y,cw,ch,isThumb?8:18);ctx.fill();ctx.stroke()}}
  ctx.fillStyle=acc;ctx.fillRect(w*0.06,h*0.22,w*(isThumb?0.12:0.08),isThumb?3:6);
  ctx.fillStyle=ink;ctx.font='800 '+(isThumb?17:54)+'px Inter,sans-serif';ctx.fillText((lang==='en'?s.en:s.id).slice(0,isThumb?22:26),w*0.06,h*0.44);
  ctx.fillStyle=muted;ctx.font='600 '+(isThumb?10.5:22)+'px monospace';ctx.fillText(s.eng.toUpperCase()+' · '+s.fps+'FPS · '+s.bpm+'BPM',w*0.06,h*0.55);
  if(!isThumb){ctx.fillStyle=ink+'CC';ctx.font='500 22px Inter,sans-serif';ctx.fillText(s.sum.slice(0,62),w*0.06,h*0.65);ctx.fillStyle=muted+'33';ctx.fillRect(w*0.06,h-28,w*0.88,5);ctx.fillStyle=acc;ctx.fillRect(w*0.06,h-28,w*0.88*prog,5)}
}
const modal=document.getElementById('modal'),dCanvas=document.getElementById('demoCanvas'),dCtx=dCanvas.getContext('2d'),mTitle=document.getElementById('mTitle'),mSub=document.getElementById('mSub'),mScrub=document.getElementById('mScrub'),mTime=document.getElementById('mTime'),mPlayBtn=document.getElementById('mPlayBtn'),mAudioBtn=document.getElementById('mAudioBtn'),mRecBtn=document.getElementById('mRecBtn');
let activeStyle=null,mPlaying=true,mTimeSec=0,mLastTs=0,mAudioCtx=null,mAudioOn=false,mLastBeat=-1,mRaf=null;
function playBeat(beatIdx,seed){if(!mAudioOn||!mAudioCtx)return;const now=mAudioCtx.currentTime,osc=mAudioCtx.createOscillator(),g=mAudioCtx.createGain(),sc=[130.81,146.83,164.81,196,220,261.63];osc.type='triangle';osc.frequency.setValueAtTime(sc[(beatIdx+seed)%sc.length]*(beatIdx%2===0?1:2),now);g.gain.setValueAtTime(0.12,now);g.gain.exponentialRampToValueAtTime(0.001,now+0.22);osc.connect(g);g.connect(mAudioCtx.destination);osc.start(now);osc.stop(now+0.24)}
function modalLoop(now){if(!activeStyle)return;const dt=mLastTs?(now-mLastTs)/1000:0;mLastTs=now;if(mPlaying){mTimeSec=(mTimeSec+dt)%12;const b=Math.floor((mTimeSec*activeStyle.bpm)/60);if(b!==mLastBeat){mLastBeat=b;playBeat(b,hashSlug(activeStyle.slug))}}mScrub.value=mTimeSec.toFixed(2);mTime.textContent=mTimeSec.toFixed(2).padStart(5,'0')+'s / 12.0s';renderStyleFrame(dCtx,1280,720,activeStyle,mTimeSec,12,false);mRaf=requestAnimationFrame(modalLoop)}
function openDemo(s){activeStyle=s;mTimeSec=0;mPlaying=true;mLastTs=0;mLastBeat=-1;mPlayBtn.textContent='Pause';mTitle.textContent=(lang==='en'?s.en:s.id)+' — Live 60fps Demo';mSub.textContent='#'+s.cat+' · '+s.slug+' · '+s.eng.toUpperCase()+' · '+s.fps+'fps · '+s.bpm+' BPM';modal.classList.add('open');cancelAnimationFrame(mRaf);mRaf=requestAnimationFrame(modalLoop)}
document.getElementById('mCloseBtn').onclick=()=>{modal.classList.remove('open');activeStyle=null;cancelAnimationFrame(mRaf)};
mPlayBtn.onclick=()=>{mPlaying=!mPlaying;mPlayBtn.textContent=mPlaying?'Pause':'Play'};
mScrub.oninput=()=>{mTimeSec=Number(mScrub.value);if(activeStyle)renderStyleFrame(dCtx,1280,720,activeStyle,mTimeSec,12,false)};
mAudioBtn.onclick=()=>{if(!mAudioCtx)mAudioCtx=new(window.AudioContext||window.webkitAudioContext)();mAudioOn=!mAudioOn;if(mAudioOn&&mAudioCtx.state==='suspended')mAudioCtx.resume();mAudioBtn.textContent='Audio: '+(mAudioOn?'ON':'OFF')};
document.getElementById('mCopyBtn').onclick=()=>{if(!activeStyle)return;navigator.clipboard?.writeText('Use FrameCraft style "'+activeStyle.slug+'" at '+ratioEl.value+' for [TOPIC].');showToast('Copied Prompt!')};
mRecBtn.onclick=()=>{if(!activeStyle)return;const chunks=[],mr=new MediaRecorder(dCanvas.captureStream(60),{mimeType:MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm'});mr.ondataavailable=ev=>{if(ev.data.size)chunks.push(ev.data)};mr.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));a.download=activeStyle.slug+'-demo-60fps.webm';a.click();mRecBtn.className='primary';mRecBtn.textContent='Download 12s WebM'};mTimeSec=0;mPlaying=true;mRecBtn.className='rec';mRecBtn.textContent='Recording 12s...';mr.start();setTimeout(()=>{if(mr.state==='recording')mr.stop()},12200)};
function renderGrid(){const q=qEl.value.trim().toLowerCase(),cat=catEl.value,eng=engEl.value,r=ratioEl.value;const list=DATA.styles.filter(s=>(!cat||s.cat===cat)&&(!eng||s.eng===eng)&&(!q||(s.slug+' '+s.en+' '+s.id+' '+s.sum+' '+s.eng).toLowerCase().includes(q)));countEl.textContent='Showing '+list.length+' of '+DATA.totalStyles+' styles (all have live 60fps demos)';gridEl.innerHTML='';for(const s of list){const card=document.createElement('article');card.className='card';card.innerHTML='<div class="thumb-wrap"><canvas class="preview" width="320" height="156"></canvas><span class="play-pill">▶ Watch Demo</span></div><div class="card-body"><div class="meta"><span>#'+s.cat+' · '+s.slug+'</span><span>'+s.eng+'</span></div><h3 class="title">'+(lang==='en'?s.en:s.id)+'</h3><p class="desc">'+s.sum+'</p><div class="swatches">'+s.pal.map(p=>'<span class="sw" style="background:'+p+'"></span>').join('')+'</div><div class="actions"><button class="primary" data-act="watch">▶ Watch</button><button data-act="prompt">Prompt</button><button data-act="cli">CLI</button></div></div>';renderStyleFrame(card.querySelector('canvas').getContext('2d'),320,156,s,2.4,12,true);card.querySelector('.thumb-wrap').onclick=()=>openDemo(s);card.querySelector('[data-act="watch"]').onclick=()=>openDemo(s);card.querySelector('[data-act="prompt"]').onclick=()=>{navigator.clipboard?.writeText('Use FrameCraft style "'+s.slug+'" at '+r+' for [TOPIC].');showToast('Copied Prompt!')};card.querySelector('[data-act="cli"]').onclick=()=>{navigator.clipboard?.writeText('node bin/framecraft.mjs init my-film --style '+s.slug+' --ratio '+r);showToast('Copied CLI!')};gridEl.appendChild(card)}}
document.getElementById('langBtn').onclick=e=>{lang=lang==='en'?'id':'en';e.target.textContent='Lang: '+lang.toUpperCase();renderGrid()};
document.getElementById('rndDemoBtn').onclick=()=>openDemo(DATA.styles[Math.floor(Math.random()*DATA.styles.length)]);
qEl.oninput=catEl.onchange=engEl.onchange=ratioEl.onchange=renderGrid;renderGrid();
</script></body></html>`;

  fs.mkdirSync(path.join(ENGINE_ROOT, 'docs'), { recursive: true });
  const outPath = path.join(ENGINE_ROOT, 'docs', 'index.html');
  fs.writeFileSync(outPath, html);
  return { outPath, styles: compactData.totalStyles };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) buildGallery();
