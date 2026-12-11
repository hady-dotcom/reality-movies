// Film-walk engine for "How measuring the universe changed": the walk view logic plus a live canvas picture,
// a camera pull-back between stops, and a ruler that rescales at every stop. No outside libraries.
(function(){
const U=window.UNI,S=U.stops,N=S.length,SC=window.SCENES,$=s=>document.querySelector(s),st=$('#stage');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KL=U.kl,KD=U.kd,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const STILL={1:3,4:8,5:2,6:1,7:9,8:12.5,9:6,11:9,12:8,14:2,16:0,17:3,18:2,19:2,20:3,21:3};
let i=Math.max(0,Math.min(N+1,parseInt(new URLSearchParams(location.search).get('stop')||'0')||0));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const tl=cur=>`<div class="tl" aria-hidden="true">${S.map((s,j)=>`<b class="${s.k}${j<cur-1?' done':''}${j===cur-1?' now':''}"></b>`).join('')}</div>`;
const legend=()=>`<div class="legend">${Object.keys(KL).map(k=>`<span class="chip k k-${k}"><i></i>${KL[k]}: ${KD[k]}</span>`).join('')}</div>`;
const hero=(y,alt,hud)=>`<div class="hero uni"><div class="sbox"><canvas id="uc" role="img" aria-label="${esc(alt)}"></canvas>${y?`<div class="yr">${esc(y)}</div>`:''}</div>${hud?'<div class="hud"><canvas id="hc" aria-hidden="true"></canvas></div>':''}</div>`;
const quote=q=>q?`<figure class="sec quote"><blockquote>“${esc(q.t)}”</blockquote><figcaption><a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.ref)}</a></figcaption></figure>`:'';
const chart=a=>`<div class="sec chart"><h3>Then and now</h3>${a.map(n=>`<div class="row"><div class="rl"><b>${esc(n.v)}</b> ${esc(n.label)}</div><div class="meter"><i style="width:${Math.max(1.5,n.bar*100)}%"></i></div><a class="rs" href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.src)}</a></div>`).join('')}</div>`;
function view(){
 if(i===0)return `<div class="eyebrow">Reality Society · a film-walk</div><h1 class="large">${esc(U.title)}</h1><p class="lede">${esc(U.intro)}</p>${hero('','The camera keeps pulling back through the stars while three rings spread out, one for a new tool, one for a new word and one for the sky answering back.',false)}<div style="height:var(--s2)"></div>${legend()}${tl(0)}<p class="sec"><button class="pill" id="start">Start the walk</button></p><p class="foot">${esc(U.note)}</p>`;
 if(i===N+1)return `<div class="end"><div class="eyebrow">End of the walk</div><h1 class="large">${esc(U.endTitle)}</h1>${hero('','A ladder of eight stones that grow bigger as you go down: the naked-eye sky, the spyglass, the first measured star at 11 light-years, our galaxy at about 100,000, Andromeda at 2.5 million, space stretching, 3,000 galaxies in a pinhead of sky, and 93 billion light-years with a question mark beyond.',false)}<div style="height:var(--s2)"></div>${tl(N+1)}<div class="sec panel jny"><h3>Junctions of the journey</h3><ol>${U.journey.map(j=>`<li><button type="button" class="jr k-${j.k}" data-go="${j.n}"><span class="jy">${esc(j.y)}</span><span class="jt">${esc(j.t)}</span><span class="jc" aria-hidden="true">›</span></button></li>`).join('')}</ol></div><div class="sec oh k-tool thesis"><p>${esc(U.endOh)}</p></div><div class="sec panel"><h3>More threads</h3>${U.endLines.map(l=>`<p style="margin-bottom:10px">${esc(l)}</p>`).join('')}</div>${chart(U.summary)}<div class="sec panel"><h3>Still open</h3>${U.gaps.map(g=>`<p style="margin-bottom:8px">• ${esc(g)}</p>`).join('')}</div><div class="sec list"><a href="../">More walks on Reality Society <span>›</span></a><a href="../../">Reality Sourcing <span>›</span></a></div></div>`;
 const s=S[i-1];
 return `<article class="stop k-${s.k}">${hero(s.y,s.alt,true)}
 <div class="txt"><div class="meta"><span class="chip k k-${s.k}"><i></i>${KL[s.k]}</span>${s.lp?`<span class="chip lp">${esc(s.lp)}</span>`:`<span class="chip">${i} of ${N}</span>`}${s.thin?'<span class="chip">Thin evidence</span>':''}</div>
 <h2>${esc(s.head)}</h2><p class="who">${esc(s.place)} · ${esc(s.who)}</p>${tl(i)}
 ${quote(s.quote)}<section class="sec"><h3>Then</h3><p>${esc(s.then)}</p></section><section class="sec"><h3>What changed</h3><p>${esc(s.changed)}</p></section><section class="sec"><h3>Now</h3><p>${esc(s.now)}</p></section>
 ${s.word?`<section class="sec word"><h3>The word</h3><div class="wd"><span class="a">${esc(s.word[0])}</span><i>→</i><span class="b">${esc(s.word[1])}</span></div><p>${esc(s.word[2])}</p></section>`:''}
 ${s.verdict?`<section class="sec so verdict"><h3>Honest label</h3><p>${esc(s.verdict)}</p></section>`:''}
 <section class="sec oh"><h3>Oh</h3><p>${esc(s.oh)}</p></section><section class="sec so"><h3>So…</h3><p>${esc(s.so)}</p></section>
 ${s.terms?`<section class="sec"><h3>Words to know</h3><dl class="terms">${s.terms.map(t=>`<div><dt>${esc(t[0])}:</dt> <dd>${esc(t[1])}</dd></div>`).join('')}</dl></section>`:''}
 ${s.thin?`<section class="sec thin">Thin evidence: ${esc(s.thin)}</section>`:''}
 <section class="sec src">Source · ${esc(s.src)}${s.url?` · <a href="${esc(s.url)}" target="_blank" rel="noopener">open the source</a>`:''}${s.links?s.links.map(l=>` · <a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join(''):''}</section></div></article>`}
/* ---------- the picture ---------- */
let raf=0,t0=0,lastDraw=0,ema=6,slow=0,seen=true,hudDirty=true,io=null,lastW=0,maxD=Math.min(2,window.devicePixelRatio||1),snap=null,tdir=1,tstart=0,cv,cx2,hv,hx,hudNow=null,hudFrom=null,hudStart=0,lastWin=null;
const TRANS=900;
function size(){cv=$('#uc');hv=$('#hc');if(!cv)return;const d=maxD,r=cv.getBoundingClientRect();lastW=Math.round(r.width);hudDirty=true;cv.width=Math.max(2,Math.round(r.width*d));cv.height=Math.max(2,Math.round(r.height*d));cx2=cv.getContext('2d');
 if(hv){const q=hv.getBoundingClientRect();hv.width=Math.max(2,Math.round(q.width*d));hv.height=Math.max(2,Math.round(q.height*d));hx=hv.getContext('2d');hx.setTransform(d,0,0,d,0,0);hv._w=q.width;hv._h=q.height}}
const sceneIdx=()=>i===0?0:i===N+1?21:S[i-1].scene;
function drawScene(t){const k=cx2.canvas.width/800;cx2.setTransform(k,0,0,cx2.canvas.height/600,0,0);cx2.globalAlpha=1;cx2.setLineDash([]);cx2.lineCap='butt';SC[sceneIdx()](cx2,t)}
const sup={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
function fmt(ax,e){if(ax==='m')return '10'+String(e).split('').map(c=>sup[c]).join('');const t={0:'1',1:'10',2:'100',3:'1k',4:'10k',5:'100k',6:'1M',7:'10M',8:'100M',9:'1B',10:'10B',11:'100B',12:'1T'};return t[e]||('1e'+e)}
const KC={then:'#ffd479',now:'#7fd6ff',ref:'#c9d2ee',dim:'#8d94ad'};
const FNT=(w,s,i)=>`${i?'italic ':''}${w} ${s}px -apple-system,"SF Pro Text",Inter,system-ui,sans-serif`;
function drawHud(now){if(!hx||i<1||i>N)return;const h=S[i-1].hud,w=hv._w,H=hv._h,c=hx;c.clearRect(0,0,w,H);c.textBaseline='middle';
 let fs=11;c.font=FNT(600,fs);while(c.measureText(h.title).width>w-24&&fs>8){fs-=.5;c.font=FNT(600,fs)}
 c.fillStyle='#9aa2bd';c.textAlign='left';c.fillText(h.title,12,13);
 if(h.note){c.fillStyle='#ffb09f';c.font=FNT(600,12,1);c.fillText(h.note,12,29)}
 const fade=ease((now-hudStart-250)/500);
 if(h.axis==='share'){const x0=26,x1=w-26,y=34,bh=22;const cols=['#ffffff','#6a8dff','#4a4f68'];let x=x0;c.font=FNT(600,12);
  h.marks.forEach((m,j)=>{const wd=(x1-x0)*m.v/100;c.globalAlpha=fade;c.fillStyle=cols[j];c.fillRect(x,y,Math.max(2,wd*fade),bh);
   if(m.k==='dim'){c.strokeStyle='#8d94ad';c.setLineDash([4,3]);c.strokeRect(x+.5,y+.5,wd-1,bh-1);c.setLineDash([])}x+=wd});
  const ly=y+bh+22,gap=18;let f2=12;c.font=FNT(600,f2);const wid=()=>{const ws=h.marks.map(m=>16+c.measureText(m.l).width);return [ws,ws.reduce((a,b)=>a+b,0)+gap*(ws.length-1)]};
  let [ws,tot]=wid();while(tot>w-24&&f2>8){f2-=.5;c.font=FNT(600,f2);[ws,tot]=wid()}
  let lx=(w-tot)/2;c.textAlign='left';h.marks.forEach((m,j)=>{c.globalAlpha=fade;c.fillStyle=cols[j];c.beginPath();c.arc(lx+5,ly,5,0,6.3);c.fill();
   if(m.k==='dim'){c.strokeStyle='#8d94ad';c.lineWidth=1.5;c.setLineDash([2,2]);c.beginPath();c.arc(lx+5,ly,5.5,0,6.3);c.stroke();c.setLineDash([])}
   c.fillStyle='#eef1fb';c.fillText(m.l,lx+16,ly);lx+=ws[j]+gap});
  c.globalAlpha=1;return}
 const p=clamp((now-hudStart)/800),e=ease(p),lo=lerp(hudFrom.lo,h.win[0],e),hi=lerp(hudFrom.hi,h.win[1],e);lastWin=[lo,hi];
 const x0=30,x1=w-30,ay=80,X=v=>x0+(Math.log10(v)-lo)/(hi-lo)*(x1-x0);
 c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.beginPath();c.moveTo(x0,ay);c.lineTo(x1,ay);c.stroke();
 const span=hi-lo,step=h.axis==='m'?(span>14?5:1):(span>6?2:1);c.font=FNT(500,10);c.textAlign='center';
 const TK=[];if(h.ticks){for(const a of h.ticks){const e2=Math.log10(a[0]);if(e2>=lo-1e-9&&e2<=hi+1e-9)TK.push([e2,a[1]])}}else for(let e2=Math.ceil(lo/step-1e-9)*step;e2<=hi+1e-9;e2+=step)TK.push([e2,fmt(h.axis,e2)]);
 for(const[e2,tx]of TK){const x=x0+(e2-lo)/(hi-lo)*(x1-x0);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.beginPath();c.moveTo(x,ay-4);c.lineTo(x,ay+4);c.stroke();const tw=c.measureText(tx).width;c.fillStyle='#8d94ad';c.fillText(tx,clamp(x,tw/2+16,w-tw/2-16),ay+12)}
 c.font=FNT(600,11);c.globalAlpha=fade;
 const rowY=[66,51,36],rows=[[],[],[]],ms=h.marks.filter(m=>{const x=X(m.v);return x>=x0-6&&x<=x1+6}).sort((a,b)=>a.v-b.v);
 for(const m of ms){const x=X(m.v),tw=c.measureText(m.l).width,l=clamp(x,10+tw/2,w-10-tw/2)-tw/2,r=l+tw;let row=m.row||0;
  for(let k=0;k<3;k++){const rr=(row+k)%3;if(rr===2&&h.note)continue;if(!rows[rr].some(q=>l<q[1]+8&&r>q[0]-8)){row=rr;break}}
  rows[row].push([l,r]);m._row=row;m._l=l+tw/2}
 for(const m of ms){const x=X(m.v),col=KC[m.k]||'#fff',ry=rowY[m._row];
  c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=1;c.beginPath();c.moveTo(x,ay);c.lineTo(x,ry+7);c.stroke();
  if(m.k==='now'){c.fillStyle='#070a1c';c.beginPath();c.arc(x,ay,6,0,6.3);c.fill();c.strokeStyle=col;c.lineWidth=2.5;c.stroke()}else if(m.k==='ref'){c.fillStyle=col;c.fillRect(x-4,ay-4,8,8)}else{c.fillStyle=col;c.beginPath();c.arc(x,ay,6,0,6.3);c.fill()}
  c.fillStyle=col;c.textAlign='center';c.fillText(m.l,m._l,ry)}
 if(h.open){c.fillStyle='#b9c3e8';c.textAlign='right';c.font=FNT(600,11);c.fillText(h.open,w-14,29);c.font=FNT(700,13);c.fillText('›››',w-12,ay)}
 c.globalAlpha=1}
function frame(){if(!cv||!cv.isConnected)return;raf=requestAnimationFrame(frame);
 const now=performance.now();if(!seen||document.hidden)return;
 const gap=ema>22?50:ema>11?33:0;if(gap&&now-lastDraw<gap-5)return;lastDraw=now;const t=(now-t0)/1000;
 const k=cx2.canvas.width/800,Wd=cx2.canvas.width,Ht=cx2.canvas.height;
 const tp=snap?clamp((now-tstart)/TRANS):1;
 if(snap&&tp<1){const e=ease(tp),s=tdir>0?lerp(1.55,1,e):lerp(.65,1,e);cx2.save();cx2.setTransform(1,0,0,1,0,0);cx2.fillStyle='#02030a';cx2.fillRect(0,0,Wd,Ht);cx2.translate(Wd/2,Ht/2);cx2.scale(s,s);cx2.translate(-Wd/2,-Ht/2);drawScene(t);cx2.restore();
  cx2.save();cx2.setTransform(1,0,0,1,0,0);const so=tdir>0?lerp(1,.2,e):lerp(1,1.9,e);cx2.globalAlpha=1-e;cx2.translate(Wd/2,Ht/2);cx2.scale(so,so);cx2.translate(-Wd/2,-Ht/2);cx2.drawImage(snap,0,0);cx2.restore()}
 else{drawScene(t);if(snap)snap=null}
 if(hudDirty||now-hudStart<1500){drawHud(now);hudDirty=false}
 ema=ema*.9+(performance.now()-now)*.1;
 if(ema>26&&maxD>1&&++slow>20){slow=0;maxD=Math.max(1,maxD-.5);size()}}
function startPicture(){cancelAnimationFrame(raf);size();if(!cv)return;seen=true;if(io)io.disconnect();if(window.IntersectionObserver){io=new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting});io.observe(cv)}
 const h=i>=1&&i<=N?S[i-1].hud:null;if(h&&h.axis!=='share'){hudFrom=lastWin?{lo:lastWin[0],hi:lastWin[1]}:{lo:h.win[0]-1.2,hi:h.win[1]+1.2}}else hudFrom={lo:0,hi:1};hudStart=performance.now();
 t0=performance.now();tstart=t0;
 if(RM){snap=null;const tt=STILL[sceneIdx()]??4;drawScene(tt);hudStart=-1e9;if(h&&h.axis!=='share')hudFrom={lo:h.win[0],hi:h.win[1]};drawHud(performance.now());return}
 frame()}
addEventListener('resize',()=>{if(!cv||Math.round(cv.getBoundingClientRect().width)===lastW)return;size();if(RM){drawScene(STILL[sceneIdx()]??4);drawHud(performance.now())}});
/* ---------- walk controls ---------- */
function render(dir){st.innerHTML=view();window.scrollTo(0,0);
 $('#prev').disabled=i===0;$('#next').textContent=i===0?'Start':i===N+1?'Done':'Next';$('#next').classList.toggle('go',i===0);
 $('#pos').textContent=i===0?'Introduction':i===N+1?'The end':`${S[i-1].y} · ${i}/${N}`;
 try{history.replaceState(null,'','?stop='+i)}catch(e){}window.__state={i,N};const b=$('#start');if(b)b.onclick=()=>go(1);
 document.dispatchEvent(new Event('scroll'));startPicture();
 document.dispatchEvent(new CustomEvent('walk:render',{detail:{i,N,dir:dir||0}}))}
let busy=0;
function go(d){if(i===N+1&&d>0){location.href='../';return}const n=Math.max(0,Math.min(N+1,i+d));if(n===i||busy)return;
 if(cv&&cv.isConnected&&!RM){const s=document.createElement('canvas');s.width=cv.width;s.height=cv.height;s.getContext('2d').drawImage(cv,0,0);snap=s;tdir=d}else snap=null;
 busy=1;st.style.setProperty('--dx',(d>0?-24:24)+'px');st.classList.add('out');
 setTimeout(()=>{i=n;render(d);st.style.setProperty('--dx',(d>0?24:-24)+'px');void st.offsetWidth;st.style.setProperty('--dx','0px');st.classList.remove('out');busy=0},200)}
window.__go=n=>{snap=null;i=n;render(0)};window.__seek=s=>{t0=performance.now()-s*1000;snap=null};
st.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-go]');if(b)go(parseInt(b.dataset.go,10)-i)});
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
let sx=0,sy=0,sT=0,multi=false;
addEventListener('touchstart',e=>{if(e.touches.length>1){multi=true;return}multi=false;sx=e.touches[0].clientX;sy=e.touches[0].clientY;sT=Date.now()},{passive:true});
addEventListener('touchend',e=>{if(multi){if(!e.touches.length)multi=false;return}
 if(window.visualViewport&&visualViewport.scale>1.02)return;if(sx<24||sx>innerWidth-24||Date.now()-sT>700)return;
 const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)},{passive:true});
// Warm the two heavy pictures (the cosmic microwave map and the Deep Field) a little after load, so the camera never stalls on them.
setTimeout(()=>{const o=document.createElement('canvas');o.width=80;o.height=60;const x=o.getContext('2d');[10,11,13].forEach((n,j)=>setTimeout(()=>{if(busy)return;x.setTransform(.1,0,0,.1,0,0);try{SC[n](x,1)}catch(e){}},j*400))},1500);
render(0);
})();
