'use strict';
/* ---------- Partículas e marcas ---------- */
const SN=1500,snowV=(()=>{const r=rng(4),a=new Float32Array(SN*8);for(let i=0;i<SN;i++){const p=[r(),r(),r()],s=.1+r()*.9;a.set([...p,s,...p,-s],i*8)}const b=buf(a);return{l:vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);attr(0,4,4,0)}),p:vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);attr(0,4,8,0)})}})();
const PN=340,puf=Array.from({length:PN},()=>({l:0})),pD=new Float32Array(PN*6),pB=buf(pD.byteLength,gl.DYNAMIC_DRAW);let pi=0;
const pV=vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,quad);attr(0,2,2,0);gl.bindBuffer(gl.ARRAY_BUFFER,pB);attr(1,4,6,0,1);attr(2,2,6,4,1)});
const spray=(x,y,z,vx,vy,vz,s,l)=>{const p=puf[pi=(pi+1)%PN];Object.assign(p,{x,y,z,vx,vy,vz,s,l,m:l,r:Math.random()})};
const TN=900,tD=new Float32Array(TN*24),tB=buf(tD.byteLength,gl.DYNAMIC_DRAW),tV=vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,tB);attr(0,4,4,0)});let ti=0,tl=[null,null];
const clearFx=()=>{tD.fill(0);gl.bindBuffer(gl.ARRAY_BUFFER,tB);gl.bufferSubData(gl.ARRAY_BUFFER,0,tD);tl=[null,null];for(const p of puf)p.l=0};
function track(w,x,z,on,al){const p=tl[w];if(!on){tl[w]=null;return}if(!p){tl[w]={x,z};return}const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);if(l<.6)return;if(l>4){tl[w]={x,z};return}
 const nx=dz/l*.13,nz=-dx/l*.13,V=(x,z,a)=>[x,T.gh(x,z)+.025,z,a],a0=p.a??al,A=p.n?V(p.x+p.n[0],p.z+p.n[1],a0):V(p.x+nx,p.z+nz,a0),B=p.n?V(p.x-p.n[0],p.z-p.n[1],a0):V(p.x-nx,p.z-nz,a0),C=V(x+nx,z+nz,al),D=V(x-nx,z-nz,al);
 tD.set([...A,...B,...C,...B,...D,...C],ti*24);gl.bindBuffer(gl.ARRAY_BUFFER,tB);gl.bufferSubData(gl.ARRAY_BUFFER,ti*96,tD,ti*24,24);ti=(ti+1)%TN;tl[w]={x,z,n:[nx,nz],a:al}}

/* ---------- Som ---------- */
let AC=null,au={},sound=store.get('som')??true,voice=store.get('voz')??true,musica=store.get('musica')??true;
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)}catch{return}
 const g=(v,d)=>{const n=AC.createGain();n.gain.value=v;n.connect(d);return n},f=(t,q,d)=>{const n=AC.createBiquadFilter();n.type=t;n.frequency.value=q;n.connect(d);return n},os=(t,d)=>{const n=AC.createOscillator();n.type=t;n.connect(d);n.start();return n};
 au.m=g(sound?.7:0,AC.destination);const nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;au.nb=nb;
 const ns=k=>{const n=AC.createBufferSource();n.buffer=nb;n.loop=true;n.connect(k);n.start()};
 au.eg=g(0,au.m);au.ef=f('lowpass',500,au.eg);const sh=AC.createWaveShaper();sh.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i/128-1)*3));sh.connect(au.ef);const pre=g(.4,sh);au.o=[os('sawtooth',pre),os('square',pre),os('sawtooth',pre)];
 au.wg=g(0,au.m);au.wf=f('bandpass',500,au.wg);ns(au.wf);au.sg=g(0,au.m);au.sf=f('bandpass',2300,au.sg);ns(au.sf);
 au.cg=g(0,au.m);au.cf=f('highpass',1800,au.cg);ns(au.cf);au.mg=g(.17,au.m);au.mf=f('lowpass',1100,au.mg);const dl=AC.createDelay(1);dl.delayTime.value=.45;const fb=g(.42,dl);dl.connect(fb);dl.connect(au.mf);au.dl=dl;au.nt=AC.currentTime+.1;au.st=0}
const blip=(f,l,v=.2,t='square')=>{if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+l);o.connect(g).connect(au.m);o.start();o.stop(AC.currentTime+l)};
const thud=v=>{if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=au.nb;f.type='lowpass';f.frequency.value=260;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.35);s.connect(f).connect(g).connect(au.m);s.start();s.stop(AC.currentTime+.4)};
const CH=[[45,57,60,64],[41,53,57,60],[36,55,60,64],[43,55,59,62]];
function music(){if(!AC||AC.state!=='running')return;if(au.nt<AC.currentTime)au.nt=AC.currentTime+.05;while(au.nt<AC.currentTime+.15){const b=60/92/4,i=au.st%64,c=CH[i>>4],t=au.nt,hz=m=>440*2**((m-69)/12);
  const n=(m,ty,l,v,d)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=hz(m);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.5,l*.2));g.gain.linearRampToValueAtTime(0,t+l);o.connect(g).connect(d);o.start(t);o.stop(t+l+.05)};
  if(i%16===0)for(const m of c.slice(1)){n(m,'sawtooth',b*17,.13,au.mf);n(m+.08,'sawtooth',b*17,.13,au.mf)}
  if(i%2===0)n(c[0]-(i%8===6?0:12)+12,'triangle',b*1.7,.5,au.mf);
  if([0,3,6,8,11,14].includes(i%16))n(c[1+(i*5+(i>>4))%3]+12,'triangle',b*2,.22,au.dl);
  au.nt+=b;au.st++}}
function say(t){if(!voice||!sound)return;try{const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.rate=1.35;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}
