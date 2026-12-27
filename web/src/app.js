'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const uid=()=>Math.random().toString(36).slice(2,9), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rad=d=>d*Math.PI/180;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- icons ---------- */
const P={
undo:'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6',redo:'M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6',
text:'M5 6V4h14v2M12 4v16M9 20h6',photo:'M4 5h16v14H4zM4 16l5-5 5 5 2-2 4 4M15 9h.01',
sticker:'M12 3a9 9 0 1 0 9 9l-9-9zM12 3v6a3 3 0 0 0 3 3h6M8 14c2 3 6 3 8 0',
canvas:'M7 3v14h14M3 7h14v14',tpl:'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 13h7v7H4z',
layers:'M12 3 3 8l9 5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5',save:'M4 7h6l2 2h8v10H4z',down:'M12 3v12m0 0 5-5m-5 5-5-5M4 20h16',
up:'M12 19V5m-6 6 6-6 6 6',dn:'M12 5v14m-6-6 6 6 6-6',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 .01 0',
off:'M3 3l18 18M10 5.2A10 10 0 0 1 22 12a17 17 0 0 1-3 3.6M6 7a17 17 0 0 0-4 5s4 7 10 7a10 10 0 0 0 4-.8',
lock:'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',unlock:'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8-1',
line:'M3 12h18',circle:'M12 4a8 8 0 1 0 .01 0',semiTop:'M4 16a8 8 0 0 1 16 0',semiBot:'M4 8a8 8 0 0 0 16 0',arc:'M3 16Q12 3 21 16',
wave:'M2 12q5-9 10 0t10 0',scurve:'M3 18C14 18 10 6 21 6',spiral:'M12 12a1.5 1.5 0 0 1 3 0 3.500 3.500 0 0 1-7 0 5.500 5.500 0 0 1 11 0 7.500 7.500 0 0 1-15 0',
ellipse:'M12 6c5.500 0 9 2.700 9 6s-3.500 6-9 6-9-2.700-9-6 3.500-6 9-6z',heart:'M12 20S3 14.500 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 5.500-9 11-9 11z',
rect:'M6 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',poly:'M12 3l8 4.500v9L12 21l-8-4.500v-9z',
star:'M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200L12 17l-5.600 3 1.300-6.200L3 9.500l6.300-.7z',inf:'M12 12c-2-3-3.500-4-5.500-4a4 4 0 0 0 0 8c2 0 3.500-1 5.500-4s3.500-4 5.500-4a4 4 0 0 1 0 8c-2 0-3.500-1-5.500-4z',
bezier:'M3 18C6 2 18 2 21 18M3 18h.01M21 18h.01M7 5h10',draw:'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3'};
const icon=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

/* ---------- fonts ---------- */
const SYS=['Helvetica Neue','Avenir Next','Futura','Georgia','Times New Roman','Didot','Baskerville','Copperplate','American Typewriter','Courier New','Snell Roundhand','Marker Felt','Chalkboard SE','Noteworthy','Papyrus','Zapfino'];
let userFonts=[];
const allFonts=()=>[...userFonts.map(f=>f.name),...Object.keys(FONTS),...SYS];
async function addFace(name,src){const f=new FontFace(name,src);await f.load();document.fonts.add(f)}

/* ---------- storage ---------- */
let dbp;
const idb=()=>dbp||(dbp=new Promise((res,rej)=>{try{const r=indexedDB.open('lengkung',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}));
const kv=async(mode,fn)=>{try{const db=await idb();return await new Promise((res,rej)=>{const t=db.transaction('kv',mode),q=fn(t.objectStore('kv'));t.oncomplete=()=>res(q.result);t.onerror=t.onabort=()=>rej(t.error)})}catch{return null}};
const dbGet=k=>kv('readonly',s=>s.get(k)), dbSet=(k,v)=>kv('readwrite',s=>s.put(v,k));

/* ---------- document ---------- */
const textLayer=(o={})=>Object.assign({id:uid(),type:'text',x:0,y:0,rot:0,opacity:1,hidden:false,locked:false,text:'TEKS MELENGKUNG KEREN',font:'Montserrat',size:80,bold:false,italic:false,upper:false,spacing:2,lineGap:1.15,align:'center',
shape:'semiTop',radius:360,ratio:.6,bend:120,width:800,amp:80,freq:1.5,turns:2.5,sides:6,position:0,offset:0,baseline:0,flip:false,fit:false,upright:false,
pts:[[-400,100],[-150,-200],[150,-200],[400,100]],draw:[],
fill:'#ffffff',grad:false,fill2:'#ffb224',gradAngle:0,strokeW:0,stroke:'#000000',stroke2W:0,stroke2:'#ffffff',
shadow:false,shColor:'#000000',shAlpha:.5,shBlur:12,shX:6,shY:8,glow:0,glowColor:'#ffe08a',band:false,bandColor:'#d7263d',bandPad:22,guide:false,guideW:4,guideColor:'#ffffff',guideGap:0,blend:'source-over'},o);
let doc={w:1080,h:1080,bg:'#1f3a5f',bg2:'#1f3a5f',bgGrad:false,transparent:false,photo:null,photoFit:'cover',dim:0,blur:0,layers:[textLayer({y:130})]};
let sel=doc.layers[0].id, tab='bentuk', view={z:1,px:0,py:0}, drawing=false;
const cur=()=>doc.layers.find(l=>l.id===sel)||null;
const images=new Map();
function img(src){let i=images.get(src);if(!i){i=new Image();i.onload=()=>render();i.src=src;images.set(src,i)}return i}

/* ---------- history ---------- */
let past=[],future=[],last=JSON.stringify(doc),timer;
function commit(){clearTimeout(timer);const s=JSON.stringify(doc);if(s===last)return;past.push(last);if(past.length>60)past.shift();future=[];last=s;buttons();dbSet('doc',s)}
const later=()=>{clearTimeout(timer);timer=setTimeout(commit,350)};
function travel(from,to){commit();if(!from.length)return;to.push(last);last=from.pop();doc=JSON.parse(last);if(!cur())sel=doc.layers.at(-1)?.id||null;dbSet('doc',last);ui();render()}
const buttons=()=>{$('#undo').disabled=!past.length;$('#redo').disabled=!future.length};

/* ---------- paths ---------- */
function bez(p,t){const u=1-t;return[0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])}
function polyRound(v,n=40){const out=[];for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];for(let k=0;k<n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}out.push(out[0]);return out}
/* restart a closed loop at its topmost-centre point so text is centred there */
function fromTop(p){p=p.slice(0,-1);let best=0,bs=1e18;p.forEach((q,i)=>{const s=Math.abs(q[0])*1000+q[1];if(s<bs){bs=s;best=i}});const r=p.slice(best).concat(p.slice(0,best));r.push(r[0]);return r}
const CIRCULAR=['circle','semiTop','semiBot'];
function buildPath(l,textW){
  const R=l.radius,N=360,pts=[];let closed=false;
  const f=n=>Array.from({length:n+1},(_,i)=>n?i/n:0);
  switch(l.shape){
    case'line':f(2).forEach(t=>pts.push([(t-.5)*Math.max(l.width,textW),0]));break;
    case'circle':case'semiTop':case'semiBot':{
      const sweep=l.shape==='circle'?360:180,dir=(l.shape==='semiBot')!==l.flip?-1:1,mid=(dir<0?180:0)+l.position;
      closed=sweep===360;
      f(N).forEach(t=>{const a=rad(mid+dir*(t-.5)*sweep);pts.push([R*Math.sin(a),-R*Math.cos(a)])});
      return measurePath(pts,closed)}
    case'arc':{const b=rad(l.bend);if(Math.abs(b)<.02){f(2).forEach(t=>pts.push([(t-.5)*textW,0]));break}
      const L=textW*1.02,r=L/Math.abs(b),s=Math.sign(b);
      f(N).forEach(t=>{const a=(t-.5)*Math.abs(b);pts.push([r*Math.sin(a),s*(r-r*Math.cos(a))-s*r*(1-Math.cos(b/2))/2])});break}
    case'wave':f(N).forEach(t=>pts.push([(t-.5)*l.width,-Math.sin((t-.5)*l.freq*Math.PI*2)*l.amp]));break;
    case'scurve':f(N).forEach(t=>pts.push(bez([[-l.width/2,l.amp],[l.width*.1,l.amp],[-l.width*.1,-l.amp],[l.width/2,-l.amp]],t)));break;
    case'spiral':{const T=l.turns*Math.PI*2;f(900).forEach(t=>{const a=t*T,r=R*(.25+.75*t);pts.push([r*Math.sin(a),-r*Math.cos(a)])});break}
    case'ellipse':closed=true;f(N).forEach(t=>{const a=t*Math.PI*2;pts.push([R*Math.sin(a),-R*l.ratio*Math.cos(a)])});break;
    case'heart':closed=true;f(N).forEach(t=>{const a=t*Math.PI*2,k=R/16;pts.push([k*16*Math.sin(a)**3,-k*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))])});break;
    case'inf':closed=true;f(N).forEach(t=>{const a=t*Math.PI*2-Math.PI/2,d=1+Math.sin(a)**2;pts.push([R*Math.cos(a)/d,R*Math.sin(a)*Math.cos(a)/d*l.ratio*2])});{const p=pts.slice(0,-1).reverse();let b=0;p.forEach((q,i)=>{if(q[0]<0&&q[1]<p[b][1])b=i});const rot=p.slice(b).concat(p.slice(0,b));rot.push(rot[0]);pts.splice(0,pts.length,...rot)}break;
    case'rect':{closed=true;const w=R,h=R*l.ratio,c=Math.min(w,h)*.3;
      const corner=(cx,cy,a0)=>f(24).forEach(t=>{const a=rad(a0+90*t);pts.push([cx+c*Math.sin(a),cy-c*Math.cos(a)])});
      const edge=(a,b)=>f(40).forEach(t=>pts.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]));
      edge([0,-h],[w-c,-h]);corner(w-c,-h+c,0);edge([w,-h+c],[w,h-c]);corner(w-c,h-c,90);edge([w-c,h],[-w+c,h]);corner(-w+c,h-c,180);edge([-w,h-c],[-w,-h+c]);corner(-w+c,-h+c,270);edge([-w+c,-h],[0,-h]);break}
    case'poly':case'star':{closed=true;const n=l.sides,star=l.shape==='star',m=star?n*2:n,v=[];
      for(let i=0;i<m;i++){const a=i/m*Math.PI*2-(star?0:Math.PI/n),r=star&&i%2?R*.55:R;v.push([r*Math.sin(a),-r*Math.cos(a)])}
      pts.push(...fromTop(polyRound(v)));break}
    case'bezier':f(N).forEach(t=>pts.push(bez(l.pts,t)));break;
    case'draw':pts.push(...(l.draw.length>1?l.draw:[[-300,0],[300,0]]));break;
  }
  if(l.flip){pts.reverse()}
  if(closed&&l.position){const k=Math.round((((l.position%360)+360)%360)/360*(pts.length-1));const p=pts.slice(0,-1);const r=p.slice(k).concat(p.slice(0,k));r.push(r[0]);return measurePath(r,true)}
  return measurePath(pts,closed);
}
function measurePath(pts,closed){const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,cum,len:cum.at(-1),closed}}
/* point + tangent angle at arc length s. Closed loops are anchored at pts[0] (s=0) except circles, which are centred at len/2 */
function at(p,s){
  const{pts,cum,len,closed}=p;if(closed)s=((s%len)+len)%len;
  let lo=0,hi=cum.length-1;while(lo<hi-1){const m=(lo+hi)>>1;cum[m]<=s?lo=m:hi=m}
  const a=pts[lo],b=pts[lo+1]||a,d=(cum[lo+1]-cum[lo])||1,t=(s-cum[lo])/d;
  const look=Math.max(1,len/600);const q=v=>{let i=0,j=cum.length-1;if(closed)v=((v%len)+len)%len;while(i<j-1){const m=(i+j)>>1;cum[m]<=v?i=m:j=m}const A=pts[i],B=pts[i+1],k=(v-cum[i])/((cum[i+1]-cum[i])||1);return[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k]};
  const c=q(s-look),e=q(s+look);
  return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,a:Math.atan2(e[1]-c[1],e[0]-c[0])};
}

/* ---------- layout ---------- */
const measureCtx=document.createElement('canvas').getContext('2d');
const seg=window.Intl&&Intl.Segmenter?new Intl.Segmenter():null;
const graphemes=s=>seg?[...seg.segment(s)].map(x=>x.segment):[...s];
const fontStr=l=>`${l.italic?'italic ':''}${l.bold?'700 ':'400 '}${l.size}px "${l.font}", -apple-system, sans-serif`;
function layout(l){
  const c=measureCtx;c.font=fontStr(l);
  const lines=(l.upper?l.text.toUpperCase():l.text).split('\n').map(line=>{
    const g=graphemes(line);let prefix='',prev=0;
    const adv=g.map(ch=>{prefix+=ch;const w=c.measureText(prefix).width,a=w-prev;prev=w;return a});
    return{g,adv,w:prev+l.spacing*Math.max(0,g.length-1)}});
  const textW=Math.max(1,...lines.map(x=>x.w));
  const path=buildPath(l,textW),glyphs=[],bands=[],cap=l.size*.36;
  const circ=CIRCULAR.includes(l.shape);
  lines.forEach((ln,li)=>{
    const n=ln.g.length;if(!n)return;
    let sp=l.spacing;const natural=ln.w-l.spacing*(n-1);
    if(l.fit)sp=(path.len-natural)/(path.closed?n:Math.max(1,n-1));
    const w=natural+sp*(n-1);
    const centre=(path.closed&&!circ)?0:path.len/2;
    let s=l.align==='center'||l.fit?centre-w/2:l.align==='left'?((path.closed&&!circ)?0:0):path.len-w;
    s+=l.offset/100*path.len;
    const dn=(li-(lines.length-1)/2)*l.size*l.lineGap-l.baseline;
    const start=s;
    ln.g.forEach((ch,i)=>{
      const mid=s+ln.adv[i]/2,q=at(path,mid),a=q.a;
      glyphs.push({ch,x:q.x-Math.sin(a)*dn,y:q.y+Math.cos(a)*dn,a:l.upright?0:a,w:ln.adv[i],dy:cap});
      s+=ln.adv[i]+sp});
    const pad=l.size*.3,pts=[],from=start-pad,to=s-sp+pad;
    for(let k=0;k<=120;k++){const q=at(path,from+(to-from)*k/120);pts.push([q.x-Math.sin(q.a)*dn,q.y+Math.cos(q.a)*dn])}
    bands.push(pts);
  });
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const r=l.size*.62;
  glyphs.forEach(g=>{x0=Math.min(x0,g.x-r);y0=Math.min(y0,g.y-r);x1=Math.max(x1,g.x+r);y1=Math.max(y1,g.y+r)});
  if(!glyphs.length){x0=y0=-50;x1=y1=50}
  return{path,glyphs,bands,box:[x0,y0,x1,y1]};
}

/* ---------- drawing ---------- */
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
function linear(c,box,angle,a,b){const[x0,y0,x1,y1]=box,cx=(x0+x1)/2,cy=(y0+y1)/2,t=rad(angle),dx=Math.sin(t),dy=-Math.cos(t),h=(Math.abs(dx)*(x1-x0)+Math.abs(dy)*(y1-y0))/2;const g=c.createLinearGradient(cx-dx*h,cy-dy*h,cx+dx*h,cy+dy*h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function strokePts(c,pts){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}
/* draw the whole layer once on a scratch canvas so shadow and opacity apply to it as one shape */
const scratch=document.createElement('canvas');
function paintText(c,l,L){
  c.lineCap='round';c.lineJoin='round';
  if(l.guide){c.strokeStyle=l.guideColor;c.lineWidth=l.guideW;const off=l.guideGap;
    if(!off)strokePts(c,L.path.pts);else{const out=[];for(let k=0;k<=360;k++){const q=at(L.path,L.path.len*k/360*(L.path.closed?.99999:1));out.push([q.x+Math.sin(q.a)*off,q.y-Math.cos(q.a)*off])}strokePts(c,out)}}
  if(l.band){c.strokeStyle=l.bandColor;c.lineWidth=l.size+l.bandPad*2;c.lineCap='butt';L.bands.forEach(b=>strokePts(c,b));c.lineCap='round'}
  c.font=fontStr(l);c.textAlign='center';c.textBaseline='alphabetic';
  const each=fn=>L.glyphs.forEach(g=>{c.save();c.translate(g.x,g.y);c.rotate(g.a);fn(g);c.restore()});
  if(l.stroke2W>0){c.strokeStyle=l.stroke2;c.lineWidth=(l.stroke2W+l.strokeW)*2;each(g=>c.strokeText(g.ch,0,g.dy))}
  if(l.strokeW>0){c.strokeStyle=l.stroke;c.lineWidth=l.strokeW*2;each(g=>c.strokeText(g.ch,0,g.dy))}
  const grad=l.grad;
  L.glyphs.forEach(g=>{c.save();
    if(grad){/* gradient is defined in layer space, so map it into each glyph's rotated frame */
      c.translate(g.x,g.y);c.rotate(g.a);
      const cos=Math.cos(g.a),sin=Math.sin(g.a),[x0,y0,x1,y1]=L.box,t=rad(l.gradAngle),dx=Math.sin(t),dy=-Math.cos(t),h=(Math.abs(dx)*(x1-x0)+Math.abs(dy)*(y1-y0))/2,cx=(x0+x1)/2,cy=(y0+y1)/2;
      const loc=(px,py)=>[(px-g.x)*cos+(py-g.y)*sin,-(px-g.x)*sin+(py-g.y)*cos];
      const a=loc(cx-dx*h,cy-dy*h),b=loc(cx+dx*h,cy+dy*h),gg=c.createLinearGradient(...a,...b);gg.addColorStop(0,l.fill);gg.addColorStop(1,l.fill2);c.fillStyle=gg}
    else{c.fillStyle=l.fill;c.translate(g.x,g.y);c.rotate(g.a)}
    c.fillText(g.ch,0,g.dy);c.restore()});
}
function drawLayer(c,l,scale){
  if(l.hidden)return;
  if(l.type==='image'){const i=img(l.src);if(!i.complete||!i.naturalWidth)return;c.save();c.translate(doc.w/2+l.x,doc.h/2+l.y);c.rotate(rad(l.rot));c.scale(l.flip?-1:1,1);c.globalAlpha=l.opacity;c.globalCompositeOperation=l.blend;
    if(l.shadow){c.shadowColor=hexA(l.shColor,l.shAlpha);c.shadowBlur=l.shBlur*scale;c.shadowOffsetX=l.shX*scale;c.shadowOffsetY=l.shY*scale}
    const h=l.w*i.naturalHeight/i.naturalWidth;c.drawImage(i,-l.w/2,-h/2,l.w,h);c.restore();return}
  const L=layout(l),W=c.canvas.width,H=c.canvas.height;
  if(scratch.width!==W||scratch.height!==H){scratch.width=W;scratch.height=H}
  const s=scratch.getContext('2d');s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,W,H);
  s.setTransform(c.getTransform());s.translate(doc.w/2+l.x,doc.h/2+l.y);s.rotate(rad(l.rot));
  paintText(s,l,L);
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=l.opacity;c.globalCompositeOperation=l.blend;
  if(l.glow>0){c.shadowColor=l.glowColor;c.shadowBlur=l.glow*scale;c.drawImage(scratch,0,0);c.drawImage(scratch,0,0)}
  if(l.shadow){c.shadowColor=hexA(l.shColor,l.shAlpha);c.shadowBlur=l.shBlur*scale;c.shadowOffsetX=l.shX*scale;c.shadowOffsetY=l.shY*scale}
  c.drawImage(scratch,0,0);c.restore();
}
/* scale = device pixels per document unit */
function paintDoc(c,scale){
  if(!doc.transparent){c.fillStyle=doc.bgGrad?linear(c,[0,0,doc.w,doc.h],180,doc.bg,doc.bg2):doc.bg;c.fillRect(0,0,doc.w,doc.h)}
  if(doc.photo){const i=img(doc.photo);if(i.complete&&i.naturalWidth){
    const k=(doc.photoFit==='cover'?Math.max:Math.min)(doc.w/i.naturalWidth,doc.h/i.naturalHeight),w=i.naturalWidth*k,h=i.naturalHeight*k;
    c.save();c.beginPath();c.rect(0,0,doc.w,doc.h);c.clip();
    if(doc.blur){/* downscale blur works in every Safari version */const f=1/(1+doc.blur/3),t=document.createElement('canvas');t.width=Math.max(8,w*f/2);t.height=Math.max(8,h*f/2);t.getContext('2d').drawImage(i,0,0,t.width,t.height);c.imageSmoothingQuality='high';c.drawImage(t,(doc.w-w)/2,(doc.h-h)/2,w,h)}
    else c.drawImage(i,(doc.w-w)/2,(doc.h-h)/2,w,h);
    if(doc.dim){c.fillStyle=`rgba(0,0,0,${doc.dim/100})`;c.fillRect(0,0,doc.w,doc.h)}
    c.restore()}}
  doc.layers.forEach(l=>drawLayer(c,l,scale));
}

/* ---------- viewport + selection ---------- */
const cv=$('#cv'),ctx=cv.getContext('2d');let dpr=1,fit=1,origin=[0,0],k=1,raf=0,guides={};
function render(){if(!raf)raf=requestAnimationFrame(draw)}
function draw(){
  raf=0;const r=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);
  const W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  fit=Math.min((r.width-48)/doc.w,(r.height-96)/doc.h);k=fit*view.z;
  origin=[(r.width-doc.w*k)/2+view.px,(r.height-doc.h*k)/2+view.py];
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
  ctx.setTransform(dpr*k,0,0,dpr*k,dpr*origin[0],dpr*origin[1]);
  ctx.save();ctx.beginPath();ctx.rect(0,0,doc.w,doc.h);ctx.clip();
  if(doc.transparent){const s=24/k;for(let y=0;y*s<doc.h;y++)for(let x=0;x*s<doc.w;x++){ctx.fillStyle=(x+y)%2?'#8b8d93':'#a3a5aa';ctx.fillRect(x*s,y*s,s,s)}}
  paintDoc(ctx,dpr*k);ctx.restore();
  overlay();$('#zval').textContent=Math.round(view.z*100)+'%';
}
const world=(l,x,y)=>{const a=rad(l.rot),c=Math.cos(a),s=Math.sin(a);return[doc.w/2+l.x+x*c-y*s,doc.h/2+l.y+x*s+y*c]};
const local=(l,p)=>{const a=-rad(l.rot),dx=p[0]-doc.w/2-l.x,dy=p[1]-doc.h/2-l.y;return[dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)]};
function boxOf(l){if(l.type==='image'){const i=img(l.src),h=l.w*(i.naturalHeight/i.naturalWidth||1);return[-l.w/2,-h/2,l.w/2,h/2]}return layout(l).box}
function handles(l){
  const b=boxOf(l),pad=12/k,[x0,y0,x1,y1]=[b[0]-pad,b[1]-pad,b[2]+pad,b[3]+pad],h=[];
  h.push({t:'scale',p:[x1,y1]},{t:'rotate',p:[(x0+x1)/2,y0-32/k]},{t:'delete',p:[x0,y0]},{t:'dup',p:[x1,y0]});
  if(l.type==='text'){
    if(l.shape==='bezier')l.pts.forEach((p,i)=>h.push({t:'pt',i,p}));
    else if(['circle','semiTop','semiBot','ellipse','spiral','heart','rect','poly','star','inf'].includes(l.shape)){
      const P=layout(l).path,q=at(P,l.shape==='circle'?P.len*.75:CIRCULAR.includes(l.shape)?P.len:P.len*.25),out=l.size*.6+14/k,d=Math.hypot(q.x,q.y)||1;h.push({t:'radius',p:[q.x+q.x/d*out,q.y+q.y/d*out]})}
    else if(l.shape==='arc')h.push({t:'bend',p:[(x0+x1)/2,y1+28/k]});
  }
  return{list:h,box:[x0,y0,x1,y1]};
}
function overlay(){
  const px=1/k;
  ctx.strokeStyle='#ffb224';ctx.lineWidth=px;
  if(guides.v){strokePts(ctx,[[doc.w/2,0],[doc.w/2,doc.h]])} if(guides.h){strokePts(ctx,[[0,doc.h/2],[doc.w,doc.h/2]])}
  const l=cur();if(!l||l.hidden||drawing)return;
  const{list,box}=handles(l),[x0,y0,x1,y1]=box;
  ctx.save();ctx.translate(doc.w/2+l.x,doc.h/2+l.y);ctx.rotate(rad(l.rot));
  ctx.lineWidth=1.5*px;ctx.setLineDash([6*px,5*px]);ctx.strokeRect(x0,y0,x1-x0,y1-y0);
  if(l.type==='text'){ctx.strokeStyle='#ffffff99';strokePts(ctx,layout(l).path.pts);
    if(l.shape==='bezier'){ctx.strokeStyle='#ffb224';strokePts(ctx,[l.pts[0],l.pts[1]]);strokePts(ctx,[l.pts[3],l.pts[2]])}}
  ctx.setLineDash([]);
  if(!l.locked)list.forEach(h=>{const[x,y]=h.p,r=(h.t==='pt'||h.t==='radius'||h.t==='bend'?10:13)*px;
    ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=h.t==='pt'||h.t==='radius'||h.t==='bend'?'#ffb224':'#fff';ctx.fill();ctx.strokeStyle='#222';ctx.lineWidth=1.5*px;ctx.stroke();
    ctx.lineWidth=2*px;const m=5*px;ctx.beginPath();
    if(h.t==='delete'){ctx.moveTo(x-m,y-m);ctx.lineTo(x+m,y+m);ctx.moveTo(x+m,y-m);ctx.lineTo(x-m,y+m)}
    if(h.t==='dup'){ctx.moveTo(x-m,y);ctx.lineTo(x+m,y);ctx.moveTo(x,y-m);ctx.lineTo(x,y+m)}
    if(h.t==='scale'){ctx.moveTo(x-m,y-m);ctx.lineTo(x+m,y+m);ctx.moveTo(x+m,y);ctx.lineTo(x+m,y+m);ctx.lineTo(x,y+m)}
    if(h.t==='rotate'){ctx.arc(x,y,m,0,5)}
    ctx.stroke()});
  ctx.restore();
}

/* ---------- gestures ---------- */
const pointers=new Map();let act=null,raw=[];
const toDoc=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-origin[0])/k,(e.clientY-r.top-origin[1])/k]};
function hit(p){for(let i=doc.layers.length-1;i>=0;i--){const l=doc.layers[i];if(l.hidden||l.locked)continue;const q=local(l,p),b=boxOf(l);
  if(q[0]<b[0]||q[0]>b[2]||q[1]<b[1]||q[1]>b[3])continue;
  if(l.type==='text'){const L=layout(l);if(!L.glyphs.some(g=>Math.hypot(g.x-q[0],g.y-q[1])<l.size*.8+10/k))continue}
  return l}return null}
function startPinch(){const[a,b]=[...pointers.values()],l=cur();
  act={t:'pinch',d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),a:Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX),m:[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2],
  l:l&&!l.locked?l:null,o:l&&!l.locked?structuredClone(l):null,v:{...view}}}
function scaleLayer(l,o,f){if(l.type==='image'){l.w=clamp(o.w*f,20,8000);return}
  l.size=clamp(o.size*f,8,600);const g=l.size/o.size;
  for(const p of['radius','width','amp','spacing','baseline'])l[p]=o[p]*g;
  l.pts=o.pts.map(p=>[p[0]*g,p[1]*g]);l.draw=o.draw.map(p=>[p[0]*g,p[1]*g])}
cv.addEventListener('pointerdown',e=>{
  cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);document.activeElement?.blur();
  if(pointers.size===2){if(!drawing)startPinch();return}
  if(pointers.size>2)return;
  const p=toDoc(e);
  if(drawing){raw=[p];act={t:'draw'};return}
  const l=cur();
  if(l&&!l.hidden&&!l.locked){const q=local(l,p),h=handles(l).list.slice().reverse().find(h=>Math.hypot(h.p[0]-q[0],h.p[1]-q[1])<24/k);
    if(h){if(h.t==='delete'){remove(l);return}if(h.t==='dup'){duplicate(l);return}
      act={t:h.t,i:h.i,l,o:structuredClone(l),p,q};return}}
  const t=hit(p);
  if(t){const changed=t.id!==sel;sel=t.id;act={t:'move',l:t,o:structuredClone(t),p};if(changed)ui()}
  else act={t:'pan',c:[e.clientX,e.clientY],v:{...view},moved:false};
  render();
});
cv.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId)||!act)return;pointers.set(e.pointerId,e);
  const p=toDoc(e),{l,o}=act;
  if(act.t==='pinch'){if(pointers.size<2)return;const[a,b]=[...pointers.values()];
    const f=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/act.d;
    if(act.l){scaleLayer(act.l,act.o,f);let r=act.o.rot+(Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX)-act.a)*180/Math.PI;if(Math.abs(r%90)<3)r=Math.round(r/90)*90;act.l.rot=r}
    else{view.z=clamp(act.v.z*f,.25,6);view.px=act.v.px+(a.clientX+b.clientX)/2-act.m[0];view.py=act.v.py+(a.clientY+b.clientY)/2-act.m[1]}}
  else if(act.t==='draw'){const q=raw.at(-1);if(Math.hypot(p[0]-q[0],p[1]-q[1])>4/k){raw.push(p);render();requestAnimationFrame(()=>{ctx.strokeStyle='#ffb224';ctx.lineWidth=3/k;strokePts(ctx,raw)})}return}
  else if(act.t==='pan'){view.px=act.v.px+e.clientX-act.c[0];view.py=act.v.py+e.clientY-act.c[1];if(Math.hypot(e.clientX-act.c[0],e.clientY-act.c[1])>6)act.moved=true}
  else if(act.t==='move'){let x=o.x+p[0]-act.p[0],y=o.y+p[1]-act.p[1];guides={v:Math.abs(x)<8/k,h:Math.abs(y)<8/k};l.x=guides.v?0:x;l.y=guides.h?0:y}
  else if(act.t==='scale'){const c=[doc.w/2+o.x,doc.h/2+o.y];scaleLayer(l,o,Math.max(.05,Math.hypot(p[0]-c[0],p[1]-c[1])/Math.hypot(act.p[0]-c[0],act.p[1]-c[1])))}
  else if(act.t==='rotate'){const c=[doc.w/2+o.x,doc.h/2+o.y];let r=o.rot+(Math.atan2(p[1]-c[1],p[0]-c[0])-Math.atan2(act.p[1]-c[1],act.p[0]-c[0]))*180/Math.PI;r=((r+540)%360)-180;if(Math.abs(r-Math.round(r/45)*45)<3)r=Math.round(r/45)*45;l.rot=r}
  else if(act.t==='radius'){const q=local(l,p);l.radius=clamp(o.radius*Math.hypot(...q)/Math.max(1,Math.hypot(...act.q)),30,3000)}
  else if(act.t==='bend'){l.bend=clamp(Math.round(o.bend-(p[1]-act.p[1])*k*.9),-360,360)}
  else if(act.t==='pt'){l.pts[act.i]=local(l,p)}
  render();
});
function end(e){
  pointers.delete(e.pointerId);if(!act)return;
  if(act.t==='draw'){finishDraw();act=null;return}
  if(act.t==='pan'&&!act.moved&&e.type==='pointerup'){sel=null;ui()}
  if(pointers.size===0){act=null;guides={};commit();syncPanel();render()}
  else if(act.t==='pinch'){act=null;commit()}
}
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
cv.addEventListener('wheel',e=>{e.preventDefault();view.z=clamp(view.z*(e.deltaY>0?.92:1.08),.25,6);render()},{passive:false});

function finishDraw(){
  drawing=false;$('#hint').hidden=true;const l=cur();
  if(!l||raw.length<3){ui();render();return}
  let p=raw;for(let n=0;n<3;n++){const o=[p[0]];for(let i=1;i<p.length-1;i++)o.push([(p[i-1][0]+2*p[i][0]+p[i+1][0])/4,(p[i-1][1]+2*p[i][1]+p[i+1][1])/4]);o.push(p.at(-1));p=o}
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  l.draw=p.map(q=>[q[0]-cx,q[1]-cy]);l.shape='draw';l.flip=false;l.offset=0;l.x=cx-doc.w/2;l.y=cy-doc.h/2;l.rot=0;
  commit();ui();render();
}

/* ---------- layer actions ---------- */
function addLayer(l){doc.layers.push(l);sel=l.id;commit();ui();render()}
function remove(l){doc.layers=doc.layers.filter(x=>x!==l);sel=null;commit();ui();render();toast('Layer dihapus. Tombol urungkan mengembalikannya.')}
function duplicate(l){const c=structuredClone(l);c.id=uid();c.x+=30;c.y+=30;addLayer(c)}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)}

/* ---------- inspector ---------- */
const SHAPES=[['line','Lurus'],['circle','Lingkaran'],['semiTop','½ atas'],['semiBot','½ bawah'],['arc','Busur'],['wave','Gelombang'],['scurve','Huruf S'],['spiral','Spiral'],['ellipse','Oval'],['heart','Hati'],['rect','Kotak'],['poly','Segi banyak'],['star','Bintang'],['inf','Tak hingga'],['bezier','Kurva bebas'],['draw','Gambar jalur']];
const USES={radius:['circle','semiTop','semiBot','spiral','ellipse','heart','rect','poly','star','inf'],ratio:['ellipse','rect','inf'],bend:['arc'],width:['line','wave','scurve'],amp:['wave','scurve'],freq:['wave'],turns:['spiral'],sides:['poly','star'],position:['circle','semiTop','semiBot','ellipse','heart','rect','poly','star','inf']};
const SWATCH=['#ffffff','#111111','#ffb224','#e5383b','#ff6fb5','#8b5cf6','#2563eb','#06b6d4','#22a06b','#f5e6c8'];
const slider=(key,label,min,max,step=1,mul=1,scope='l')=>{const t=scope==='d'?doc:cur(),v=Math.round(t[key]*mul*100)/100;return`<div class="sl"><label for="s-${key}">${label}</label><input type="range" id="s-${key}" data-k="${key}" data-mul="${mul}" data-s="${scope}" min="${min}" max="${max}" step="${step}" value="${v}"><input type="number" aria-label="${label}" data-k="${key}" data-mul="${mul}" data-s="${scope}" step="${step}" value="${v}"></div>`};
const color=(key,label,scope='l')=>{const v=(scope==='d'?doc:cur())[key];return`<h3>${label}</h3><div class="row">${SWATCH.map(c=>`<button class="sw" style="background:${c}" data-color="${c}" data-k="${key}" data-s="${scope}" aria-label="${label} ${c}"></button>`).join('')}<input type="color" value="${v}" data-k="${key}" data-s="${scope}" aria-label="${label} kustom"></div>`};
const toggle=(key,label)=>`<button class="chip" data-toggle="${key}" aria-pressed="${!!cur()[key]}">${label}</button>`;
const BLEND=[['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['soft-light','Soft light'],['difference','Difference']];
const PANELS={
  bentuk:l=>`<div class="grid">${SHAPES.map(([id,n])=>`<button class="tile" data-shape="${id}" aria-pressed="${l.shape===id}">${icon(id)}<span>${n}</span></button>`).join('')}</div>
    ${l.shape==='draw'?'<div class="row"><button class="chip" data-shape="draw">Gambar ulang jalur</button></div>':''}
    <h3>Atur bentuk</h3><div class="row">${toggle('flip','Balik sisi')}${toggle('fit','Penuhi jalur')}${toggle('upright','Huruf tegak')}</div>
    ${[['bend','Lengkungan (°)',-360,360],['radius','Jari-jari',30,1200],['ratio','Tinggi bentuk',.2,1.5,.05],['width','Lebar',100,2000],['amp','Tinggi gelombang',-300,300],['freq','Jumlah gelombang',.5,6,.25],['turns','Putaran spiral',1,6,.25],['sides',l.shape==='star'?'Ujung bintang':'Jumlah sisi',3,12],['position','Posisi di lingkar (°)',-180,180]].filter(a=>USES[a[0]].includes(l.shape)).map(a=>slider(...a)).join('')}
    ${slider('offset','Geser sepanjang jalur (%)',-50,50,.5)}${slider('baseline','Naik / turun dari jalur',-200,200)}`,
  teks:l=>`<textarea id="txt" aria-label="Isi teks" rows="2">${esc(l.text)}</textarea>
    <h3>Font</h3><div class="fonts">${allFonts().map(f=>`<button data-font="${esc(f)}" style="font-family:'${esc(f)}'" aria-pressed="${l.font===f}">${esc(f)}</button>`).join('')}</div>
    <div class="row"><button class="chip" data-do="font">Pasang font (.ttf / .otf)</button></div>
    <div class="row">${toggle('bold','<b>B</b>')}${toggle('italic','<i>I</i>')}${toggle('upper','KAPITAL')}</div>
    <div class="row">${[['left','Awal'],['center','Tengah'],['right','Akhir']].map(([v,n])=>`<button class="chip" data-align="${v}" aria-pressed="${l.align===v}">${n}</button>`).join('')}</div>
    ${slider('size','Ukuran',8,400)}${slider('spacing','Jarak huruf',-30,100,.5)}${slider('lineGap','Jarak baris',.6,3,.05)}`,
  gaya:l=>`${color('fill','Warna teks')}<div class="row">${toggle('grad','Gradasi')}</div>${l.grad?color('fill2','Warna kedua')+slider('gradAngle','Arah gradasi (°)',0,360):''}
    ${color('stroke','Garis tepi')}${slider('strokeW','Tebal garis tepi',0,40,.5)}${color('stroke2','Garis tepi luar')}${slider('stroke2W','Tebal garis luar',0,40,.5)}
    <h3>Pita di belakang teks</h3><div class="row">${toggle('band','Pita')}</div>${l.band?slider('bandPad','Tebal pita',-10,100)+color('bandColor','Warna pita'):''}
    <h3>Garis hias mengikuti jalur</h3><div class="row">${toggle('guide','Garis')}</div>${l.guide?slider('guideW','Tebal garis',1,60)+slider('guideGap','Jarak garis dari jalur',-200,200)+color('guideColor','Warna garis'):''}`,
  efek:l=>`${slider('opacity','Transparansi (%)',0,100,1,100)}${slider('rot','Rotasi (°)',-180,180)}
    <h3>Bayangan</h3><div class="row">${toggle('shadow','Bayangan')}</div>${l.shadow?slider('shBlur','Kelembutan',0,80)+slider('shX','Geser X',-80,80)+slider('shY','Geser Y',-80,80)+slider('shAlpha','Kepekatan (%)',0,100,1,100)+color('shColor','Warna bayangan'):''}
    ${l.type==='text'?slider('glow','Cahaya (glow)',0,80)+(l.glow?color('glowColor','Warna cahaya'):''):''}
    <h3>Mode campur</h3><select data-select="blend" aria-label="Mode campur">${BLEND.map(([v,n])=>`<option value="${v}" ${l.blend===v?'selected':''}>${n}</option>`).join('')}</select>`
};
const arrange=()=>`<h3>Posisi</h3><div class="row"><button class="chip" data-do="center">Ke tengah</button><button class="chip" data-do="dup">Duplikat</button><button class="chip" data-do="front">Ke depan</button><button class="chip" data-do="back">Ke belakang</button><button class="chip danger" data-do="del">Hapus</button></div>`;
function ui(){
  const l=cur(),tabs=$('.tabs'),panel=$('#panel'),scroll=panel.scrollTop,fs=$('.fonts')?.scrollTop;
  const list=!l?[]:l.type==='text'?[['bentuk','Bentuk'],['teks','Teks'],['gaya','Gaya'],['efek','Efek']]:[['gambar','Gambar'],['efek','Efek']];
  if(l&&!list.some(t=>t[0]===tab))tab=list[0][0];
  tabs.innerHTML=list.map(([id,n])=>`<button role="tab" data-tab="${id}" aria-selected="${tab===id}">${n}</button>`).join('');
  tabs.hidden=!l;
  if(!l)panel.innerHTML=`<p class="note">Ketuk teks atau gambar di kanvas untuk mengubahnya. Geser area kosong untuk menggeser tampilan, cubit untuk zoom.</p><div class="row"><button class="chip" data-do="newtext">Tambah teks</button></div>`+canvasPanel();
  else if(tab==='gambar')panel.innerHTML=slider('w','Ukuran gambar',20,3000)+`<div class="row">${toggle('flip','Cermin')}</div>`+arrange();
  else panel.innerHTML=PANELS[tab](l)+arrange();
  panel.scrollTop=scroll;if($('.fonts')&&fs)$('.fonts').scrollTop=fs;buttons();
}
function syncPanel(){const l=cur();$$('#panel [data-k]').forEach(el=>{if(el.tagName!=='INPUT'||el.type==='color'||el===document.activeElement)return;const t=el.dataset.s==='d'?doc:l;if(t)el.value=Math.round(t[el.dataset.k]*el.dataset.mul*100)/100})}

/* ---------- canvas panel ---------- */
const SIZES=[['Persegi 1:1',1080,1080],['Feed 4:5',1080,1350],['Story 9:16',1080,1920],['YouTube 16:9',1920,1080],['A4 cetak',2480,3508],['Stiker 2000',2000,2000]];
const canvasPanel=()=>`<h3>Ukuran kanvas</h3><div class="row">${SIZES.map(([n,w,h])=>`<button class="chip" data-size="${w}x${h}" aria-pressed="${doc.w===w&&doc.h===h}">${n}</button>`).join('')}</div>
  <div class="row"><input class="tx" style="width:110px" type="number" inputmode="numeric" data-dim="w" value="${doc.w}" aria-label="Lebar px"> × <input class="tx" style="width:110px" type="number" inputmode="numeric" data-dim="h" value="${doc.h}" aria-label="Tinggi px"></div>
  <h3>Latar</h3><div class="row"><button class="chip" data-dtoggle="transparent" aria-pressed="${doc.transparent}">Transparan</button><button class="chip" data-dtoggle="bgGrad" aria-pressed="${doc.bgGrad}">Gradasi</button></div>
  ${color('bg','Warna latar','d')}${doc.bgGrad?color('bg2','Warna latar kedua','d'):''}
  <h3>Foto latar</h3><div class="row"><button class="chip" data-do="photo">${doc.photo?'Ganti foto':'Pilih foto'}</button>${doc.photo?`<button class="chip" data-do="fit">${doc.photoFit==='cover'?'Tampilkan utuh':'Penuhi kanvas'}</button><button class="chip" data-do="photosize">Samakan ukuran foto</button><button class="chip danger" data-do="nophoto">Hapus foto</button>`:''}</div>
  ${doc.photo?slider('dim','Gelapkan foto (%)',0,90,1,1,'d')+slider('blur','Buramkan foto',0,60,1,1,'d'):''}`;

/* ---------- input ---------- */
function apply(el){const t=el.dataset.s==='d'?doc:cur();if(!t)return;const key=el.dataset.k;
  if(el.type==='color'){t[key]=el.value}else{const v=parseFloat(el.value);if(!isFinite(v))return;const mul=+el.dataset.mul;t[key]=v/mul;
    $$(`#panel [data-k="${key}"][data-s="${el.dataset.s}"]`).forEach(o=>{if(o!==el&&o.type!=='color'&&o.tagName==='INPUT')o.value=el.value})}
  render();later()}
document.addEventListener('input',e=>{const el=e.target;
  if(el.id==='txt'){cur().text=el.value;render();later()}
  else if(el.dataset.k&&el.tagName==='INPUT')apply(el)});
document.addEventListener('change',e=>{const el=e.target,l=cur();
  if(el.dataset.select){l[el.dataset.select]=el.value;commit();render()}
  if(el.dataset.dim){doc[el.dataset.dim]=clamp(Math.round(+el.value)||1080,64,4096);commit();render()}
  if(el.dataset.k==='glow')ui()});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,l=cur();
  if(d.tab){tab=d.tab;$('#panel').scrollTop=0}
  else if(d.shape){if(d.shape==='draw'){drawing=true;const h=$('#hint');h.textContent='Gambar jalur teks di kanvas dengan jari atau Apple Pencil';h.hidden=false;render();return}
    l.shape=d.shape;l.offset=0;l.flip=false;l.position=0;if(d.shape==='bezier')l.pts=[[-400,100],[-150,-200],[150,-200],[400,100]].map(p=>[p[0]*l.size/80,p[1]*l.size/80])}
  else if(d.font)l.font=d.font;
  else if(d.align)l.align=d.align;
  else if(d.toggle)l[d.toggle]=!l[d.toggle];
  else if(d.dtoggle)doc[d.dtoggle]=!doc[d.dtoggle];
  else if(d.color){(d.s==='d'?doc:l)[d.k]=d.color}
  else if(d.size){[doc.w,doc.h]=d.size.split('x').map(Number);view={z:1,px:0,py:0}}
  else if(d.do)return DO[d.do]?.();
  else if(d.act)return ACT[d.act]();
  else return;
  commit();ui();render();if(b.closest('#dlg'))CANVAS_DLG();
});
const DO={
  newtext:()=>ACT.text(),font:()=>$('#fFont').click(),photo:()=>{$('#dlg').close();$('#fPhoto').click()},
  center:()=>{const l=cur();l.x=l.y=0;commit();render()},
  dup:()=>duplicate(cur()),del:()=>remove(cur()),
  front:()=>{const l=cur();doc.layers=doc.layers.filter(x=>x!==l).concat(l);commit();render()},
  back:()=>{const l=cur();doc.layers=[l].concat(doc.layers.filter(x=>x!==l));commit();render()},
  fit:()=>{doc.photoFit=doc.photoFit==='cover'?'contain':'cover';after()},
  nophoto:()=>{doc.photo=null;after()},
  photosize:()=>{const i=img(doc.photo),f=Math.min(1,3000/Math.max(i.naturalWidth,i.naturalHeight));doc.w=Math.round(i.naturalWidth*f);doc.h=Math.round(i.naturalHeight*f);view={z:1,px:0,py:0};after()}
};
function after(){commit();ui();render();if($('#dlg').open&&$('#dlg').dataset.kind==='canvas')CANVAS_DLG()}
function dialog(title,html,kind=''){const d=$('#dlg');d.dataset.kind=kind;d.innerHTML=`<h2>${title}<button class="ib" data-close aria-label="Tutup">✕</button></h2>${html}`;d.querySelector('[data-close]').onclick=()=>d.close();if(!d.open)d.showModal();return d}
function CANVAS_DLG(){if($('#dlg').dataset.kind==='canvas'&&$('#dlg').open)dialog('Kanvas',canvasPanel(),'canvas')}
function layersDlg(){
  const d=dialog('Layer',doc.layers.length?[...doc.layers].reverse().map(l=>`<div class="layer ${l.id===sel?'on':''}" data-id="${l.id}"><button data-a="pick">${l.type==='text'?esc(l.text.replace(/\n/g,' ')||'(kosong)'):'Gambar'}</button><button class="ib" data-a="up" aria-label="Naikkan">${icon('up')}</button><button class="ib" data-a="down" aria-label="Turunkan">${icon('dn')}</button><button class="ib" data-a="eye" aria-label="${l.hidden?'Tampilkan':'Sembunyikan'}">${icon(l.hidden?'off':'eye')}</button><button class="ib" data-a="lock" aria-label="${l.locked?'Buka kunci':'Kunci'}">${icon(l.locked?'lock':'unlock')}</button></div>`).join(''):'<p class="note">Belum ada layer. Tambah teks dari tombol Teks.</p>');
  d.querySelectorAll('[data-a]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const id=b.closest('.layer').dataset.id,i=doc.layers.findIndex(l=>l.id===id),l=doc.layers[i],a=b.dataset.a;
    if(a==='pick'){sel=id;d.close();ui();render();return}
    if(a==='eye')l.hidden=!l.hidden;if(a==='lock')l.locked=!l.locked;
    const j=a==='up'?i+1:a==='down'?i-1:i;if(j!==i&&j>=0&&j<doc.layers.length)[doc.layers[i],doc.layers[j]]=[doc.layers[j],doc.layers[i]];
    commit();render();layersDlg()});
}

/* ---------- templates ---------- */
const T=o=>textLayer(o);
const TPL=[
 ['Stempel bulat',{bg:'#f4efe2',layers:()=>[T({text:'KOPI SENJA NUSANTARA',shape:'circle',radius:390,size:82,fill:'#5a2e17',font:'Oswald',bold:true,spacing:8}),T({text:'★ SEJAK 2020 ★',shape:'circle',flip:true,radius:390,size:64,fill:'#5a2e17',font:'Oswald',bold:true,spacing:10}),T({text:'SENJA',shape:'line',size:136,fill:'#5a2e17',font:'Alfa Slab One',guide:false}),T({text:' ',shape:'circle',radius:465,guide:true,guideW:14,guideColor:'#5a2e17'}),T({text:' ',shape:'circle',radius:312,guide:true,guideW:6,guideColor:'#5a2e17'})]}],
 ['Lengkung retro',{bg:'#16324f',layers:()=>[T({text:'Selamat Datang',font:'Lobster',size:130,shape:'arc',bend:110,y:-150,fill:'#ffd166',strokeW:6,stroke:'#7a1f1f',shadow:true}),T({text:'DI DESA KAMI',font:'Bebas Neue',size:190,shape:'line',y:80,fill:'#fff4d6',spacing:10})]}],
 ['Gelombang pesta',{bg:'#ff6fb5',layers:()=>[T({text:'SELAMAT ULANG TAHUN',font:'Fredoka',bold:true,size:78,shape:'wave',amp:90,width:980,fill:'#ffffff',strokeW:8,stroke:'#6d1b7b'}),T({text:'semoga bahagia selalu',font:'Pacifico',size:70,shape:'semiBot',radius:380,fill:'#3b0a45'})]}],
 ['Cincin neon',{bg:'#0d0f1c',layers:()=>[T({text:'MALAM MINGGU • LIVE MUSIC • ',font:'Righteous',size:76,shape:'circle',radius:390,fit:true,fill:'#7df9ff',glow:30,glowColor:'#00c8ff'}),T({text:'JAM\n8',font:'Monoton',size:170,shape:'line',fill:'#ff5ea8',glow:24,glowColor:'#ff2d8a'})]}],
 ['Pita diskon',{bg:'#fff4d6',layers:()=>[T({text:'PROMO AKHIR TAHUN',font:'Anton',size:90,shape:'arc',bend:70,y:-130,band:true,bandPad:30,bandColor:'#d7263d',spacing:4}),T({text:'50%',font:'Abril Fatface',size:300,shape:'line',y:130,fill:'#16324f'})]}],
 ['Hati',{bg:'#7a1038',layers:()=>[T({text:'aku sayang kamu ♥ aku sayang kamu ♥ ',font:'Dancing Script',bold:false,size:64,shape:'heart',radius:390,fit:true,fill:'#ffd6e0'}),T({text:'Kita',font:'Great Vibes',size:220,shape:'line',fill:'#ffffff'})]}]];
function tplDlg(){
  const d=dialog('Template','<p class="note">Memakai template mengganti layer yang ada. Urungkan untuk kembali.</p><div class="tpl">'+TPL.map(([n],i)=>`<button data-i="${i}"><canvas width="300" height="300"></canvas>${n}</button>`).join('')+'</div>');
  d.querySelectorAll('[data-i]').forEach(b=>{const[,t]=TPL[b.dataset.i],c=b.querySelector('canvas').getContext('2d'),keep=doc;
    doc={...keep,w:1080,h:1080,bg:t.bg,bgGrad:false,transparent:false,photo:null,layers:t.layers()};c.setTransform(300/1080,0,0,300/1080,0,0);paintDoc(c,300/1080);doc=keep;
    b.onclick=ev=>{ev.stopPropagation();doc.layers=t.layers();Object.assign(doc,{w:1080,h:1080,bg:t.bg,bgGrad:false,transparent:false,photo:null});sel=doc.layers[0].id;view={z:1,px:0,py:0};tab='teks';d.close();commit();ui();render()}});
  render();
}
const ACT={
  text:()=>{tab='teks';addLayer(textLayer({font:cur()?.font||'Montserrat',size:Math.round(doc.w*.075),radius:Math.round(Math.min(doc.w,doc.h)*.33),text:'Ketik teksmu'}));$('#txt')?.select()},
  photo:()=>$('#fPhoto').click(),sticker:()=>$('#fSticker').click(),
  canvas:()=>{dialog('Kanvas',canvasPanel(),'canvas')},tpl:tplDlg,layers:layersDlg};

/* ---------- files ---------- */
const readURL=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)});
async function shrink(file,max){const url=await readURL(file),i=new Image();i.src=url;await i.decode();
  const f=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*f);c.height=Math.round(i.naturalHeight*f);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
  const png=/png|webp|gif|svg/.test(file.type);const out=c.toDataURL(png?'image/png':'image/jpeg',.92);const n=img(out);await n.decode();return[out,n]}
const onFile=(id,fn)=>$(id).addEventListener('change',async e=>{const files=[...e.target.files];e.target.value='';for(const f of files)try{await fn(f)}catch{toast('File itu tidak bisa dibuka. Coba format lain.')}});
onFile('#fPhoto',async f=>{const[u,i]=await shrink(f,3000);const first=!doc.photo;doc.photo=u;doc.photoFit='cover';doc.transparent=false;
  if(first){const s=Math.min(1,3000/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.round(i.naturalWidth*s),h=Math.round(i.naturalHeight*s),r=w/doc.w;doc.layers.forEach(l=>{l.x*=r;l.y*=h/doc.h;if(l.type==='text')scaleLayer(l,structuredClone(l),Math.min(w,h)/Math.min(doc.w,doc.h));else l.w*=r});doc.w=w;doc.h=h;view={z:1,px:0,py:0}}
  commit();ui();render()});
onFile('#fSticker',async f=>{const[u]=await shrink(f,1600);addLayer({id:uid(),type:'image',src:u,x:0,y:0,w:doc.w*.5,rot:0,opacity:1,hidden:false,locked:false,flip:false,shadow:false,shColor:'#000000',shAlpha:.5,shBlur:12,shX:6,shY:8,blend:'source-over'})});
onFile('#fFont',async f=>{const name=f.name.replace(/\.[^.]+$/,'').replace(/["'\\<>&]/g,''),data=await f.arrayBuffer();await addFace(name,data.slice(0));
  userFonts=userFonts.filter(x=>x.name!==name).concat({name,data});await dbSet('fonts',userFonts);const l=cur();if(l?.type==='text')l.font=name;commit();ui();render();toast('Font '+name+' terpasang')});
onFile('#fProj',async f=>{const d=JSON.parse(await f.text());if(!Array.isArray(d.layers))throw 0;
  d.layers=d.layers.map(l=>l.type==='image'?l:textLayer(l));d.layers.forEach(l=>l.id=String(l.id).replace(/\W/g,''));
  doc=Object.assign({},doc,d);sel=doc.layers.at(-1)?.id||null;$('#dlg').close();view={z:1,px:0,py:0};commit();ui();render()});

/* ---------- export ---------- */
function renderPNG(mult,jpg){
  const m=Math.min(mult,Math.sqrt(16e6/(doc.w*doc.h))),c=document.createElement('canvas');c.width=Math.round(doc.w*m);c.height=Math.round(doc.h*m);
  const x=c.getContext('2d');if(jpg){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.setTransform(c.width/doc.w,0,0,c.height/doc.h,0,0);paintDoc(x,c.width/doc.w);
  return new Promise(r=>c.toBlob(r,jpg?'image/jpeg':'image/png',.93));
}
const downloads=(window.claude?.use?window.claude.use('downloads'):Promise.resolve(null)).catch(()=>null);
async function save(blob,name){
  const native=window.webkit?.messageHandlers?.save;
  if(native){native.postMessage({name,data:(await readURL(blob)).split(',')[1]});return}
  const d=await downloads;
  if(d){try{await d.save({filename:name,data:blob});return}catch(e){toast('Penyimpanan dibatalkan atau ditolak. Kamu bisa tahan gambar pratinjau untuk menyimpan.');return}}
  if(window.claude?.use){toast('Tampilan ini tidak bisa mengunduh. Tahan gambar pratinjau lalu pilih Simpan.');return}
  const file=new File([blob],name,{type:blob.type});
  if(navigator.canShare?.({files:[file]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
let exp={mult:1,jpg:false};
async function exportDlg(){
  commit();await document.fonts.ready;
  const blob=await renderPNG(exp.mult,exp.jpg),url=await readURL(blob);
  const d=dialog('Simpan gambar',`<img id="preview" src="${url}" alt="Pratinjau hasil">
   <div class="row">${[1,2,3].map(m=>`<button class="chip" data-m="${m}" aria-pressed="${exp.mult===m}">${m}×</button>`).join('')}<button class="chip" data-f="png" aria-pressed="${!exp.jpg}">PNG</button><button class="chip" data-f="jpg" aria-pressed="${exp.jpg}">JPG</button></div>
   <p class="note">${Math.round(doc.w*exp.mult)} × ${Math.round(doc.h*exp.mult)} px${doc.w*doc.h*exp.mult**2>16e6?' (dibatasi 16 MP oleh Safari)':''}. Bisa juga tahan gambar lalu "Simpan ke Foto".</p>
   <div class="row"><button class="ib primary" id="doSave">${icon('down')} Simpan</button></div>`);
  d.querySelectorAll('[data-m]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();exp.mult=+b.dataset.m;exportDlg()});
  d.querySelectorAll('[data-f]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();exp.jpg=b.dataset.f==='jpg';exportDlg()});
  d.querySelector('#doSave').onclick=ev=>{ev.stopPropagation();save(blob,'lengkung.'+(exp.jpg?'jpg':'png'))};
}
function projDlg(){
  const d=dialog('Proyek',`<p class="note">Desain tersimpan otomatis di iPad ini. Untuk cadangan atau pindah perangkat, simpan file proyek.</p>
  <div class="row"><button class="chip" id="pSave">Simpan file proyek</button><button class="chip" id="pOpen">Buka file proyek</button><button class="chip" id="pNew">Desain baru</button></div>`);
  d.querySelector('#pSave').onclick=()=>save(new Blob([JSON.stringify(doc)],{type:'application/json'}),'proyek-lengkung.json');
  d.querySelector('#pOpen').onclick=()=>$('#fProj').click();
  d.querySelector('#pNew').onclick=ev=>{ev.stopPropagation();const l=textLayer();doc={...doc,w:1080,h:1080,bg:'#1f3a5f',bgGrad:false,transparent:false,photo:null,layers:[l]};sel=l.id;view={z:1,px:0,py:0};d.close();commit();ui();render();toast('Desain baru. Urungkan untuk kembali.')};
}

/* ---------- boot ---------- */
$('#undo').innerHTML=icon('undo');$('#redo').innerHTML=icon('redo');$('#proj').innerHTML=icon('save');$('#export').innerHTML=icon('down')+'<span id="lblExp">Simpan</span>';$('#export').setAttribute('aria-label','Simpan gambar');
[['text','Teks'],['photo','Foto'],['sticker','Gambar'],['canvas','Kanvas'],['tpl','Template'],['layers','Layer']].forEach(([a,n])=>$(`[data-act=${a}]`).innerHTML=icon(a)+n);
$('#undo').onclick=()=>travel(past,future);$('#redo').onclick=()=>travel(future,past);
$('#export').onclick=exportDlg;$('#proj').onclick=projDlg;
$('#zin').onclick=()=>{view.z=clamp(view.z*1.25,.25,6);render()};$('#zout').onclick=()=>{view.z=clamp(view.z/1.25,.25,6);render()};$('#zfit').onclick=()=>{view={z:1,px:0,py:0};render()};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const m=e.metaKey||e.ctrlKey,l=cur();
  if(m&&e.key==='z'){e.preventDefault();e.shiftKey?travel(future,past):travel(past,future)}
  else if(l&&!l.locked&&(e.key==='Backspace'||e.key==='Delete'))remove(l);
  else if(l&&!l.locked&&e.key.startsWith('Arrow')){e.preventDefault();const n=e.shiftKey?10:1;l.x+={ArrowLeft:-n,ArrowRight:n}[e.key]||0;l.y+={ArrowUp:-n,ArrowDown:n}[e.key]||0;render();later()}});
new ResizeObserver(render).observe($('#stage'));
(async()=>{
  await Promise.all(Object.entries(FONTS).map(([n,u])=>addFace(n,`url(${u})`).catch(()=>{})));
  for(const f of (await dbGet('fonts'))||[])try{await addFace(f.name,f.data.slice(0));userFonts.push(f)}catch{}
  const s=await dbGet('doc');if(s)try{const d=JSON.parse(s);d.layers=d.layers.map(l=>l.type==='image'?l:textLayer(l));doc=d;sel=doc.layers[0]?.id||null}catch{}
  last=JSON.stringify(doc);ui();render();document.body.dataset.ready=1;
})();
if('serviceWorker'in navigator&&!window.claude&&location.protocol==='https:'&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{});
