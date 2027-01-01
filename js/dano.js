'use strict';
/* ---------- Dano ----------
   Só aparência: a lataria amassa e perde a tinta onde bateu, e os faróis quebram. Não muda a física.
   A malha do carro é dividida em triângulos pequenos e deformada a cada batida. */
let dano=null;
const LATA=hex('#3a3c40'),CACO=hex('#14161a');
function fina(p){const o=[],L2=.34*.34,d=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
 for(let i=0;i<p.length;i+=21){const c=p.slice(i+3,i+7),P=[[p[i],p[i+1],p[i+2]],[p[i+7],p[i+8],p[i+9]],[p[i+14],p[i+15],p[i+16]]],F=[P];
  while(F.length){const[a,b,e]=F.pop(),x=d(a,b),y=d(b,e),z=d(e,a),k=Math.max(x,y,z);if(k<=L2){o.push(...a,...c,...b,...c,...e,...c);continue}
   if(k===x){const q=m(a,b);F.push([a,q,e],[q,b,e])}else if(k===y){const q=m(b,e);F.push([a,b,q],[a,q,e])}else{const q=m(e,a);F.push([a,b,q],[q,b,e])}}}
 return new Float32Array(o)}
/* carro inteiro outra vez; a malha fina fica pronta na largada para a primeira batida não travar */
function consertaCarro(){dano=null;car.fina??=fina(car.pts)}
function novoDano(){const b=car.fina??=fina(car.pts),v=b.slice(),B=buf(v);if(novoDano.B){gl.deleteBuffer(novoDano.B);gl.deleteVertexArray(novoDano.v)}novoDano.B=B;
 novoDano.v=vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,B);attr(0,3,7,0);attr(1,4,7,3)});
 dano={de:car,b,v,B,d:new Float32Array(b.length/7*3),w:new Float32Array(b.length/21),t:0,m:{n:b.length/7,v:novoDano.v}}}
/* u: empurrão recebido; o: parte do carro que tocou (frente, meio, traseira); f: força de 0 a 1; largo: muro ou cerca */
function amassa(ux,uz,o,f,largo){if(mode!=='run')return;if(dano?.de!==car)novoDano();if(time-dano.t<.35&&f<=dano.f)return;dano.t=time;dano.f=f;
 const s=Math.sin(C.a),c=Math.cos(C.a),lx=-(ux*c-uz*s),lz=-(ux*s+uz*c),S=M.S,px=clamp(lx*.95,-.88,.88),pz=clamp(o+lz*(o>0?S[5][0]-o:o<0?-S[0][0]+o:.9),S[0][0],S[5][0]),py=.6+(M.lift||0);
 const fundo=.015+.17*f,R=(largo?.45:.36)+.28*f,{b,v,d,w}=dano,q=pz*7+px*5;
 for(let i=0,k=0;i<b.length;i+=7,k+=3){const x=b[i],y=b[i+1],z=b[i+2],e=((x-px)**2+((y-py)*.65)**2+(z-pz)**2)/(R*R);if(e>6)continue;
  const g=Math.exp(-e),n=Math.sin(x*8+q)*Math.sin(y*10+1)+Math.sin(z*9-q)*.7,a=fundo*g*(.8+.35*n);d[k]-=lx*a;d[k+1]+=fundo*g*n*.22;d[k+2]-=lz*a;
  const l=Math.hypot(d[k],d[k+1],d[k+2]);if(l>.18)for(let j=0;j<3;j++)d[k+j]*=.18/l;for(let j=0;j<3;j++)v[i+j]=b[i+j]+d[k+j]}
 for(let t=0,i=0;t<w.length;t++,i+=21){const x=(b[i]+b[i+7]+b[i+14])/3,y=(b[i+1]+b[i+8]+b[i+15])/3,z=(b[i+2]+b[i+9]+b[i+16])/3,g=Math.exp(-((x-px)**2+((y-py)*.8)**2+(z-pz)**2)/(R*R))*(.06+f*.6);if(g<.03)continue;w[t]+=g;
  const mt=b[i+6],r=Math.abs(Math.sin(x*91+y*57+z*33)*43758)%1;let cor=null,m2=mt;if(mt===1||mt===2){if(w[t]>.5){cor=CACO;m2=4}}else if(mt===0&&r<w[t]*.75)cor=LATA;
  if(cor)for(let j=0;j<21;j+=7){for(let h=0;h<3;h++)v[i+j+3+h]=mt?cor[h]:mix(b[i+3+h],cor[h],.8);v[i+j+6]=m2}}
 gl.bindBuffer(gl.ARRAY_BUFFER,dano.B);gl.bufferSubData(gl.ARRAY_BUFFER,0,v)}
