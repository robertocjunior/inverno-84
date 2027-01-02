'use strict';
/* ---------- Trecho: traçado, terreno, cenário ---------- */
let T=null;const DS=2,PRE=70,POST=460,COLS=73,ROW=3,LMW=256;
const colO=Array.from({length:COLS},(_,k)=>{const j=(k-(COLS-1)/2)/((COLS-1)/2);return 190*(.21*j+.79*j*Math.abs(j)*Math.abs(j))});
function build(st,cl=null){
 const AG=st.agua,r=rng(st.seed),n=Math.ceil((PRE+st.len+POST)/DS),K=new Float32Array(n),notes=[],J=[];
 let s=PRE+130,h=0;
 /* traçado escrito à mão (tutorial); o dos outros trechos é sorteado pela semente */
 if(st.traco){s=PRE+10;for(const[q,a,b,c]of st.traco){if(q==='c'){const L=Math.max(c*RAIO[b],16),e=Math.min(n,Math.round((s+L)/DS));for(let i=Math.round(s/DS);i<e;i++)K[i]=a*c/L;notes.push({s,dir:a,g:b,long:L>90});s+=L;continue}if(q==='s'){const j=s+a*.45;J.push(j);notes.push({s:j-14,jump:1})}s+=a||0}}
 else while(s<PRE+st.len+POST-60){
  const RR=(st.raios||[28,38,38,55,55,80,80,125,180])[r()*9|0];let dir=r()<.5?-1:1;if(h>.45)dir=-1;if(h<-.45)dir=1;
  let ang=Math.min(.45+r()*1.6,1.12-dir*h);if(ang<.3)ang=.3;const L=Math.max(ang*RR,16);
  const e=Math.min(n,Math.round((s+L)/DS));for(let i=Math.round(s/DS);i<e;i++)K[i]=dir*ang/L;
  if(s<PRE+st.len-20)notes.push({s,dir,g:{28:1,38:2,55:3,80:4,125:5,180:6,260:6}[RR],long:L>90});
  h+=dir*ang;s+=L;const g=r()<.35?14+r()*20:45+r()*r()*150;
  if(g>(st.vao||85)&&s+g<PRE+st.len-60){const j=s+g*(st.vao?.22:.45);J.push(j);notes.push({s:j-14,jump:1})}s+=g}
 const X=new Float32Array(n),Z=new Float32Array(n),H=new Float32Array(n),Y=new Float32Array(n),p1=r()*6,p2=r()*6;let x=0,z=0,a=0;
 for(let i=0;i<n;i++){let k=0;for(let j=-4;j<=4;j++)k+=K[clamp(i+j,0,n-1)]/9;K[i]=K[i];a+=k*DS;x+=Math.sin(a)*DS;z+=Math.cos(a)*DS;X[i]=x;Z[i]=z;H[i]=a;const q=i*DS;Y[i]=(11*Math.sin(q/190+p1)+3.6*Math.sin(q/67+p2))*Math.min(st.rel,1)}
 for(const j of J)for(let i=Math.max(0,(j-40)/DS|0);i<(j+40)/DS;i++){const d=(i*DS-j)/(i*DS<j?10:7);Y[i]+=1.7*(st.salto||1)*Math.exp(-d*d)}
 const z0=Z[0],zE=Z[n-1],iz=new Int32Array(Math.ceil(zE-z0)+2);for(let i=0,k=0;k<iz.length;k++){while(i<n-1&&Z[i]<z0+k)i++;iz[k]=i}
 const atZ=q=>iz[clamp(q-z0|0,0,iz.length-1)];
 const nr=(px,pz,o)=>{const c=atZ(pz);let b=c,bd=1e9;const t=(i)=>{const dx=px-X[i],dz=pz-Z[i],d=dx*dx+dz*dz;if(d<bd){bd=d;b=i}};
  for(let i=Math.max(0,c-64);i<Math.min(n,c+65);i+=4)t(i);const m=b;for(let i=Math.max(0,m-3);i<=Math.min(n-1,m+3);i++)t(i);
  const sa=Math.sin(H[b]),ca=Math.cos(H[b]),dx=px-X[b],dz=pz-Z[b],al=clamp(dx*sa+dz*ca,-DS,DS);
  o.i=b;o.s=b*DS+al;o.d=-dx*ca+dz*sa;if(bd>400)o.d=Math.sign(o.d||1)*Math.sqrt(bd);const b2=clamp(b+(al<0?-1:1),0,n-1);o.y=mix(Y[b],Y[b2],Math.abs(al)/DS);o.a=mix(H[b],H[b2],Math.abs(al)/DS);o.k=K[b];return o};
 /* relevo */
 const G=Float32Array.from({length:4096},r),vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(a,b)=>G[(a&63)+((b&63)<<6)];return mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),v)};
 const zA=z0-110,rows=Math.ceil((zE-zA)/ROW),RX=new Float32Array(rows),V=new Float32Array(rows*COLS*7),o={};
 for(let q=0;q<rows;q++){const zz=zA+q*ROW,i=atZ(zz);let xc=X[i];if(zz<z0)xc=X[0];else if(i>0)xc=mix(X[i-1],X[i],clamp((zz-Z[i-1])/(Z[i]-Z[i-1]),0,1));RX[q]=xc;const yc=Y[i];
  for(let c=0;c<COLS;c++){const xx=xc+colO[c];nr(xx,zz,o);const d=Math.abs(o.d);
   let y=mix(o.y,yc,sst(12,60,d));y+=st.barr*Math.exp(-Math.pow((d-7.6)/1.5,2))*(.6+.8*vn(xx*.2,zz*.2));
   y+=sst(8,55,d)*(vn(xx*.022,zz*.022)*13-3.5)*st.rel+sst(8,20,d)*(vn(xx*.09,zz*.09)-.5)*2+sst(55,190,d)*42*(.5+vn(xx*.012+9,zz*.012))*st.rel;
   if(st.duna){const q=1-Math.abs(vn(xx*.014+zz*.006,zz*.019-xx*.004+5)*2-1);y+=sst(9,46,d)*st.duna*q*q*(.6+.8*vn(xx*.006,zz*.006+20))}
   if(AG&&o.d*AG.lado>0)y=mix(y,AG.y-3.2,sst(AG.d0,AG.d1,d));
   V.set([xx,y,zz,0,0,o.d,colO[c]],(q*COLS+c)*7)}}
 for(let q=0;q<rows;q++)for(let c=0;c<COLS;c++){const k=(q*COLS+c)*7,L=k-(c?7:0),R=k+(c<COLS-1?7:0),D=k-(q?COLS*7:0),U=k+(q<rows-1?COLS*7:0);
  const e1=[V[R]-V[L],V[R+1]-V[L+1],V[R+2]-V[L+2]],e2=[V[U]-V[D],V[U+1]-V[D+1],V[U+2]-V[D+2]];const ny=e2[2]*e1[0]-e2[0]*e1[2];
  V[k+3]=(e2[1]*e1[2]-e2[2]*e1[1])/ny;V[k+4]=(e2[0]*e1[1]-e2[1]*e1[0])/ny}
 const I=new Uint32Array((rows-1)*(COLS-1)*6);let w=0;for(let q=0;q<rows-1;q++)for(let c=0;c<COLS-1;c++){const k=q*COLS+c;I[w++]=k;I[w++]=k+1;I[w++]=k+COLS;I[w++]=k+1;I[w++]=k+COLS+1;I[w++]=k+COLS}
 const rowH=(q,x)=>{q=clamp(q,0,rows-1);const f=x-RX[q];let a=0,b=COLS-1;if(f<=colO[0])return V[q*COLS*7+1];if(f>=colO[b])return V[(q*COLS+b)*7+1];while(b-a>1){const m=a+b>>1;colO[m]>f?b=m:a=m}return mix(V[(q*COLS+a)*7+1],V[(q*COLS+b)*7+1],(f-colO[a])/(colO[b]-colO[a]))};
 const gh=(x,z)=>{const f=(z-zA)/ROW,q=Math.floor(f),t=f-q,s0=RX[clamp(q,0,rows-1)],s1=RX[clamp(q+1,0,rows-1)],xo=x-mix(s0,s1,t);return mix(rowH(q,s0+xo),rowH(q+1,s1+xo),t)};
 /* luz assada: R sombra, G luz quente, B luz vermelha */
 const LH=Math.min(4096,Math.ceil(zE-zA)),LM=new Uint8Array(LMW*LH*4),rxz=z=>{const f=clamp((z-zA)/ROW,0,rows-1.001),q=f|0;return mix(RX[q],RX[q+1],f-q)};
 const lmI=(x,z)=>{const c=Math.floor((x-rxz(z))*2+LMW/2),q=Math.floor(z-zA);return c<1||c>LMW-2||q<0||q>=LH?-1:(q*LMW+c)*4};
 const glow=(x,z,R,ch,am)=>{for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a+=.5){const i=lmI(x+a,z+b);if(i<0)continue;const d=(a*a+b*b)/(R*R);if(d<1)LM[i+ch]=Math.min(255,LM[i+ch]+am*255*(1-d)*(1-d))}};
 const SL=(cl||st).sun,hs=Math.hypot(SL[0],SL[2]),sx=-SL[0]/hs,sz=-SL[2]/hs,cot=hs/SL[1];
 const shade=(x,z,h,wd)=>{const L=Math.min(h*cot*.8,46);for(let t=0;t<L;t+=.5){const f=1-t/L,hw=Math.max(.25,f*wd*(.75+.25*Math.sin(t*2)));for(let q=-hw;q<=hw;q+=.45){const i=lmI(x+sx*t+sz*q,z+sz*t-sx*q);if(i>=0)LM[i]=Math.max(LM[i],255*(.35+.65*f))}}};
 const spr=[];const put=(name,x,z,h,q={})=>{const L=SP[name],v=L[q.v??(r()*L.length|0)];const e={n:name,x,z,y:gh(x,z)-(q.sink??.15),h,w:h*v.a,u:v.u,ang:q.ang??99,sway:q.sway||0,flip:q.flip??(r()<.5),rad:q.rad||0};spr.push(e);if(q.sh)shade(x,z,h,q.sh*h);return e};
 const side=(s,d)=>{const i=clamp(Math.round(s/DS),0,n-1);return[X[i]-Math.cos(H[i])*d,Z[i]+Math.sin(H[i])*d,H[i]]};
 /* barreiras contínuas, por lado e posição: [d0,d1] é a faixa fechada, medida do meio da pista */
 const BR=[Array(n).fill(null),Array(n).fill(null)],muro=(s0,s1,sd,d0,d1)=>{const L=BR[sd>0?1:0];for(let i=Math.max(0,Math.round(s0/DS));i<=Math.min(n-1,Math.round(s1/DS));i++)if(!L[i]||d1>d0)L[i]=[d0,d1]};
 const trecho4=(nm,h,a,b)=>put(nm,(a[0]+b[0])/2,(a[1]+b[1])/2,h,{v:0,ang:Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI/2,flip:false,sink:.05});
 const clear=(x,z,m)=>Math.abs(nr(x,z,o).d)>m;
 for(let s=0;s<n*DS;s+=4)for(const sd of[-1,1]){const dn=vn(s*.018+sd*7,3+sd);const c0=(dn<.3?1:dn<.5?4:6)*st.dm,c=st.dm<.5&&st.grupo!=='Brasil'?Math.floor(c0)+(r()<c0%1?1:0):Math.round(c0);for(let k=0;k<c;k++){const d=10.5+105*Math.pow(r(),1.75),[x,z]=side(s+r()*4,sd*d);if(!clear(x,z,9.8))continue;
   if(AG&&gh(x,z)<AG.y+.5)continue;
   const t=r(),[,nm,h0,hv,ex]=st.mata.find(e=>t<e[0])||st.mata.at(-1);put(nm,x,z,h0+r()*hv,ex)}}
 if(st.poste)for(let s=PRE,k=0;s<PRE+st.len;s+=st.lamp*(.8+r()*.4),k++){const sd=k&1?1:-1,[x,z,a]=side(s,sd*8.3);if(!clear(x,z,7))continue;put(st.poste,x,z,7.4,{ang:a,flip:sd<0,rad:.25});const[gx,gz]=side(s,sd*6);glow(gx,gz,15,1,.85)}
 if(st.baliza)for(let s=PRE;s<PRE+st.len;s+=26)for(const sd of[-1,1]){const[x,z]=side(s,sd*6.9);if(clear(x,z,6.2))put(st.baliza,x,z,1.5,{flip:false})}
 for(const q of notes)if(!q.jump&&q.g<4)for(let k=0;k<(q.g<3?3:2);k++){const i=Math.round((q.s+14+k*9)/DS),[x,z]=side(i*DS,q.dir*9.2);if(clear(x,z,7.5))put('chev',x,z,1.9,{v:q.dir<0?1:0,flip:false,rad:.6})}
 /* público sempre atrás da grade, fechada também nas pontas; o carro não entra nem por cima */
 const grade=c=>{for(const sd of[-1,1]){let antes=false;for(let u=c-22;u<=c+22;u+=4){const a=side(u,sd*7.7),b=side(u+4,sd*7.7),ok=u<c+22&&clear(...a,7)&&clear(...b,7);if(ok!==antes)trecho4('grade',1.27,side(u,sd*7.7),side(u,sd*11.7));if(ok){trecho4('grade',1.27,a,b);muro(u,u+4,sd,7.7,11.7)}antes=ok}}};
 const fans=(s,m)=>{grade(s);for(let k=0;k<m;k++){const sd=r()<.5?-1:1,[x,z]=side(s+(r()-.5)*36,sd*(8.4+r()*3));if(clear(x,z,8))put('fan',x,z,1.75+r()*.2,{sway:1.5,sink:.05})}};
 const cps=st.portoes||[.25,.5,.75].map(f=>PRE+st.len*f),fin=PRE+st.len;
 for(const[s,v]of[[PRE+6,0],...cps.map(c=>[c,1]),[fin,2]]){const[x,z,a]=side(s,0);put('gate',x,z,7.6,{v,ang:a,flip:false,sink:.3});glow(x,z,17,2,.3);fans(s,v===1?14:30)}
 for(const j of J)fans(j+18,9);
 if(st.casa)for(let s=PRE+60;s<PRE+st.len;s+=330+r()*260){const sd=r()<.5?-1:1,[x,z]=side(s,sd*(19+r()*6));if(!clear(x,z,15)||AG&&gh(x,z)<AG.y+1)continue;for(let i=spr.length;i--;)if(Math.hypot(spr[i].x-x,spr[i].z-z)<8)spr.splice(i,1);put(st.casa,x,z,5.6,{flip:false,rad:4,sink:.5});glow(x,z,13,1,.7)}
 if(st.grupo!=='Deserto')for(let s=0;s<n*DS;s+=130){const[x,z]=side(s,-62);if(clear(x,z,40)&&!(AG&&gh(x,z)<AG.y+1))put('pylon',x,z,34,{v:0,flip:false})}
 const pocas=[];cenario({pocas,cl,glow,st,r,n,put,side,clear,gh,vn,lmI,LM,notes,AG,spr,nr,o,muro,BR});
 for(const e of spr)e.rad=RIGIDO[e.n]?.(e)??e.rad;
 spr.sort((a,b)=>a.z-b.z);
 const D=new Float32Array(spr.length*13);spr.forEach((e,i)=>{const k=lmI(e.x,e.z),u=e.u;D.set([e.x,e.y,e.z,e.w,e.h,e.ang,e.flip?u[2]:u[0],u[1],e.flip?u[0]:u[2],u[3],k<0?0:LM[k+1]/255,k<0?0:LM[k+2]/255,e.sway],i*13)});
 if(T){for(const b of T.bufs)gl.deleteBuffer(b);gl.deleteVertexArray(T.tv);gl.deleteVertexArray(T.sv);gl.deleteTexture(T.lt)}
 const vb=buf(V),ib=gl.createBuffer(),sb=buf(D);
 const tv=vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,vb);attr(0,3,7,0);attr(1,4,7,3);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW)});
 const sv=vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,quad);attr(0,2,2,0)});
 const lt=gl.createTexture();tex(3,lt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,LMW,LH,0,gl.RGBA,gl.UNSIGNED_BYTE,LM);tp(gl.LINEAR,gl.CLAMP_TO_EDGE);
 const agua=(x,z)=>{const i=lmI(x,z);return i<0?0:sst(70,150,LM[i+3])};
 const pool=(x,z)=>{const i=lmI(x,z);return i<0?[0,0]:[LM[i+1]/255,LM[i+2]/255]};
 /* quanto sol chega ao carro, entre as sombras das árvores */
 const sol=(x,z)=>{let s=0;for(const[a,b]of[[0,0],[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]]){const i=lmI(x+a,z+b);s+=i<0?0:LM[i]/255}return 1-s*.16};
 T={st,cl,pocas,fumo:spr.filter(e=>e.fumo),n,X,Z,H,Y,K,nr,gh,side,sol,notes:notes.sort((a,b)=>a.s-b.s),cps,fin,zA,rows,LH,spr,pool,agua,BR,yw:AG?AG.y:null,tv,sv,sb,lt,bufs:[vb,ib,sb]}}
/* cenário de cada lugar: margem, plantações, cercas, gado, poças e atoleiros */
function cenario({pocas,cl,glow,st,r,n,put,side,clear,gh,vn,lmI,LM,notes,AG,spr,nr,o,muro,BR}){
 const fim=PRE+st.len,seco=(x,z)=>!AG||gh(x,z)>AG.y+.4;
 const poca=(s,d,a,b)=>{pocas.push({s,d});const[x,z,h]=side(s,d),sa=Math.sin(h),ca=Math.cos(h);for(let u=-b;u<=b;u+=.4)for(let v=-a;v<=a;v+=.3){const e=(u*u)/(b*b)+(v*v)/(a*a);if(e>1)continue;const i=lmI(x+sa*u-ca*v,z+ca*u+sa*v);if(i>=0)LM[i+3]=Math.max(LM[i+3],255*Math.min(1,(1-e)*2))}};
 if(st.poca)for(let s=PRE+90;s<fim-40;s+=1000/st.poca*(.5+r()))poca(s,(r()-.5)*6,1+r()*1.1,2+r()*3.5);
 for(const s of st.lamaEm||[]){poca(s,0,5.6,12);notes.push({s:s-15,lama:1})}
 if(st.atoleiro)for(let k=0;k<st.atoleiro;k++){const s=PRE+st.len*(k+.6+r()*.5)/(st.atoleiro+.4);if(notes.some(q=>q.jump&&Math.abs(q.s-s)<50))continue;poca(s+9,0,5.6,10+r()*5);notes.push({s:s-6,lama:1});
  const sd=r()<.5?-1:1,[x,z,a]=side(s+9,sd*8.6);if(st.caminhao&&clear(x,z,7.4)){limpa(spr,x,z,6);put('caminhao',x,z,3.5,{rad:1.9,sink:.45,ang:a+Math.PI/2,sh:.3})}}
 const larga=s=>s>PRE+30&&s<fim-10;
 if(st.beira)for(let s=0;s<n*DS;s+=2.6)for(const sd of[-1,1]){if(r()<.25)continue;const[x,z]=side(s+r()*2,sd*(6.3+r()*r()*9));if(clear(x,z,6)&&seco(x,z))put(st.beira,x,z,.45+r()*.7,{sway:1.2,sink:.05})}
 if(st.fila)for(let s=PRE-40;s<n*DS-20;s+=4)for(const sd of[-1,1]){if(vn(s*.006+sd*31,9)<.42)continue;for(let k=0;k<6;k++){const d=11+k*3.4,[x,z,a]=side(s,sd*d);if(!clear(x,z,10))continue;if(k===0)limpa(spr,x,z,2.5);put(st.fila,x,z,1.9+r()*.3,{ang:a+Math.PI/2,sway:.25,sh:.12,sink:.1})}}
 if(st.cerca)for(let s=PRE-60;s<n*DS-20;s+=4){const[x,z,a]=side(s,st.cerca*7.9),[x2,z2]=side(s+4,st.cerca*7.9);if(clear(x,z,7.2)&&clear(x2,z2,7.2)&&seco(x,z)){put(st.cercaS||'cerca',(x+x2)/2,(z+z2)/2,{muro:1.1,guardrail:.95}[st.cercaS]||1.35,{ang:Math.atan2(x2-x,z2-z)+Math.PI/2,flip:false,sink:.05});const B=BR[st.cerca>0?1:0],i=Math.round(s/DS);if([0,1,2].some(k=>B[i+k]?.[1]>8))spr.pop();else muro(s,s+4,st.cerca,7.9,7.9)}}
 if(st.gado)for(let s=PRE+80;s<fim;s+=110+r()*160){const sd=st.cerca||1;for(let k=0;k<1+r()*4;k++){const[x,z]=side(s+r()*16,sd*(12+r()*16));if(clear(x,z,10.5)){limpa(spr,x,z,2);const b=st.gado.length>1?st.gado[r()*st.gado.length|0]:st.gado[0],h=ALT[b];put(b,x,z,h+r()*h*.147,{rad:.9,sink:.03,sh:b==='girafa'?.1:.4})}}}
 /* pontões, chapadas e torres de pedra ao fundo */
 if(st.monte){const[nm,vao,h0,hv]=st.monte,perto=nm==='torre';for(let s=100,k=0;s<n*DS;s+=vao*(.7+r()*.6),k++){const[x,z]=side(s,(k&1?1:-1)*(perto?34+r()*r()*120:125+r()*45));if(clear(x,z,perto?26:95)&&seco(x,z)){const h=h0+r()*hv;if(perto)limpa(spr,x,z,h*.35);put(nm,x,z,h,{sink:h*(perto?.07:.34),rad:perto?h*.2:0})}}}
 vida({st,cl,n,put,side,clear,gh,AG,spr,muro,glow,poca})}
/* raio de colisão dos itens que dependem do tamanho; arbusto, capim e baliza não seguram o carro */
const RIGIDO={pedra:e=>e.w*.38,rock:e=>e.w*.38,agave:e=>e.w*.25,bana:()=>.35,cafe:e=>e.w*.3,chev:()=>1,cupim:e=>e.w*.35};
const ALT={boi:1.7,zebra:1.5,girafa:4.8,camelo:2.3,lhama:1.6,ovelha:.95,rena:1.6};
const limpa=(L,x,z,d)=>{for(let i=L.length;i--;)if(Math.hypot(L[i].x-x,L[i].z-z)<d&&!L[i].fixo)L.splice(i,1)};
const quad=buf(new Float32Array([0,0,1,0,0,1,1,1]));
