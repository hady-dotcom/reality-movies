// Procedural pictures for the universe film-walk. Each scene draws one 800x600 frame; nothing is loaded from outside.
(function(){
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect){CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.max(0,Math.min(Array.isArray(r)?r[0]:r||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()}}
const TAU=Math.PI*2,W=800,H=600,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const C={},once=(k,f)=>C[k]||(C[k]=f());
const FONT='-apple-system,"SF Pro Text",Inter,system-ui,sans-serif';
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
const bg=(c,a='#0b1233',b='#02030a')=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)};
const glow=(c,x,y,r,col,a=1)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
const dot=(c,x,y,r,col='#fff',a=1)=>{c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.globalAlpha=1};
const txt=(c,s,x,y,size=28,col='#eef1fb',al='left')=>{c.font=`600 ${size}px ${FONT}`;c.textAlign=al;c.textBaseline='middle';c.lineJoin='round';c.lineWidth=7;c.strokeStyle='rgba(2,3,10,.85)';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
const line=(c,x1,y1,x2,y2,col='rgba(255,255,255,.5)',w=2,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([])};
const ring=(c,x,y,r,col,w=2,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.setLineDash([])};
const arrow=(c,x1,y1,x2,y2,col,w=3,h=12)=>{line(c,x1,y1,x2,y2,col,w);const a=Math.atan2(y2-y1,x2-x1);c.fillStyle=col;c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-h*Math.cos(a-.45),y2-h*Math.sin(a-.45));c.lineTo(x2-h*Math.cos(a+.45),y2-h*Math.sin(a+.45));c.closePath();c.fill()};
const stars=(k,n,seed,x0=0,y0=0,w=W,h=H)=>once(k,()=>{const r=rng(seed);return Array.from({length:n},()=>({x:x0+r()*w,y:y0+r()*h,s:.5+r()*1.6,p:r()*TAU,c:r()}))});
const tw=(c,arr,t,a=1)=>{for(const s of arr){const b=.55+.45*Math.sin(t*1.3+s.p);dot(c,s.x,s.y,s.s,s.c>.8?'#ffd9a8':s.c<.3?'#bcd4ff':'#ffffff',a*b*(.35+s.s/3))}};
// tilted two-arm spiral galaxy
function spiral(c,x,y,r,rot,tilt,col=[190,210,255],seed=3,arms=2,n=170){const R=rng(seed);c.save();c.translate(x,y);c.rotate(rot);c.scale(1,Math.cos(tilt));glow(c,0,0,r*.9,col,.28);glow(c,0,0,r*.3,[255,236,200],.85);
 for(let i=0;i<n;i++){const a=R()*arms|0,u=Math.pow(R(),.8),th=u*5.2+a*TAU/arms+ (R()-.5)*.35,rr=u*r;dot(c,Math.cos(th)*rr,Math.sin(th)*rr,.8+R()*1.6*(r/90+.4),i%5?'#fff':rgba(col,1),.25+.5*(1-u))}c.restore()}
const ell=(c,x,y,rx,ry,rot,col,a)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(rx,ry);glow(c,0,0,1,col,a);c.restore()};
const SC={};

/* 0 intro: the camera keeps pulling back; three lenses */
SC[0]=(c,t)=>{bg(c,'#0c1440','#02030a');const st=stars('s0',230,7);
 for(const s of st){const p=(s.c+t*.035*(.5+s.s*.4))%1,r=Math.pow(p,1.7)*560,a=s.p;dot(c,400+Math.cos(a)*r,285+Math.sin(a)*r*.82,s.s*(.4+p*1.4),'#fff',Math.min(1,p*3)*(1-p*.4))}
 const cols=[[90,160,255],[168,120,255],[255,110,110]];
 for(let k=0;k<3;k++){const p=((t*.16)+k/3)%1,r=20+p*330;ring(c,400,285,r,rgba(cols[k],(1-p)*.85),3)}
 glow(c,400,285,50,[255,255,255],.5);dot(c,400,285,6,'#fff');txt(c,'you',400,330,28,'#fff','center');
 const items=[['a new tool','#5aa0ff',40],['a new word','#b38aff',255],['the sky answers back','#ff7f7f',470]];
 for(const[s,col,x]of items){dot(c,x,552,9,col);txt(c,s,x+20,552,28)}};

/* 1 Galileo: the same sky, two ways */
SC[1]=(c,t)=>{bg(c,'#0a1030','#02030a');const R=once('g1',()=>{const r=rng(11);const bright=Array.from({length:70},()=>{const a=r()*TAU,d=Math.sqrt(r())*165;return{x:Math.cos(a)*d,y:Math.sin(a)*d,s:.8+r()*2}});
 const band=Array.from({length:700},()=>{const u=(r()-.5)*400,v=(r()+r()+r()-1.5)*34;const ang=-.55;return{x:Math.cos(ang)*u-Math.sin(ang)*v,y:Math.sin(ang)*u+Math.cos(ang)*v,s:.4+r()*.9}});return{bright,band}});
 const eye=(cx,cy,rad,tele)=>{c.save();c.beginPath();c.arc(cx,cy,rad,0,TAU);c.clip();const g=c.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,'#0d1840');g.addColorStop(1,'#04060f');c.fillStyle=g;c.fillRect(cx-rad,cy-rad,2*rad,2*rad);
  c.translate(cx,cy);for(let k=-6;k<=6;k++){const u=k*30;glow(c,Math.cos(-.55)*u,Math.sin(-.55)*u,70,[170,190,240],tele?.035:.13)}
  const nb=tele?R.bright.length:34;for(let i=0;i<nb;i++){const s=R.bright[i];dot(c,s.x,s.y,tele?s.s:s.s*.9,'#fff',.85)}
  if(tele){for(const s of R.band)dot(c,s.x,s.y,s.s,'#dfe8ff',.75);
   const jx=-70,jy=-78;glow(c,jx,jy,50,[255,220,170],.35);dot(c,jx,jy,17,'#e9c99a');c.save();c.beginPath();c.arc(jx,jy,17,0,TAU);c.clip();for(const b of[-8,0,8])line(c,jx-17,jy+b,jx+17,jy+b,'rgba(150,100,60,.5)',3);c.restore();
   [[30,1.7,0],[48,1.1,1.5],[74,.7,3.1],[118,.42,4.6]].forEach(([a,w,p])=>dot(c,jx+a*Math.cos(w*t+p)*(a>0?1:0),jy+1.5*Math.sin(t+p),4,'#fff',.95));}
  c.restore();ring(c,cx,cy,rad,'rgba(210,220,255,.55)',4)};
 eye(205,285,180,0);eye(595,285,180,1);txt(c,'naked eye',205,515,30,'#eef1fb','center');txt(c,'telescope',595,515,30,'#eef1fb','center');
 txt(c,'Jupiter',595-70+0,285-78-34,26,'#ffe6c2','center')};

/* 2 Kant: our disc and other discs far away */
SC[2]=(c,t)=>{bg(c,'#0a0e2a','#02030a');tw(c,stars('s2',90,21),t,.6);
 const isl=once('i2',()=>{const r=rng(5);return Array.from({length:8},(_,i)=>({x:90+r()*620,y:70+r()*430,s:20+r()*40,tl:r()*1.2,p:r()*TAU,rot:(r()-.5)*1.2}))});
 for(const o of isl){if(Math.abs(o.x-330)<150&&Math.abs(o.y-310)<60)continue;const tl=.35+.3*Math.sin(t*.25+o.p);ell(c,o.x,o.y,o.s,o.s*tl*.35+3,o.rot,[190,205,255],.55);glow(c,o.x,o.y,o.s*.3,[255,236,200],.7)}
 ell(c,330,310,215,34,-.12,[170,195,255],.55);ell(c,330,310,130,16,-.12,[255,236,200],.55);glow(c,330,310,44,[255,240,210],.9);
 dot(c,405,317,6,'#ffd479');txt(c,'us',428,350,28,'#ffd479');
 txt(c,'?',690,150,64,'rgba(255,255,255,.7)','center')};

/* 3 Bessel: parallax */
SC[3]=(c,t)=>{bg(c,'#091030','#02030a');tw(c,stars('s3',60,31,420,20,380,260),t,.55);
 const S={x:170,y:215},Rr=105,P={x:530,y:215},th=t*.7,E={x:S.x+Rr*Math.cos(th),y:S.y+Rr*Math.sin(th)};
 line(c,760,40,760,390,'rgba(255,255,255,.18)',2,[6,8]);const bgs=[70,125,215,290,345].map((y,i)=>y);bgs.forEach(y=>dot(c,760,y,3,'#cfd8ff',.9));
 ring(c,S.x,S.y,Rr,'rgba(255,255,255,.35)',2,[6,6]);glow(c,S.x,S.y,60,[255,200,110],.8);dot(c,S.x,S.y,17,'#ffd479');txt(c,'Sun',S.x,S.y-42,26,'#ffd479','center');
 const k=(760-E.x)/(P.x-E.x),hy=E.y+k*(P.y-E.y);line(c,E.x,E.y,760,hy,'rgba(120,190,255,.7)',2);dot(c,760,hy,6,'#7fd6ff');
 glow(c,P.x,P.y,36,[255,255,255],.9);dot(c,P.x,P.y,9,'#fff');txt(c,'near star',P.x,P.y-38,26,'#fff','center');
 dot(c,E.x,E.y,11,'#4aa3ff');dot(c,E.x-3,E.y-3,4,'#9fe08c');txt(c,'Earth',E.x,E.y+(E.y>S.y?32:-30),26,'#9fd0ff','center');
 line(c,40,425,760,425,'rgba(255,255,255,.2)',1);txt(c,'what the sky looks like',40,455,26,'#c9d2ee');
 const sx=400+(hy-215)*.9;for(let i=0;i<6;i++)dot(c,110+i*118,520,3.4,'#cfd8ff',.85);
 glow(c,sx,520,28,[255,255,255],.8);dot(c,sx,520,8,'#fff');arrow(c,sx-60,556,sx+60,556,'rgba(255,212,121,.0)',1);
 txt(c,'the star seems to shift',400,575,24,'#ffd479','center')};

/* 4 Leavitt: slow blink = bright */
SC[4]=(c,t)=>{bg(c,'#0a0f2c','#02030a');
 const rows=[[165,5,4.0,'slow, bright'],[320,3,2.0,'medium'],[470,1.6,1.0,'fast, dim']];
 rows.forEach(([y,s,p,l],i)=>{const ph=.5+.5*Math.sin(t*TAU/p);const a=.35+.65*ph;glow(c,110,y,40+s*22*a,[255,225,170],.18+.7*a*(s/5+.3));dot(c,110,y,s*(2.6+ph*1.2),'#fff3d6',.95);txt(c,l,200,y,26,'#c9d2ee')});
 const X0=420,Y0=480,w=330,h=370;line(c,X0,Y0,X0+w,Y0,'rgba(255,255,255,.5)',2);line(c,X0,Y0,X0,Y0-h,'rgba(255,255,255,.5)',2);
 txt(c,'slower blink →',X0+w,Y0+34,24,'#c9d2ee','right');txt(c,'brighter ↑',X0-8,Y0-h-24,24,'#c9d2ee','left');
 const pts=once('p4',()=>{const r=rng(9);return Array.from({length:25},(_,i)=>{const u=i/24;return{u,y:u+(r()-.5)*.09}})});
 const n=Math.floor(clamp((t%9)/5)*25);for(let i=0;i<n;i++){const p=pts[i];dot(c,X0+30+p.u*(w-60),Y0-30-p.y*(h-80),6,'#ffd479',.95)}
 if(n>=25)line(c,X0+30,Y0-30,X0+w-30,Y0-h+50,'rgba(120,190,255,.75)',3,[10,8])};

/* 5 Great Debate: Shapley's huge Milky Way vs Curtis's small one, side by side, same scale */
SC[5]=(c,t)=>{bg(c,'#0a1030','#02030a');tw(c,stars('s5',70,41),t,.35);
 const S=0.0005,cy=336,L=206,Rr=594,todayR=1e5*S,shapR=3e5*S,curR=3e4*S;
 const sp=once('sp5',()=>{const r=rng(17);return Array.from({length:6},(_,i)=>({a:i/6*TAU+.4,f:.42+r()*.42,g:1.22+r()*.42,rot:r()*3,tl:.5+r()*.6}))});
 const sun=(x,f)=>dot(c,x+shapR*f,cy,4,'#ffd479');
 const today=(x)=>{ring(c,x,cy,todayR,'rgba(255,212,121,.8)',2,[5,6])};
 // left: Shapley
 glow(c,L,cy,shapR*1.05,[150,185,255],.2);ring(c,L,cy,shapR,'rgba(190,210,255,.9)',3);
 for(const o of sp){const d=shapR*o.f,x=L+Math.cos(o.a)*d,y=cy+Math.sin(o.a)*d*.92;spiral(c,x,y,18,o.rot+t*.1,o.tl,[200,215,255],20+(o.a*10|0),2,60)}
 today(L);sun(L,.62);
 txt(c,'Shapley: 300,000 ly',L,150,26,'#fff','center');
 txt(c,'spirals are inside',L,566,26,'#c9d2ee','center');
 // right: Curtis
 glow(c,Rr,cy,todayR*1.05,[150,185,255],.12);ring(c,Rr,cy,curR,'rgba(190,210,255,.95)',3);
 for(const o of sp){const d=todayR*o.g*1.08,x=Rr+Math.cos(o.a)*d,y=cy+Math.sin(o.a)*d*.92;if(x<410||x>790||y<95||y>540)continue;spiral(c,x,y,18,o.rot+t*.1,o.tl,[200,215,255],20+(o.a*10|0),2,60)}
 today(Rr);dot(c,Rr,cy,4,'#ffd479');
 txt(c,'Curtis: 30,000 ly',Rr,150,26,'#fff','center');
 txt(c,'spirals are outside',Rr,566,26,'#c9d2ee','center');
 // divider + today key
 line(c,400,130,400,540,'rgba(255,255,255,.12)',1,[3,7]);
 c.setLineDash([4,5]);ring(c,332,520,11,'rgba(255,212,121,.9)',2,[4,5]);c.setLineDash([]);
 txt(c,'today: 100,000',352,520,22,'#ffd479','left')};

/* 6 Hubble 1925: Andromeda is far outside the Milky Way */
SC[6]=(c,t)=>{bg(c,'#0a0f2d','#02030a');tw(c,stars('s6',70,51),t,.4);
 const x0=95,sc=.6/1;const cx=x0+930*sc*0.0+0;const mw=90;
 ring(c,x0+mw,380,mw,'rgba(255,212,121,.85)',3,[7,6]);spiral(c,x0+mw,380,55,t*.1,.9,[200,215,255],61,2,90);txt(c,'Milky Way',x0+mw,495,24,'#ffd479','center');
 txt(c,'(Shapley’s size)',x0+mw,525,22,'#c9d2ee','center');
 const ax=640,ay=380;arrow(c,x0+mw+mw+8,ay+4,ax-86,ay+4,'rgba(255,255,255,.7)',3);txt(c,'930,000 light-years',(x0+2*mw+ax-86)/2,ay+38,26,'#fff','center');
 spiral(c,ax,ay,88,.5+t*.02,1.1,[200,220,255],62,2,300);
 const cep=once('ce',()=>1);const ph=((t%3.1)/3.1);const wave=ph<.2?ph/.2:1-(ph-.2)/.8*.9;
 ring(c,ax-18,ay-26,10+wave*4,'rgba(255,255,255,.9)',2);glow(c,ax-18,ay-26,16+wave*20,[255,240,200],.5+.5*wave);dot(c,ax-18,ay-26,3+wave*3,'#fff');
 // light curve panel
 c.fillStyle='rgba(8,12,34,.75)';c.beginPath();c.roundRect(410,30,370,175,16);c.fill();
 txt(c,'one star in Andromeda',430,58,24,'#fff');
 line(c,434,176,760,176,'rgba(255,255,255,.4)',2);line(c,434,176,434,88,'rgba(255,255,255,.4)',2);
 c.strokeStyle='#ffd479';c.lineWidth=3;c.beginPath();const cyc=ph;for(let i=0;i<=310;i++){const u=i/310,pp=(u*2.2)%1,v=pp<.2?pp/.2:1-(pp-.2)/.8*.9;const x=440+u*310,y=170-v*64;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
 const cu=((t*.12)%1)*310,pp2=((cu/310)*2.2)%1,vv=pp2<.2?pp2/.2:1-(pp2-.2)/.8*.9;dot(c,440+cu,170-vv*64,7,'#fff');
 txt(c,'31 days',760,194,22,'#c9d2ee','right');
 line(c,x0+mw*2,230,x0+mw*2,380-mw,'rgba(0,0,0,0)',1)};

/* 7 Hubble 1929: still, then spreading */
SC[7]=(c,t)=>{bg(c,'#0a0f2d','#02030a');const g=once('g7',()=>{const r=rng(77);return Array.from({length:46},()=>{const a=r()*TAU,d=40+Math.pow(r(),.8)*300;return{a,d,rot:r()*3,tl:.3+r()*.7,s:7+r()*7}})});
 const T=11,u=t%T,still=u<2.5,e=sm((u-2.5)/5.5),fade=u>10?1-(u-10):1,k=e;const cx=330,cy=300,ex=1+k*1.25;
 for(const o of g){const d=o.d*ex,x=cx+Math.cos(o.a)*d*1.0,y=cy+Math.sin(o.a)*d*.9;if(x<15||x>785||y<15||y>585)continue;const red=clamp(k*o.d/260);
  const col=[Math.round(lerp(190,255,red)),Math.round(lerp(210,120,red)),Math.round(lerp(255,100,red))];ell(c,x,y,o.s*2.3,o.s*1.1*o.tl+3,o.rot,col,1*fade);glow(c,x,y,o.s*.9,[255,255,255],.55*fade);
  if(k>.05&&d>70){const L=Math.min(60,(o.d*.2*k)+4);arrow(c,x,y,x+Math.cos(o.a)*L,y+Math.sin(o.a)*L*.9,rgba(col,.8*fade),2,7)}}
 dot(c,cx,cy,7,'#fff');txt(c,'us',cx+14,cy+26,24,'#fff');
 c.fillStyle='rgba(8,12,34,.8)';c.beginPath();c.roundRect(545,375,235,200,14);c.fill();
 line(c,575,545,760,545,'rgba(255,255,255,.5)',2);line(c,575,545,575,420,'rgba(255,255,255,.5)',2);
 const pts=once('p7',()=>{const r=rng(8);return Array.from({length:14},(_,i)=>{const x=i/13;return[x,x+(r()-.5)*.14]})});
 pts.forEach(([x,y],i)=>{if(k>i/14)dot(c,585+x*165,540-clamp(y)*115,4,'#ffd479')});if(k>.5)line(c,585,540,750,425,'rgba(255,255,255,.7)',2,[6,6]);
 txt(c,'speed',570,405,22,'#c9d2ee');txt(c,'distance →',760,562,22,'#c9d2ee','right');
 txt(c,still?'1917: holds still':'1929: spreading',785,40,30,still?'#ffd479':'#ff9d8a','right');
};

/* 8 age bars */
SC[8]=(c,t)=>{bg(c,'#0a0f2d','#02030a');const T=14,u=t%T,sc=38;const rows=[['Earth',4.54,'#6fcf97',0],['1929',2,'#ff7a7a',1],['1952',4,'#ffb86b',3],['1958',13,'#7fd6ff',5],['today',13.8,'#ffffff',7.2]];
 const x0=190;rows.forEach(([l,v,col,st],i)=>{const y=135+i*85,p=sm((u-st)/1.8),w=v*sc*(i?p:Math.min(1,sm(u/1.5)));c.fillStyle='rgba(255,255,255,.07)';c.fillRect(x0,y-20,13.8*sc,40);c.fillStyle=col;c.fillRect(x0,y-20,w,40);txt(c,l,x0-14,y,28,'#eef1fb','right');if(w>8)txt(c,(v)+' B',Math.max(x0+w+12,x0+60),y,26,'#eef1fb')});
 const ex=x0+4.54*sc;line(c,ex,95,ex,530,'rgba(111,207,151,.9)',2,[7,7]);txt(c,'Earth’s age now',ex+8,552,22,'#6fcf97','left');
 if(u>2&&u<8){txt(c,'younger than the Earth?',x0+2*sc+16,135+85+32,22,'#ff9d8a')}
 if(u>6.5){txt(c,'older than the Earth',x0+13*sc-10,135+3*85+32,22,'#9fe0ff','right')}};

/* 9 dark matter */
SC[9]=(c,t)=>{bg(c,'#0a0f2d','#02030a');tw(c,stars('s9',60,91),t,.4);const cx=215,cy=310;
 glow(c,cx,cy,230,[70,110,255],.4);glow(c,cx,cy,160,[90,130,255],.3);
 const st=once('st9',()=>{const r=rng(14);return Array.from({length:240},()=>{const rr=12+Math.pow(r(),.9)*130;return{rr,a:r()*TAU,s:.8+r()*1.4}})});
 for(const s of st){const w=rr=>1.5/(1+rr/45);const a=s.a+t*w(s.rr)*1.2;dot(c,cx+Math.cos(a)*s.rr,cy+Math.sin(a)*s.rr*.55,s.s,'#fff',.8)}
 glow(c,cx,cy,36,[255,236,200],.9);
 ring(c,cx,cy,235,'rgba(130,160,255,.5)',2,[4,8]);txt(c,'unseen mass',cx,cy+228,24,'#9bb4ff','center');
 const gx=450,gy=430,gw=320,gh=300;line(c,gx,gy,gx+gw,gy,'rgba(255,255,255,.5)',2);line(c,gx,gy,gx,gy-gh,'rgba(255,255,255,.5)',2);
 txt(c,'distance from centre →',gx+gw,gy+32,22,'#c9d2ee','right');txt(c,'speed ↑',gx,gy-gh-22,22,'#c9d2ee');
 const draw=(f,col,dash,upto)=>{c.strokeStyle=col;c.lineWidth=4;c.setLineDash(dash||[]);c.beginPath();for(let i=0;i<=60*upto;i++){const u=i/60,x=gx+10+u*(gw-20),y=gy-10-f(u)*(gh-60);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.setLineDash([])};
 const pr=clamp((t%8)/3);draw(u=>.55*Math.pow(1-u*.55,.5)*Math.min(1,u*5)+.05*(1-Math.min(1,u*5)),'#ff8d8d',[10,8],pr);draw(u=>.62*Math.min(1,u*5)+.04,'#7fd6ff',null,clamp(pr*1.3));
 txt(c,'expected',gx+gw-6,gy-gh+110,22,'#ff9d9d','right');txt(c,'measured',gx+gw-6,gy-gh+60,22,'#7fd6ff','right')};

/* 10 CMB */
SC[10]=(c,t)=>{bg(c,'#070a20','#02030a');const m=once('cmb',()=>{const w=320,h=160,o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d'),im=x.createImageData(w,h),r=rng(1965);
  const K=Array.from({length:70},()=>{const a=r()*TAU,b=Math.acos(2*r()-1),k=6+r()*r()*34;return{x:Math.sin(b)*Math.cos(a)*k,y:Math.sin(b)*Math.sin(a)*k,z:Math.cos(b)*k,p:r()*TAU,a:(.25+r())/Math.sqrt(1+k/6)}});
  const pal=v=>{v=clamp((v+1)/2);const stops=[[0,[16,40,150]],[.28,[40,110,230]],[.45,[180,225,250]],[.55,[255,245,200]],[.72,[255,170,70]],[1,[200,30,20]]];for(let i=1;i<stops.length;i++)if(v<=stops[i][0]){const[a0,c0]=stops[i-1],[a1,c1]=stops[i],f=(v-a0)/(a1-a0);return c0.map((q,j)=>q+(c1[j]-q)*f)}return stops[5][1]};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=(i/w)*2-1,Y=(j/h)*2-1,q=Y,th=Math.asin(q),cosT=Math.cos(th);const ok=X*X+Y*Y<=1;const idx=(j*w+i)*4;if(!ok){im.data[idx+3]=0;continue}
   const phi=Math.asin((2*th+Math.sin(2*th))/Math.PI)||0;const lam=Math.PI*X/(2*Math.sqrt(Math.max(1e-6,1-Y*Y)))*0+(X*Math.PI)/(Math.max(.08,Math.sqrt(1-Y*Y)));
   const nx=Math.cos(th)*Math.cos(lam),ny=Math.cos(th)*Math.sin(lam),nz=Math.sin(th);let v=0;for(const k of K)v+=k.a*Math.cos(k.x*nx+k.y*ny+k.z*nz+k.p);v/=4.4;const[R,G,B]=pal(v);im.data[idx]=R;im.data[idx+1]=G;im.data[idx+2]=B;im.data[idx+3]=255}
  x.putImageData(im,0,0);const g=document.createElement('canvas');g.width=750;g.height=450;const gx=g.getContext('2d');gx.shadowColor='rgba(120,150,255,.5)';gx.shadowBlur=30;gx.imageSmoothingEnabled=true;gx.drawImage(o,60,60,630,330);return g});
 c.imageSmoothingEnabled=true;const k=.9+.015*Math.sin(t*.4);c.save();c.translate(400,255);c.scale(k,k);c.drawImage(m,-375,-225,750,450);c.restore();
 // horn antenna
 c.save();c.translate(190,520);c.rotate(-.5);const hg=c.createLinearGradient(-130,-60,130,60);hg.addColorStop(0,'#33406a');hg.addColorStop(1,'#5d6ea3');c.fillStyle=hg;c.strokeStyle='#a9b8e6';c.lineWidth=3;c.beginPath();c.moveTo(-130,-16);c.lineTo(120,-72);c.lineTo(120,72);c.lineTo(-130,16);c.closePath();c.fill();c.stroke();
 c.fillStyle='#0b1030';c.beginPath();c.ellipse(120,0,22,72,0,0,TAU);c.fill();c.stroke();c.restore();line(c,150,545,110,590,'#8ea0d0',4);line(c,190,545,230,590,'#8ea0d0',4);
 txt(c,'radio horn, Holmdel',360,540,26,'#c9d2ee');txt(c,'a hiss: 3.5 K',360,574,26,'#ffd479')};

/* 11 Hubble Deep Field */
SC[11]=(c,t)=>{bg(c,'#04060f','#02030a');const f=once('hdf',()=>{const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d'),r=rng(1995);x.fillStyle='#02030a';x.fillRect(0,0,W,H);
  for(let i=0;i<560;i++){const px=r()*W,py=r()*H,s=1.5+Math.pow(r(),3)*20,ty=r(),col=ty<.35?[255,200,140]:ty<.75?[170,200,255]:[255,150,150];x.save();x.translate(px,py);x.rotate(r()*3);
   if(ty<.35){x.scale(1,.55+r()*.4);glow(x,0,0,s*1.4,col,.95)}else if(ty<.75){x.scale(1,.35+r()*.6);glow(x,0,0,s*1.2,col,.5);for(let q=0;q<10;q++){const th=q*.7+(i%3),rr=s*(q/10+.2);dot(x,Math.cos(th)*rr,Math.sin(th)*rr,Math.max(.7,s/9),'#fff',.7)}}
   else{for(let q=0;q<4;q++)glow(x,(r()-.5)*s,(r()-.5)*s,s*.5,col,.7)}x.restore()}
  for(let i=0;i<5;i++){const px=60+r()*680,py=40+r()*520;glow(x,px,py,22,[255,255,255],.35);x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;x.beginPath();x.moveTo(px-24,py);x.lineTo(px+24,py);x.moveTo(px,py-24);x.lineTo(px,py+24);x.stroke();dot(x,px,py,3.2)}
  return o});
 const T=11,u=t%T,z=sm((u-3)/4.5),fade=u>10?1-(u-10):1;const bx=470,by=300;
 const skyA=1-sm((z-.15)/.35),sk=lerp(1,60,z);
 c.save();c.globalAlpha=skyA;c.translate(bx,by);c.scale(sk,sk);c.translate(-bx,-by);tw(c,stars('s11',70,111),t,.7);c.restore();
 if(skyA>.02){c.globalAlpha=skyA;dot(c,190,300,92,'#e9e7df');for(const[x,y,r]of[[160,270,16],[215,330,22],[170,335,10],[225,265,9]])dot(c,x,y,r,'rgba(160,158,150,.55)');ring(c,190,300,92,'rgba(255,255,255,.4)',2);txt(c,'full Moon',190,420,26,'#eef1fb','center');
  c.strokeStyle='#ffd479';c.lineWidth=2.5;c.strokeRect(bx-7,by-7,14,14);arrow(c,bx+80,by-70,bx+12,by-12,'#ffd479',2.5,10);txt(c,'one tiny patch',bx+90,by-86,26,'#ffd479','left');c.globalAlpha=1}
 const fa=sm((z-.25)/.4)*fade,fs=lerp(14/W*1.1,1,sm((z-.05)/.9));c.save();c.globalAlpha=fa;c.translate(bx,by);c.scale(fs,fs);c.translate(-W/2,-H/2);if(fs<.99){c.beginPath();c.rect(0,0,W,H);c.clip()}c.drawImage(f,0,0);c.restore();
 if(z>.9){txt(c,'about 3,000 galaxies',400,566,30,'#fff','center')}};

/* 12 dark energy */
SC[12]=(c,t)=>{bg(c,'#0a0f2d','#02030a');
 txt(c,'fainter than expected',235,130,24,'#fff','center');txt(c,'speeding up',605,130,24,'#fff','center');
 // left: brightness vs distance
 const lx=45,ly=430,lw=330,lh=250;line(c,lx,ly,lx+lw,ly,'rgba(255,255,255,.5)',2);line(c,lx,ly,lx,ly-lh,'rgba(255,255,255,.5)',2);txt(c,'farther →',lx+lw,ly+28,20,'#c9d2ee','right');txt(c,'dimmer ↓',lx+6,ly-lh-14,20,'#c9d2ee');
 c.strokeStyle='#ff9d9d';c.lineWidth=3;c.setLineDash([9,7]);c.beginPath();for(let i=0;i<=40;i++){const u=i/40;const x=lx+10+u*(lw-20),y=ly-190+Math.pow(u,.8)*150;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();c.setLineDash([]);
 txt(c,'predicted',lx+lw-4,ly-150,20,'#ff9d9d','right');
 const sn=once('sn',()=>{const r=rng(1998);return Array.from({length:30},(_,i)=>{const u=.06+i/30*.9;return{u,d:.045+u*.12+(r()-.5)*.03}})});
 const nn=Math.floor(clamp((t%9)/4)*30);for(let i=0;i<nn;i++){const s=sn[i],x=lx+10+s.u*(lw-20),y=ly-190+Math.pow(s.u,.8)*150+s.d*220;dot(c,x,y,6.5,'#ffd479')}
 if(nn>20)txt(c,'actual',lx+lw-4,ly-30,20,'#ffd479','right');
 // right: size vs time
 const rx=440,ry=430,rw=330,rh=250;line(c,rx,ry,rx+rw,ry,'rgba(255,255,255,.5)',2);line(c,rx,ry,rx,ry-rh,'rgba(255,255,255,.5)',2);txt(c,'time →',rx+rw,ry+28,20,'#c9d2ee','right');txt(c,'size ↑',rx+6,ry-rh-14,20,'#c9d2ee');
 const f=u=>{const a=Math.pow(u,.55)*.78+Math.pow(Math.max(0,u-.6)/.4,2.2)*.52;return a};
 const pr=clamp((t%9)/5);c.strokeStyle='#7fd6ff';c.lineWidth=4;c.beginPath();for(let i=0;i<=80*pr;i++){const u=i/80,x=rx+10+u*(rw-20),y=ry-10-f(u)*(rh-30);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
 const ux=rx+10+.65*(rw-20);line(c,ux,ry,ux,ry-rh+20,'rgba(255,255,255,.35)',2,[4,6]);if(pr>.65)txt(c,'9 billion years',ux-6,ry-rh+10,20,'#c9d2ee','right');
 const q=Math.min(pr,1);dot(c,rx+10+q*(rw-20),ry-10-f(q)*(rh-30),7,'#fff');
 // the constant
 const cr=sm((t%9-5)/1.2);if(cr>0){c.globalAlpha=cr;ring(c,rx+rw-48,ry-rh+82,34,'rgba(255,180,120,.9)',3);txt(c,'Λ',rx+rw-48,ry-rh+82,40,'#ffb478','center');txt(c,'Einstein’s term?',rx+rw-8,ry-rh+138,20,'#ffb478','right');c.globalAlpha=1}
 txt(c,'what pushes? unknown: “dark energy”',400,560,26,'#eef1fb','center')};

/* 13 Planck 2013 */
SC[13]=(c,t)=>{bg(c,'#080c26','#02030a');const web=once('web',()=>{const r=rng(13);const nodes=Array.from({length:60},()=>({x:r()*1300-250,y:r()*900-150}));const pts=[];for(let i=0;i<nodes.length;i++){const a=nodes[i];for(let j=0;j<4;j++){const b=nodes[(i*7+j*13+3)%nodes.length];const d=Math.hypot(a.x-b.x,a.y-b.y);if(d>560)continue;const n=Math.floor(d/5);for(let q=0;q<n;q++){const u=q/n;pts.push({x:a.x+(b.x-a.x)*u+(r()-.5)*14,y:a.y+(b.y-a.y)*u+(r()-.5)*14,s:.6+r()*1.3,c:r()})}}}return pts});
 const cx=470,cy=285,R=225;
 const G=once('web13g',()=>{const gs={};for(const p of web){if(p.x<0||p.x>W||p.y<0||p.y>H)continue;const inside=Math.hypot(p.x-470,p.y-285)<225?1:0,warm=p.c>.7?1:0,ph=(p.c*20)%TAU,b=Math.floor(ph/TAU*4),key=inside+'-'+warm+'-'+b;const g=gs[key]||(gs[key]={inside,warm,ph:(b+.5)*TAU/4,path:new Path2D()});const r=p.s*(inside?1:.8);g.path.moveTo(p.x+r,p.y);g.path.arc(p.x,p.y,r,0,TAU)}return Object.values(gs)});
 for(const g of G){c.globalAlpha=(g.inside?.9:.28)*(.7+.3*Math.sin(t+g.ph));c.fillStyle=g.warm?'#ffd9a8':'#bcd0ff';c.fill(g.path)}c.globalAlpha=1;
 ring(c,cx,cy,R,'rgba(255,255,255,.7)',3,[10,9]);glow(c,cx,cy,30,[255,255,255],.7);dot(c,cx,cy,5,'#ffd479');
 arrow(c,cx-R+6,cy,cx+R-6,cy,'rgba(255,255,255,.0)',1);
 line(c,cx-R,cy+R*0+0,cx+R,cy,'rgba(0,0,0,0)',1);
 txt(c,'93 billion light-years',cx,cy-52,28,'#fff','center');line(c,cx-R+14,cy-26,cx+R-14,cy-26,'rgba(255,255,255,.8)',2);dot(c,cx-R+14,cy-26,4);dot(c,cx+R-14,cy-26,4);
 txt(c,'us',cx,cy+30,24,'#ffd479','center');
 const dx=100,dy=505,dr=46,vals=[[4.9,'#ffffff','ordinary 5%'],[26.8,'#6a8dff','dark matter 27%'],[68.3,'#4a4f66','dark energy 68%']];let a=-Math.PI/2;vals.forEach(([v,col])=>{const b=a+v/100*TAU;c.fillStyle=col;c.beginPath();c.arc(dx,dy,dr,a,b);c.arc(dx,dy,dr*.55,b,a,true);c.closePath();c.fill();a=b});
 vals.forEach(([,col,l],i)=>{dot(c,170,468+i*34,7,col);txt(c,l,186,468+i*34,22,'#eef1fb')});
 txt(c,'age: 13.8 billion years',400,574,24,'#c9d2ee','center')};

/* 14 Webb */
SC[14]=(c,t)=>{bg(c,'#060818','#02030a');const hex=(x,y,r,fill)=>{c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle='rgba(60,40,10,.8)';c.lineWidth=2;c.stroke()};
 const mx=190,my=215,hr=36;const hs=hr*Math.sqrt(3);const ax=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];const cells=[];ax.forEach(([q,r])=>cells.push([q,r]));for(let i=0;i<6;i++){const[q,r]=ax[i],[q2,r2]=ax[(i+1)%6];cells.push([q*2,r*2]);cells.push([q+q2,r+r2])}
 cells.forEach(([q,r],i)=>{const x=mx+hs*(q+r/2),y=my+hs*(r*Math.sqrt(3)/2)*(2/Math.sqrt(3))*.5*Math.sqrt(3)/1;const px=mx+hr*Math.sqrt(3)*(q+r/2),py=my+hr*1.5*r;const sh=.5+.5*Math.sin(t*.8+i*.5);const g=c.createLinearGradient(px-hr,py-hr,px+hr,py+hr);g.addColorStop(0,`rgb(${240+sh*10|0},${200+sh*20|0},${90+sh*20|0})`);g.addColorStop(1,'rgb(176,128,40)');hex(px,py,hr-1,g)});
 txt(c,'Webb’s mirror: 18 gold segments',mx,my+235,24,'#ffd479','center');
 const px0=360,py0=40,pw=410,ph=370;c.save();c.beginPath();c.roundRect(px0,py0,pw,ph,18);c.clip();c.fillStyle='#030411';c.fillRect(px0,py0,pw,ph);
 const g=once('wf',()=>{const r=rng(14);return Array.from({length:260},()=>({x:r()*pw,y:r()*ph,s:.8+Math.pow(r(),3)*5,c:r()}))});
 for(const o of g)glow(c,px0+o.x,py0+o.y,o.s*2,o.c<.6?[255,150,110]:[255,200,150],.55);
 const sp=(x,y,s)=>{glow(c,x,y,s*.8,[255,255,255],.9);for(let i=0;i<6;i++){const a=Math.PI/2+i*Math.PI/3;line(c,x,y,x+Math.cos(a)*s*3,y+Math.sin(a)*s*3,'rgba(255,255,255,.7)',1.4)}line(c,x-s*1.6,y,x+s*1.6,y,'rgba(255,255,255,.6)',1.2);dot(c,x,y,s*.35)};
 sp(px0+90,py0+90,14);sp(px0+330,py0+250,11);sp(px0+60,py0+300,9);
 const gx=px0+290,gy=py0+110;glow(c,gx,gy,10+2*Math.sin(t*3),[255,70,60],1);dot(c,gx,gy,3,'#ff6a4a');ring(c,gx,gy,28+4*Math.sin(t*2),'rgba(255,255,255,.9)',2.5);c.restore();
 ring(c,0,0,0,'rgba(0,0,0,0)');c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=2;c.beginPath();c.roundRect(px0,py0,pw,ph,18);c.stroke();
 txt(c,'MoM-z14',gx-6,gy+52,24,'#ff9a85','center');
 const bx=60,by=520,bw=680;c.fillStyle='rgba(255,255,255,.12)';c.fillRect(bx,by,bw,22);c.fillStyle='#ff6a4a';c.fillRect(bx,by,bw*.02+4,22);const pu=.5+.5*Math.sin(t*3);dot(c,bx+bw*.02+4,by+11,6+2*pu,'#fff');
 txt(c,'280 million years after the start',bx+bw*.02+16,by-24,24,'#ffb09f');txt(c,'start',bx,by+46,22,'#c9d2ee');txt(c,'today',bx+bw,by+46,22,'#c9d2ee','right')};

/* 15 Planck length */
SC[15]=(c,t)=>{bg(c,'#0a0f2d','#02030a');const f=x=>Math.sin(x*TAU*1.4+t*.6)*.5+Math.sin(x*TAU*3.1)*.15;const y0=290,A=130;
 c.strokeStyle='#7fd6ff';c.lineWidth=5;c.lineCap='round';c.beginPath();for(let i=0;i<=120;i++){const u=i/120,x=40+u*300,y=y0-f(u)*A;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
 const cell=24+10*Math.sin(t*.35);c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;for(let x=460;x<=760;x+=cell){line(c,x,y0-170,x,y0+170,'rgba(255,255,255,.1)',1)}for(let y=y0-170;y<=y0+170;y+=cell)line(c,460,y,760,y,'rgba(255,255,255,.1)',1);
 c.fillStyle='rgba(255,212,121,.75)';for(let x=460;x<760;x+=cell){const u=(x+cell/2-460)/300;const yy=y0-f(u*.0+ (x-460)/300)*A;const yc=Math.round((yy-(y0-170))/cell)*cell+(y0-170);c.fillRect(x+1,yc-cell/2,cell-2,cell-2)}
 txt(c,'?',400,y0,120,'rgba(255,255,255,.88)','center');
 txt(c,'smooth?',190,y0+190,28,'#7fd6ff','center');txt(c,'tiny cells?',610,y0+190,28,'#ffd479','center');
 txt(c,'nobody has shown it either way',400,560,26,'#c9d2ee','center');txt(c,'1.6 × 10⁻³⁵ m',400,60,32,'#fff','center')};

/* 16 open question */
SC[16]=(c,t)=>{bg(c,'#070b22','#02030a');const w=once('w16',()=>{const r=rng(16);return Array.from({length:1700},()=>({x:(r()-.5)*3600,y:(r()-.5)*2700,s:.7+Math.pow(r(),3)*2.4,c:r()}))});
 const k=.72+.28*Math.cos(t*.35),cx=400,cy=290,R=190;
 const P=[new Path2D(),new Path2D(),new Path2D(),new Path2D()],sk=.5+.5*k;
 for(const p of w){const x=cx+p.x*k*.25,y=cy+p.y*k*.25;if(x<-5||x>805||y<-5||y>605)continue;const d=Math.hypot(x-cx,y-cy),r=p.s*sk,q=P[(d<R*k?0:2)+(p.c>.7?1:0)];q.moveTo(x+r,y);q.arc(x,y,r,0,TAU)}
 [['#bcd0ff',.95],['#ffd9a8',.95],['#bcd0ff',.3],['#ffd9a8',.3]].forEach(([col,a],j)=>{c.globalAlpha=a;c.fillStyle=col;c.fill(P[j])});c.globalAlpha=1;
 const rr=R*k;ring(c,cx,cy,rr,'rgba(255,255,255,.85)',3,[10,9]);glow(c,cx,cy,26,[255,255,255],.6);dot(c,cx,cy,5,'#ffd479');
 txt(c,'what we can see',cx,cy-rr-22,26,'#fff','center');
 const q=(x,y)=>txt(c,'?',x,y,56,'rgba(255,255,255,.75)','center');q(70,175);q(735,110);q(80,520);q(730,505);
 txt(c,'…carries on past the edge?',400,566,26,'#c9d2ee','center')};

/* 17 Mohist pinhole: light goes straight, so the picture through a tiny hole is upside down */
SC[17]=(c,t)=>{bg(c,'#0b1236','#02030a');tw(c,stars('s17',60,17,0,0,800,125),t,.55);
 const hx=360,hy=345,fx=130,sx=620,k=(sx-hx)/(hx-fx);
 c.fillStyle='rgba(1,3,12,.72)';c.fillRect(hx+9,140,sx+60-hx-9,400);c.strokeStyle='rgba(160,180,240,.28)';c.lineWidth=2;c.strokeRect(hx+9,140,sx+60-hx-9,400);
 c.fillStyle='rgba(232,236,248,.16)';c.fillRect(sx-8,196,16,300);
 const fig=(x,y,s,rot,a)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.globalAlpha=a;c.lineCap='round';c.lineWidth=7;glow(c,0,-30,95,[255,220,150],.3);
  c.strokeStyle='#ffd479';c.beginPath();c.moveTo(0,-65);c.lineTo(0,-5);c.moveTo(0,-52);c.lineTo(-34,-12);c.moveTo(0,-52);c.lineTo(34,-12);c.stroke();
  c.fillStyle='#ffd479';c.beginPath();c.arc(0,-80,16,0,TAU);c.fill();
  c.strokeStyle='#7fd6ff';c.beginPath();c.moveTo(0,-5);c.lineTo(-24,95);c.moveTo(0,-5);c.lineTo(24,95);c.stroke();c.restore()};
 fig(fx,hy,1,0,1);
 c.lineWidth=3;c.lineCap='butt';c.setLineDash([14,11]);c.lineDashOffset=-t*46;
 for(const[dy,col]of[[-96,'#ffd479'],[95,'#7fd6ff'],[-5,'rgba(235,240,255,.7)']]){c.strokeStyle=col;c.beginPath();c.moveTo(fx+22,hy+dy);c.lineTo(sx,hy-dy*k);c.stroke()}
 c.setLineDash([]);c.lineDashOffset=0;
 c.fillStyle='#3a4670';c.fillRect(hx-9,140,18,hy-8-140);c.fillRect(hx-9,hy+8,18,540-hy-8);glow(c,hx,hy,30,[255,236,190],.85);
 fig(sx,hy,k,Math.PI,.82+.14*Math.sin(t*1.6));
 txt(c,'tiny hole',hx,112,26,'#fff','center');line(c,hx,128,hx,hy-14,'rgba(255,255,255,.55)',2,[4,6]);
 txt(c,'upside-down picture',sx+10,512,24,'#fff','center');
 txt(c,'light goes straight, so the picture flips',400,572,25,'#c9d2ee','center')};

/* 18 al-Sufi: the little cloud in Andromeda, and his chart */
SC[18]=(c,t)=>{bg(c,'#0a1030','#02030a');tw(c,stars('s18',170,18),t,.8);
 const P={a:[650,440],d:[556,413],b:[465,347],g:[318,253],m:[504,306],n:[522,270]},mx=555,my=255;
 c.strokeStyle='rgba(150,175,255,.38)';c.lineWidth=2;c.beginPath();c.moveTo(...P.a);c.lineTo(...P.d);c.lineTo(...P.b);c.lineTo(...P.g);c.moveTo(...P.b);c.lineTo(...P.m);c.lineTo(...P.n);c.stroke();
 for(const[k,r]of[['a',5],['d',4],['b',5],['g',5],['m',3.2],['n',3.2]]){glow(c,P[k][0],P[k][1],18,[190,210,255],.35);dot(c,P[k][0],P[k][1],r,'#fff')}
 const pu=.75+.25*Math.sin(t*1.2);ell(c,mx,my,86,26,.96,[200,215,255],.5*pu);ell(c,mx,my,40,13,.96,[235,240,255],.7*pu);glow(c,mx,my,16,[255,245,225],.8);
 txt(c,'“a little cloud”',mx+10,148,30,'#fff','center');arrow(c,mx+4,172,mx-2,214,'rgba(255,255,255,.85)',3,11);
 c.fillStyle='#d9c48f';c.beginPath();c.roundRect(28,388,262,160,16);c.fill();c.strokeStyle='#8d6e3c';c.lineWidth=3;c.stroke();
 c.fillStyle='rgba(120,80,30,.12)';c.beginPath();c.roundRect(36,396,246,144,10);c.fill();
 c.strokeStyle='#3a2813';c.lineWidth=3;c.lineJoin='round';c.fillStyle='rgba(58,40,19,.14)';
 c.beginPath();c.ellipse(160,468,66,28,0,0,TAU);c.fill();c.stroke();
 c.beginPath();c.moveTo(224,468);c.lineTo(258,440);c.lineTo(252,468);c.lineTo(258,496);c.closePath();c.fill();c.stroke();
 c.beginPath();c.arc(118,460,3.4,0,TAU);c.fillStyle='#3a2813';c.fill();
 c.lineWidth=1.8;for(let k=0;k<3;k++){c.beginPath();c.arc(170+k*18,468,13,-1,1);c.stroke()}
 const dd=[[0,0],[9,-6],[-7,-8],[7,8],[-8,5],[15,3],[0,-15],[-15,-1],[3,14]];c.fillStyle='#2a1a0a';
 c.globalAlpha=.7+.3*pu;for(const[x,y]of dd){c.beginPath();c.arc(78+x*.9,466+y*.9,3.4,0,TAU);c.fill()}c.globalAlpha=1;
 txt(c,'his chart: dots at a fish’s mouth',28,578,23,'#e9eefc','left')};

/* 19 the 1054 guest star: a new light in the dawn sky, and the Crab Nebula it left */
SC[19]=(c,t)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#070c28');g.addColorStop(.5,'#1b2760');g.addColorStop(.8,'#6a4a80');g.addColorStop(1,'#e0966a');c.fillStyle=g;c.fillRect(0,0,W,H);
 tw(c,stars('s19',80,19,0,0,800,330),t,.65);const p=.5+.5*Math.sin(t*1.1),gx=480,gy=240;
 glow(c,gx,gy,240,[255,226,170],.22+.1*p);glow(c,gx,gy,90,[255,240,210],.75);
 c.strokeStyle='rgba(255,246,225,.85)';c.lineWidth=3;const L=62+10*p;c.beginPath();c.moveTo(gx-L,gy);c.lineTo(gx+L,gy);c.moveTo(gx,gy-L);c.lineTo(gx,gy+L);c.stroke();dot(c,gx,gy,10,'#fff');
 glow(c,585,318,22,[190,210,255],.5);dot(c,585,318,4,'#e9efff');
 const town=once('t19',()=>{const q=new Path2D(),roof=(x,y,w,h)=>{q.moveTo(x-w/2-9,y);q.lineTo(x-w/2+7,y-h);q.lineTo(x+w/2-7,y-h);q.lineTo(x+w/2+9,y);q.closePath()};
  q.rect(0,505,W,H-505);for(const[x,w,h]of[[250,70,28],[335,64,34],[430,76,30],[525,66,26],[615,72,32],[705,68,28],[775,60,30]]){q.rect(x-w/2+8,505-h,w-16,h);roof(x,505-h+4,w,16)}
  for(let k=0;k<5;k++){const y=505-34*k,w=86-14*k;q.rect(120-w/2+14,y-26,w-28,26);roof(120,y-24,w,16)}q.rect(118,505-34*5-24,4,44);return q});
 c.fillStyle='#05071a';c.fill(town);c.fillStyle='#ffd479';for(const[x,y]of[[250,488],[335,484],[525,492],[615,486],[705,490],[120,478],[120,444]])c.fillRect(x-2,y,4,5);
 txt(c,'guest star',gx,150,30,'#fff','center');
 const cx=665,cy=175,R=88;c.save();c.beginPath();c.arc(cx,cy,R,0,TAU);c.clip();c.fillStyle='#05071a';c.fillRect(cx-R,cy-R,2*R,2*R);
 const cr=once('crab',()=>{const r=rng(54),P=[new Path2D(),new Path2D(),new Path2D()];for(let i=0;i<120;i++){const a=r()*TAU,d=20+r()*36,dl=(r()-.5)*1.1,d2=d+(r()-.5)*16,q=P[i%3];q.moveTo(Math.cos(a)*d,Math.sin(a)*d);q.quadraticCurveTo(Math.cos(a+dl/2)*(d+d2)/2+(r()-.5)*18,Math.sin(a+dl/2)*(d+d2)/2+(r()-.5)*18,Math.cos(a+dl)*d2,Math.sin(a+dl)*d2)}return P});
 c.translate(cx,cy);c.rotate(.5);const b=1+.02*Math.sin(t*.8);c.scale(b*1.2,b*.92);glow(c,0,0,72,[255,120,70],.55);glow(c,0,0,48,[255,190,120],.35);glow(c,0,0,30,[120,170,255],.55);
 [['rgba(255,110,70,.75)',2.6],['rgba(255,205,140,.6)',1.6],['rgba(120,205,255,.65)',1.8]].forEach(([col,w],j)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(cr[j])});
 dot(c,0,0,3.4,'#dff0ff',.7+.3*p);c.restore();ring(c,cx,cy,R,'rgba(255,255,255,.8)',3);
 txt(c,'same spot today',cx,64,24,'#fff','center');txt(c,'Crab Nebula',cx,286,24,'#fff','center');
 txt(c,'bright by day for almost a month',400,572,25,'#fff','center')};

/* 20 Ibn Sahl and Ibn al-Haytham: lenses bend light, eyes take light in; the first two-lens tube is Dutch, 1608 */
SC[20]=(c,t)=>{bg(c,'#0b1236','#02030a');tw(c,stars('s20',60,20,0,0,800,100),t,.5);
 const flow=(pts,col,n=3,sp=.35)=>{for(let k=0;k<n;k++){const u=((t*sp+k/n)%1)*(pts.length-1),i=Math.min(pts.length-2,u|0),f=u-i,a=pts[i],b=pts[i+1];dot(c,a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,5,col,.95)}};
 const lens=(x,y,h,w,col)=>{c.beginPath();c.moveTo(x,y-h);c.quadraticCurveTo(x+w,y,x,y+h);c.quadraticCurveTo(x-w,y,x,y-h);c.fillStyle=col;c.fill();c.strokeStyle='rgba(200,225,255,.85)';c.lineWidth=2.5;c.stroke()};
 // A: a lens bends parallel rays to one point
 const ys=[160,195,230,265,300];c.lineWidth=3;c.strokeStyle='rgba(255,212,121,.85)';c.beginPath();for(const y of ys){c.moveTo(40,y);c.lineTo(205,y);c.lineTo(395,230)}c.stroke();
 lens(205,230,92,26,'rgba(120,190,255,.3)');const fp=.7+.3*Math.sin(t*2);glow(c,395,230,38,[255,230,160],.8*fp);dot(c,395,230,5,'#fff');
 for(const y of ys.filter(v=>v!==230))flow([[40,y],[205,y],[395,230]],'#ffe9b0',2,.3);
 txt(c,'a lens bends light to a point',225,352,23,'#fff','center');
 // B: the eye takes light in
 const ex=330,ey=468;glow(c,62,ey,42,[255,220,150],.7);dot(c,62,ey,12,'#ffd479');
 c.lineWidth=3;c.strokeStyle='rgba(255,212,121,.85)';c.beginPath();for(const y of[-22,0,22]){c.moveTo(80,ey+y*.3);c.lineTo(250,ey+y)}c.stroke();
 for(const y of[-22,0,22])flow([[80,ey+y*.3],[250,ey+y],[ex-10,ey]],'#ffe9b0',2,.3);
 c.beginPath();c.moveTo(250,ey);c.quadraticCurveTo(ex,ey-62,410,ey);c.quadraticCurveTo(ex,ey+62,250,ey);c.fillStyle='#e4eafc';c.fill();
 dot(c,ex,ey,27,'#4a78d6');dot(c,ex,ey,12,'#070a1c');dot(c,ex+7,ey-8,4,'#fff',.9);
 txt(c,'the eye takes light in',225,556,23,'#fff','center');
 // C: two lenses in a tube, first recorded in the Netherlands
 const ay=330;c.fillStyle='rgba(70,86,140,.55)';c.beginPath();c.roundRect(480,ay-52,270,104,14);c.fill();c.strokeStyle='rgba(190,205,245,.7)';c.lineWidth=3;c.stroke();
 c.lineWidth=2.5;c.strokeStyle='rgba(255,212,121,.9)';c.beginPath();for(const o of[-32,-12,12,32]){c.moveTo(440,ay+o);c.lineTo(510,ay+o);c.lineTo(690,ay+o*.2);c.lineTo(725,ay+o*.2)}c.stroke();
 lens(510,ay,46,14,'rgba(120,190,255,.35)');lens(700,ay,22,-8,'rgba(255,150,150,.3)');
 txt(c,'1608',615,196,58,'#ffd479','center');txt(c,'Netherlands',615,248,26,'#fff','center');
 txt(c,'two lenses in a tube',615,418,23,'#fff','center')};

/* 21 summary slide: a ladder of stones, each bigger than the last */
SC[21]=(c,t)=>{bg(c,'#0b1236','#02030a');tw(c,stars('s21',90,21),t,.45);
 const R=[['Naked-eye sky','only what eyes can catch'],['Spyglass · 1609','the Milky Way turns into stars'],['First star measured · 1838','11 light-years away'],['Our galaxy · 1920s','about 100,000 light-years across'],['Andromeda · 1923–25','2.5 million light-years'],['Space stretching · 1929','far galaxies fly off faster'],['A pinhead of sky · 1995','3,000 galaxies'],['What we can see · now','93 billion light-years, and beyond?']];
 const cols=['#9fb0e6','#8fb4ff','#7fd0ff','#78e0d0','#a8e68a','#ffd479','#ffb070','#ff8f8f'],x0=58,y0=52,dy=68,rad=k=>7+k*2.6;
 c.strokeStyle='rgba(180,200,255,.35)';c.lineWidth=2.5;c.setLineDash([3,8]);c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.lineTo(x0,y0+dy*7);c.stroke();c.setLineDash([]);c.lineCap='butt';
 const u=(t*.12)%1,ty=y0+u*dy*7;glow(c,x0,ty,26,[255,236,190],.7);dot(c,x0,ty,3.5,'#fff');
 for(let k=0;k<8;k++){const y=y0+k*dy,r=rad(k)*(1+.03*Math.sin(t*1.4+k)),col=cols[k];
  glow(c,x0,y,r*2.1,[255,255,255],.1);ring(c,x0,y,r+5,'rgba(255,255,255,.22)',2);dot(c,x0,y,r,col);
  txt(c,R[k][0],106,y-14,31,'#fff','left');txt(c,R[k][1],106,y+18,25,k===7?'#ffc2c2':'#ffd98f','left');
  const bw=18+k*14,bx=630;c.fillStyle=cols[k];c.globalAlpha=.9;c.beginPath();c.roundRect(bx,y-7,bw,14,7);c.fill();c.globalAlpha=1;
  if(k===7){c.setLineDash([5,6]);c.strokeStyle='rgba(255,194,194,.8)';c.lineWidth=2;c.beginPath();c.roundRect(bx+bw+8,y-7,34,14,7);c.stroke();c.setLineDash([])}}
 txt(c,'?',x0,y0+7*dy+1,36,'#fff','center')};

window.SCENES=SC;
})();
