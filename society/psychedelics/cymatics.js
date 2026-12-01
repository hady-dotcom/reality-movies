// Live Chladni plate: sand settles on the nodal lines of
//   u(x,y) = cos(nπx)cos(mπy) − cos(mπx)cos(nπy)
// No network, no libraries. Particles stay in memory and morph as the walk moves.
(function(){
const W=window.WALK;
if(!W||!W.liveHero)return;

const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone=(Math.min(innerWidth,innerHeight)<700)||(matchMedia('(pointer: coarse)').matches&&innerWidth<900);
const COUNT=phone?6000:20000;
const GRID=256;
const MORPH_MS=1600;
const DAMP=0.88;
const FORCE=0.00115;
const JITTER=reduced?0:0.00045;
const KICK=0.028;
const MAXV=0.045;

const px=new Float32Array(COUNT);
const py=new Float32Array(COUNT);
const vx=new Float32Array(COUNT);
const vy=new Float32Array(COUNT);
const seed=new Float32Array(COUNT);

const fromU=new Float32Array(GRID*GRID),fromX=new Float32Array(GRID*GRID),fromY=new Float32Array(GRID*GRID);
const toU=new Float32Array(GRID*GRID),toX=new Float32Array(GRID*GRID),toY=new Float32Array(GRID*GRID);
const fieldU=new Float32Array(GRID*GRID),fieldX=new Float32Array(GRID*GRID),fieldY=new Float32Array(GRID*GRID);

let canvas,ctx,plateCan,grainCan,grainCtx,grainData,grainU32;
let dpr=1,cssW=0,margin=0,plateSize=0,radius=0;
let modeTo=[2,3],targetIndex=-1,booted=false;
let morph=1,morphStart=0,raf=0,lastT=0,maxSpeed=1;
let noiseCan=null;

function modeFor(index){
  const N=W.stops.length;
  if(index<=0)return (W.plate&&W.plate.intro)||W.stops[0].nm||[2,3];
  if(index>=N+1)return (W.plate&&W.plate.end)||W.stops[N-1].nm||[5,8];
  return W.stops[index-1].nm||[2,3];
}

function evalMode(x,y,n,m,out){
  const ptx=Math.PI*x,pty=Math.PI*y;
  const cn=Math.cos(n*ptx),cm=Math.cos(m*ptx),cny=Math.cos(n*pty),cmy=Math.cos(m*pty);
  const sn=Math.sin(n*ptx),sm=Math.sin(m*ptx),sny=Math.sin(n*pty),smy=Math.sin(m*pty);
  out.u=cn*cmy-cm*cny;
  out.ux=Math.PI*(-n*sn*cmy+m*sm*cny);
  out.uy=Math.PI*(-m*cn*smy+n*cm*sny);
}

function bakeMode(n,m,u,ux,uy){
  const tmp={u:0,ux:0,uy:0};
  const den=GRID-1;
  for(let j=0;j<GRID;j++){
    const y=j/den;
    const row=j*GRID;
    for(let i=0;i<GRID;i++){
      evalMode(i/den,y,n,m,tmp);
      const k=row+i;
      u[k]=tmp.u;ux[k]=tmp.ux;uy[k]=tmp.uy;
    }
  }
}

function lerpFields(t){
  const a=1-t,b=t,n=fieldU.length;
  for(let i=0;i<n;i++){
    fieldU[i]=a*fromU[i]+b*toU[i];
    fieldX[i]=a*fromX[i]+b*toX[i];
    fieldY[i]=a*fromY[i]+b*toY[i];
  }
}

function sample(arr,x,y){
  const g=GRID-1;
  const fx=Math.max(0,Math.min(g,x*g));
  const fy=Math.max(0,Math.min(g,y*g));
  const i0=Math.min(GRID-2,fx|0);
  const j0=Math.min(GRID-2,fy|0);
  const tx=fx-i0,ty=fy-j0;
  const k=j0*GRID+i0;
  return arr[k]*(1-tx)*(1-ty)+arr[k+1]*tx*(1-ty)+arr[k+GRID]*(1-tx)*ty+arr[k+GRID+1]*tx*ty;
}

function scatter(){
  for(let i=0;i<COUNT;i++){
    px[i]=0.02+Math.random()*0.96;
    py[i]=0.02+Math.random()*0.96;
    vx[i]=(Math.random()-0.5)*0.004;
    vy[i]=(Math.random()-0.5)*0.004;
    seed[i]=Math.random();
  }
}

function seedOnNodes(n,m){
  // Instant settle for reduced motion: run the same physics quietly, then freeze.
  bakeMode(n,m,toU,toX,toY);
  fieldU.set(toU);fieldX.set(toX);fieldY.set(toY);
  scatter();
  for(let k=0;k<120;k++)step(1/60);
  for(let i=0;i<COUNT;i++){vx[i]=0;vy[i]=0}
  maxSpeed=0;
}

function kick(){
  for(let i=0;i<COUNT;i++){
    if(Math.random()<0.1){
      // A few grains are thrown into the air as the pitch changes, so new nodal lines can be found.
      px[i]=0.02+Math.random()*0.96;
      py[i]=0.02+Math.random()*0.96;
      vx[i]=(Math.random()-0.5)*KICK*2;
      vy[i]=(Math.random()-0.5)*KICK*2;
      continue;
    }
    const u=sample(fieldU,px[i],py[i]);
    const amp=KICK*(0.45+0.55*Math.min(1,u*u));
    vx[i]+=(Math.random()-0.5)*amp;
    vy[i]+=(Math.random()-0.5)*amp;
  }
}

function ease(t){if(t<=0)return 0;if(t>=1)return 1;return t*t*t*(t*(t*6-15)+10)}

function step(dt){
  const h=Math.min(0.033,dt);
  const force=FORCE;
  let fastest=0;
  for(let i=0;i<COUNT;i++){
    let x=px[i],y=py[i];
    const u=sample(fieldU,x,y);
    const gx=sample(fieldX,x,y);
    const gy=sample(fieldY,x,y);
    let ax=-force*u*gx;
    let ay=-force*u*gy;
    const au=Math.abs(u);
    if(au<0.03){const s=au/0.03;ax*=s;ay*=s}
    const g2=gx*gx+gy*gy;
    if(u*u>0.25&&g2<0.04){
      ax+=(Math.random()-0.5)*0.02;
      ay+=(Math.random()-0.5)*0.02;
    }
    const j=JITTER*(0.12+0.88*Math.min(1,Math.abs(u)*2))*(morph<1?2.4:1);
    ax+=(Math.random()-0.5)*j;
    ay+=(Math.random()-0.5)*j;
    let vix=(vx[i]+ax)*DAMP;
    let viy=(vy[i]+ay)*DAMP;
    const sp=Math.hypot(vix,viy);
    if(sp>MAXV){const s=MAXV/sp;vix*=s;viy*=s}
    if(sp>fastest)fastest=sp;
    x+=vix;y+=viy;
    if(x<0){x=-x;vix=Math.abs(vix)*0.4}
    else if(x>1){x=2-x;vix=-Math.abs(vix)*0.4}
    if(y<0){y=-y;viy=Math.abs(viy)*0.4}
    else if(y>1){y=2-y;viy=-Math.abs(viy)*0.4}
    px[i]=x;py[i]=y;vx[i]=vix;vy[i]=viy;
  }
  maxSpeed=fastest;
}

function rounded(c,x,y,w,h,r){
  c.beginPath();
  if(w<=1||h<=1){c.rect(x,y,Math.max(0,w),Math.max(0,h));c.closePath();return}
  const rr=Math.max(0,Math.min(r,w/2,h/2));
  if(rr<0.5){c.rect(x,y,w,h);c.closePath();return}
  c.moveTo(x+rr,y);
  c.arcTo(x+w,y,x+w,y+h,rr);
  c.arcTo(x+w,y+h,x,y+h,rr);
  c.arcTo(x,y+h,x,y,rr);
  c.arcTo(x,y,x+w,y,rr);
  c.closePath();
}

function makeNoise(size){
  const c=document.createElement('canvas');
  c.width=c.height=size;
  const d=c.getContext('2d').createImageData(size,size);
  for(let i=0;i<d.data.length;i+=4){
    const v=118+(Math.random()*40)|0;
    d.data[i]=v+8;d.data[i+1]=v;d.data[i+2]=v-6;d.data[i+3]=22;
  }
  c.getContext('2d').putImageData(d,0,0);
  return c;
}

function drawPlate(w){
  if(!plateCan)plateCan=document.createElement('canvas');
  plateCan.width=w;plateCan.height=w;
  const c=plateCan.getContext('2d');
  c.fillStyle='#07070a';
  c.fillRect(0,0,w,w);
  const m=w*0.072,s=w-2*m,r=Math.max(14,s*0.048);
  // well vignette
  const well=c.createRadialGradient(w*0.5,w*0.46,w*0.12,w*0.5,w*0.52,w*0.74);
  well.addColorStop(0,'rgba(18,16,20,0)');
  well.addColorStop(1,'rgba(0,0,0,0.72)');
  c.fillStyle=well;
  c.fillRect(0,0,w,w);
  // drop shadow under the plate
  c.save();
  rounded(c,m,m+w*0.01,s,s,r);
  c.shadowColor='rgba(0,0,0,0.7)';
  c.shadowBlur=w*0.055;
  c.shadowOffsetY=w*0.014;
  c.fillStyle='#000';
  c.fill();
  c.restore();
  // body
  c.save();
  rounded(c,m,m,s,s,r);
  c.clip();
  const body=c.createLinearGradient(m,m,m+s*0.15,m+s);
  body.addColorStop(0,'#1c1916');
  body.addColorStop(0.4,'#121014');
  body.addColorStop(1,'#0b0a0d');
  c.fillStyle=body;
  c.fillRect(m-1,m-1,s+2,s+2);
  const key=c.createRadialGradient(m+s*0.3,m+s*0.22,s*0.04,m+s*0.32,m+s*0.3,s*0.72);
  key.addColorStop(0,'rgba(255,236,214,0.11)');
  key.addColorStop(0.4,'rgba(255,220,190,0.035)');
  key.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=key;
  c.fillRect(m,m,s,s);
  if(!noiseCan)noiseCan=makeNoise(256);
  c.globalAlpha=0.22;
  c.drawImage(noiseCan,m,m,s,s);
  c.globalAlpha=1;
  const gloss=c.createLinearGradient(m,m,m,m+s*0.3);
  gloss.addColorStop(0,'rgba(255,245,230,0.11)');
  gloss.addColorStop(1,'rgba(255,245,230,0)');
  c.fillStyle=gloss;
  c.fillRect(m,m,s,s*0.3);
  // soft inner shade at the bottom edge
  const shade=c.createLinearGradient(m,m+s*0.7,m,m+s);
  shade.addColorStop(0,'rgba(0,0,0,0)');
  shade.addColorStop(1,'rgba(0,0,0,0.28)');
  c.fillStyle=shade;
  c.fillRect(m,m+s*0.7,s,s*0.3);
  c.restore();
  // rim
  c.save();
  rounded(c,m+0.6,m+0.6,s-1.2,s-1.2,r);
  c.strokeStyle='rgba(255,232,205,0.28)';
  c.lineWidth=Math.max(1,w*0.0022);
  c.stroke();
  c.restore();
  c.save();
  rounded(c,m+2,m+2,s-4,s-4,Math.max(1,r-2));
  c.strokeStyle='rgba(0,0,0,0.35)';
  c.lineWidth=Math.max(2,w*0.006);
  c.stroke();
  c.restore();
  // outer vignette
  const vg=c.createRadialGradient(w*0.5,w*0.48,w*0.32,w*0.5,w*0.52,w*0.78);
  vg.addColorStop(0,'rgba(0,0,0,0)');
  vg.addColorStop(1,'rgba(0,0,0,0.38)');
  c.fillStyle=vg;
  c.fillRect(0,0,w,w);
}

function ensureGrain(w){
  if(!grainCan){grainCan=document.createElement('canvas');grainCtx=grainCan.getContext('2d')}
  if(grainCan.width!==w){
    grainCan.width=w;grainCan.height=w;
    grainData=grainCtx.createImageData(w,w);
    grainU32=new Uint32Array(grainData.data.buffer);
  }
}

function stamp(data,w,cx,cy,rad,r,g,b,a){
  const x0=Math.max(0,cx-rad|0),x1=Math.min(w-1,cx+rad+1|0);
  const y0=Math.max(0,cy-rad|0),y1=Math.min(w-1,cy+rad+1|0);
  const inv=1/rad;
  for(let y=y0;y<=y1;y++){
    const dy=y+0.5-cy,row=y*w;
    for(let x=x0;x<=x1;x++){
      const dx=x+0.5-cx;
      const f=1-Math.sqrt(dx*dx+dy*dy)*inv;
      if(f<=0)continue;
      const k=(row+x)<<2;
      const wt=a*f*f;
      data[k]=data[k]+r*wt;
      data[k+1]=data[k+1]+g*wt;
      data[k+2]=data[k+2]+b*wt;
      data[k+3]=data[k+3]+255*wt*0.85;
    }
  }
}

function draw(){
  if(!ctx||!canvas)return;
  const w=canvas.width;
  if(!w)return;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,w,w);
  ctx.drawImage(plateCan,0,0);
  ensureGrain(w);
  grainU32.fill(0);
  const d=grainData.data;
  const m=margin,s=plateSize;
  for(let i=0;i<COUNT;i++){
    const x=m+px[i]*s;
    const y=m+py[i]*s;
    const sd=seed[i];
    const light=0.82+0.18*(1-px[i])*(1-py[i]);
    const rad=(1.2+sd*1.55)*dpr;
    const a=0.28+sd*0.32;
    stamp(d,w,x,y,rad,255*light,232*light,204*light,a);
  }
  grainCtx.putImageData(grainData,0,0);
  ctx.save();
  rounded(ctx,m+2,m+2,s-4,s-4,Math.max(1,radius-2));
  ctx.clip();
  ctx.drawImage(grainCan,0,0);
  ctx.restore();
  if(canvas)canvas.dataset.state=morph<1?'morphing':'settled';
}

function resize(){
  if(!canvas||!canvas.parentElement)return;
  const rec=canvas.parentElement.getBoundingClientRect();
  const css=Math.round(rec.width||canvas.parentElement.clientWidth||0);
  if(css<8)return;
  dpr=Math.min(2,window.devicePixelRatio||1);
  if(css===cssW&&canvas.width===Math.round(css*dpr))return;
  cssW=css;
  const w=Math.round(css*dpr);
  canvas.width=w;canvas.height=w;
  margin=w*0.072;
  plateSize=Math.max(8,w-2*margin);
  radius=Math.max(0,Math.min(plateSize/2,Math.max(4,plateSize*0.048)));
  drawPlate(w);
  draw();
}

function attach(){
  const well=document.querySelector('.hero.live .plate-well');
  if(!well)return false;
  const placeholder=well.querySelector('canvas');
  if(!canvas){
    canvas=placeholder||document.createElement('canvas');
    canvas.id='live-hero';
    canvas.setAttribute('role','img');
    if(!canvas.getAttribute('aria-label'))canvas.setAttribute('aria-label','Sand on a vibrating plate, forming a pattern made by sound');
    ctx=canvas.getContext('2d',{alpha:false});
  }
  if(placeholder&&placeholder!==canvas)well.replaceChild(canvas,placeholder);
  else if(canvas.parentNode!==well){
    const yr=well.querySelector('.yr');
    well.insertBefore(canvas,yr||null);
  }
  resize();
  return true;
}

function setTarget(index){
  const mode=modeFor(index);
  if(targetIndex===index&&modeTo[0]===mode[0]&&modeTo[1]===mode[1])return;
  targetIndex=index;
  if(reduced){
    modeTo=mode.slice();
    bakeMode(mode[0],mode[1],toU,toX,toY);
    fieldU.set(toU);fieldX.set(toX);fieldY.set(toY);
    fromU.set(toU);fromX.set(toX);fromY.set(toY);
    seedOnNodes(mode[0],mode[1]);
    morph=1;maxSpeed=0;
    draw();
    return;
  }
  fromU.set(fieldU);fromX.set(fieldX);fromY.set(fieldY);
  bakeMode(mode[0],mode[1],toU,toX,toY);
  modeTo=mode.slice();
  morph=0;morphStart=performance.now();
  kick();
  startLoop();
}

function boot(index){
  if(!attach())return;
  booted=true;
  targetIndex=index;
  const mode=modeFor(index);
  modeTo=mode.slice();
  bakeMode(mode[0],mode[1],toU,toX,toY);
  fieldU.set(toU);fieldX.set(toX);fieldY.set(toY);
  fromU.set(toU);fromX.set(toX);fromY.set(toY);
  morph=1;
  if(reduced){seedOnNodes(mode[0],mode[1]);maxSpeed=0;draw()}
  else{scatter();startLoop()}
}

function frame(now){
  raf=0;
  if(document.hidden){lastT=now;return}
  const dt=lastT?Math.min(0.05,(now-lastT)/1000):1/60;
  lastT=now;
  if(morph<1){
    const t=ease((now-morphStart)/MORPH_MS);
    lerpFields(t);
    morph=t;
    if(t>=1)morph=1;
  }
  if(!reduced)step(dt);
  draw();
  const live=morph<1||maxSpeed>0.00025||JITTER>0;
  if(live&&!reduced)startLoop();
}

function startLoop(){
  if(reduced){draw();return}
  if(!raf)raf=requestAnimationFrame(frame);
}

function onVis(){if(!document.hidden&&!reduced){lastT=0;startLoop()}}

document.addEventListener('walk:go',e=>setTarget(e.detail.to));
document.addEventListener('walk:render',e=>{
  if(!booted)boot(e.detail.i);
  else{attach();setTarget(e.detail.i)}
});
addEventListener('resize',resize,{passive:true});
if(window.visualViewport)visualViewport.addEventListener('resize',resize,{passive:true});
document.addEventListener('visibilitychange',onVis);
new ResizeObserver(resize).observe(document.documentElement);

window.__cymatics={
  get settled(){return morph>=1&&maxSpeed<0.0018},
  get morph(){return morph},
  get count(){return COUNT},
  get mode(){return modeTo.slice()},
  get state(){return morph<1?'morphing':'settled'},
  get reduced(){return reduced}
};

// walk.js already ran render(0) before this file; catch up if the event was missed.
if(window.__state)boot(window.__state.i);
})();
