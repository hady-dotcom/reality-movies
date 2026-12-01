// Reality Society walk engine (wa6: optional W.liveHero canvas plate and s.example chip; wa5: then/changed/now/verdict and extra source links). Data comes from window.WALK (data.js). Every stop is rebuilt from scratch, so no text is left over.
(function(){
const W=window.WALK,S=W.stops,N=S.length,$=s=>document.querySelector(s),st=$('#stage'),isHadith=/\/hadith\//.test(location.pathname);
const KL=W.kl||{principle:'Principle',shift:'Shift',clash:'Clash'},KD=W.kd||{principle:'what the teaching says',shift:'how practice changed',clash:'where it collided with society'};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let i=Math.max(0,Math.min(N+1,parseInt(new URLSearchParams(location.search).get('stop')||'0')||0));
const num=n=>`<div class="num"><div class="nv">${esc(n.v)}</div><div class="nl">${esc(n.label)}</div>${n.bar!=null?`<div class="meter" aria-hidden="true"><i style="width:${Math.max(1.5,n.bar*100)}%"></i></div>`:''}<div class="ns"><a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.src)}</a>${n.thin?` · <em>Thin: ${esc(n.thin)}</em>`:''}</div></div>`;
const quote=q=>q?`<figure class="sec quote"><blockquote>“${esc(q.t)}”</blockquote><figcaption><a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.ref)}</a></figcaption></figure>`:'';
const chart=a=>`<div class="sec chart"><h3>By the numbers</h3>${a.map(n=>`<div class="row"><div class="rl"><b>${esc(n.v)}</b> ${esc(n.label)}${n.thin?' <span class="tn">thin</span>':''}</div><div class="meter"><i style="width:${Math.max(1.5,n.bar*100)}%"></i></div><a class="rs" href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.src)}</a></div>`).join('')}</div>`;
const want=w=>w?`<div class="sec panel want"><h3>${esc(w.title)}</h3><ul>${w.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="find">${esc(w.find)}</p>${w.links?`<p class="wl">${w.links.map(l=>`<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])} ›</a>`).join(' ')}</p>`:''}</div>`:'';
const tl=cur=>`<div class="tl" aria-hidden="true">${S.map((s,j)=>`<b class="${s.k}${j<cur-1?' done':''}${j===cur-1?' now':''}"></b>`).join('')}</div>`;
const legend=()=>`<div class="legend">${Object.keys(KL).map(k=>`<span class="chip k k-${k}"><i></i>${KL[k]}: ${KD[k]}</span>`).join('')}</div>`;
const NOTE='Patterns made by sound, not a picture of anyone\'s experience';
const ICO='<svg class="plate-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10v4M7 7v10M10.5 4v16M14 7v10M17.5 9v6M20.5 11v2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const plate=(y,alt)=>`<div class="hero live"><div class="plate-well"><canvas id="live-hero" aria-label="${esc(alt||'Sand on a vibrating plate, forming a pattern made by sound')}"></canvas></div>${y?`<div class="yr">${esc(y)}</div>`:''}<p class="plate-note">${ICO}${NOTE}</p></div>`;
const hero=(y,alt)=>W.liveHero?plate(y,alt):`<div class="hero"><img src="img/${String(i).padStart(2,'0')}.webp?v=${W.imgv||'s1'}" alt="${esc(alt||y)}"><div class="yr">${esc(y)}</div></div>`;
function view(){
 if(i===0)return `<div class="eyebrow">Reality Society · a walk</div><h1 class="large">${esc(W.title)}</h1><p class="lede">${esc(W.intro)}</p>${W.liveHero?plate('',W.title):''}${legend()}${tl(0)}<p class="sec"><button class="pill" id="start">Start the walk</button></p><p class="foot">${esc(W.note)}</p>`;
 if(i===N+1){const gaps=isHadith?'':`<div class="sec panel"><h3>Still missing from this walk</h3>${W.gaps.map(g=>`<p style="margin-bottom:8px">• ${esc(g)}</p>`).join('')}</div>`;const note=(isHadith&&W.endNote)?`<p class="foot">${esc(W.endNote)}</p>`:'';const more=isHadith?`<a href="../">More hadith walks <span>›</span></a>`:`${W.next?`<a href="${esc(W.next.href)}">${esc(W.next.label)} <span>›</span></a>`:''}<a href="../">More walks on Reality Society <span>›</span></a><a href="../../">Reality Sourcing <span>›</span></a>`;return `<div class="eyebrow">End of the walk</div><h1 class="large">${esc(W.endTitle)}</h1>${W.liveHero?plate('',W.endTitle):''}${tl(N+1)}<div class="sec oh k-principle"><p>${esc(W.endOh)}</p></div>${W.summary?chart(W.summary):''}${W.btn?`<p class="sec"><a class="pill" href="${esc(W.btn.href)}">${esc(W.btn.label)}</a></p>`:''}${want(W.want)}${gaps}${note}<div class="sec list">${more}</div>`;}
 const s=S[i-1];
 return `<article class="stop k-${s.k}">${hero(s.y,s.alt||s.head)}
 <div class="txt"><div class="meta"><span class="chip k k-${s.k}"><i></i>${KL[s.k]}</span><span class="chip">${i} of ${N}</span>${s.example?'<span class="chip">Example data</span>':''}${s.thin?'<span class="chip">Thin evidence</span>':''}</div>
 <h2>${esc(s.head)}</h2><p class="who">${esc(s.place)} · ${esc(s.who)}</p>${tl(i)}
 ${quote(s.quote)}${s.cap?`<section class="sec"><h3>What happened</h3><p>${esc(s.cap)}</p></section>`:''}${s.then?`<section class="sec"><h3>Then</h3><p>${esc(s.then)}</p></section><section class="sec"><h3>What changed</h3><p>${esc(s.changed)}</p></section><section class="sec"><h3>Now</h3><p>${esc(s.now)}</p></section>`:''}${s.verdict?`<section class="sec so verdict"><h3>Honest label</h3><p>${esc(s.verdict)}</p></section>`:''}
 ${s.spread?`<section class="sec"><h3>How it spread</h3><p>${esc(s.spread)}</p></section>`:''}
 ${s.btn?`<p class="sec"><a class="pill" href="${esc(s.btn.href)}">${esc(s.btn.label)}</a></p>`:''}
 ${s.nums?`<section class="sec nums">${s.nums.map(num).join('')}</section>`:''}<section class="sec oh"><h3>Oh</h3><p>${esc(s.oh)}</p></section>${s.so?`<section class="sec so"><h3>So…</h3><p>${esc(s.so)}</p></section>`:''}${s.see?`<p class="sec see">${s.see.map(l=>`<a href="${esc(l[1])}">${esc(l[0])} ›</a>`).join('')}</p>`:''}
 ${s.terms?`<section class="sec"><h3>Words to know</h3><dl class="terms">${s.terms.map(t=>`<div><dt>${esc(t[0])}:</dt> <dd>${esc(t[1])}</dd></div>`).join('')}</dl></section>`:''}
 ${s.thin?`<section class="sec thin">Thin evidence: ${esc(s.thin)}</section>`:''}
 <section class="sec src">Source · ${esc(s.src)}${s.url?` · <a href="${esc(s.url)}" target="_blank" rel="noopener">see the original</a>`:''}${s.url2?` · <a href="${esc(s.url2)}" target="_blank" rel="noopener">see the other source</a>`:''}${s.url3?` · <a href="${esc(s.url3)}" target="_blank" rel="noopener">${esc(s.l3||'see the sentencing')}</a>`:''}${s.links?s.links.map(l=>` · <a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join(''):''}</section></div></article>`}
function render(dir){st.innerHTML=view();window.scrollTo(0,0);
 $('#prev').disabled=i===0;$('#next').textContent=i===0?'Start':i===N+1?'Done':'Next';$('#next').classList.toggle('go',i===0);
 $('#pos').textContent=i===0?'Introduction':i===N+1?'The end':`${S[i-1].y} · ${i}/${N}`;
 history.replaceState(null,'','?stop='+i);window.__state={i,N};const b=$('#start');if(b)b.onclick=()=>go(1);
 document.dispatchEvent(new Event('scroll'));
 document.dispatchEvent(new CustomEvent('walk:render',{detail:{i,N,dir:dir||0}}))}
let busy=0;function go(d){if(i===N+1&&d>0){location.href='../';return}const n=Math.max(0,Math.min(N+1,i+d));if(n===i||busy)return;
 document.dispatchEvent(new CustomEvent('walk:go',{detail:{from:i,to:n,dir:d}}));
 busy=1;st.style.setProperty('--dx',(d>0?-24:24)+'px');st.classList.add('out');
 setTimeout(()=>{i=n;render(d);st.style.setProperty('--dx',(d>0?24:-24)+'px');void st.offsetWidth;st.style.setProperty('--dx','0px');st.classList.remove('out');busy=0},200)}
window.__go=n=>{i=n;render(0)};
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
let sx=0,sy=0;addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)},{passive:true});
render(0);
})();
