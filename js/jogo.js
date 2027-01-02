'use strict';
/* ---------- Entrada ---------- */
/* KM, em comandos.js, diz a ação de cada tecla */
const K={};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT'&&e.code!=='Escape')return;const k=KM[e.code];
 if(mode==='run'||mode==='count'){if(k){K[k]=1;e.preventDefault()}}else if(teclaMenu(e))return;if(e.repeat)return;
 if(aula&&e.code==='Enter'&&mode==='run')pulaPasso();if(e.code==='Escape'||k==='pausa')togglePause();if(k==='cam'&&(mode==='run'||vendo))camM=(camM+1)%3;if(k==='som')setSound(!sound);if(k==='rec'&&mode==='run')recover()});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)K[k]=0});
addEventListener('blur',()=>{for(const k in K)K[k]=0;if(!vivo&&(mode==='run'||mode==='count'))togglePause()});
let gasLargada=0;
const input=()=>leControle(leToque({st:(K.r?1:0)-(K.l?1:0),th:K.up?1:0,br:K.dn?1:0,hb:K.hb?1:0}));

/* ---------- Física ---------- */
const C={},near={},GR=g=>[0,11,18,26,35,48][g]*rende().vm/47;
function place(s,d=0){const[x,z,a]=T.side(s,d);Object.assign(C,{x,z,a,vx:0,vz:0,vy:0,w:0,st:0,y:T.gh(x,z),gy:0,air:0,p:0,r:0,ps:0,rs:0,sp:0,vf:0,vl:0,th:0,br:0,spin:0,shake:0,hit:0,gear:1,rpm:.2,pp:0,rr:0});C.gy=C.y;T.nr(x,z,near);C.s=near.s;C.d=near.d}
function recover(){if(aula)aula.voltou=true;const s=clamp(C.s-6,PRE,T.fin);place(s);snapCam();tl=[null,null]}
/* jeito de cada piso, tendo o barro como referência (tudo neutro):
   ac motor, sai arrancada, fr freio, vol resposta do volante, cola aderência com o carro reto, solta aderência já deslizando,
   ali quanto soltar o acelerador faz a frente entrar, pot quanto o acelerador segura a derrapagem, tre trepidação */
const LISO={ac:1,sai:1,fr:1,vol:1,cola:1,solta:1,ali:0,pot:0,tre:.25},JEITO={
 'Barro':LISO,
 'Cascalho':{ac:1,sai:.95,fr:.95,vol:1.03,cola:1.02,solta:.98,ali:.1,pot:.15,tre:.5},
 'Pedra solta':{ac:1.01,sai:.9,fr:.88,vol:.96,cola:1.05,solta:.95,ali:.1,pot:.1,tre:1},
 'Asfalto':{ac:1,sai:1.2,fr:1.35,vol:1.4,cola:1.22,solta:.72,ali:0,pot:-.1,tre:0},
 'Asfalto com gelo':{ac:1.02,sai:.65,fr:.67,vol:.8,cola:1.06,solta:.82,ali:.28,pot:.35,tre:0},
 'Neve':{ac:1.02,sai:.73,fr:.77,vol:.88,cola:.95,solta:1.16,ali:.22,pot:.35,tre:.1},
 'Lama':{ac:1.04,sai:.68,fr:.85,vol:.8,cola:.98,solta:1.1,ali:.12,pot:.2,tre:.3},
 'Areia':{ac:1.02,sai:.8,fr:1.12,vol:.88,cola:.94,solta:1.16,ali:.15,pot:.2,tre:.15},
 'Areia fofa':{ac:1.03,sai:.72,fr:1.18,vol:.82,cola:.9,solta:1.2,ali:.18,pot:.25,tre:.1},
 'Gelo e neve':{ac:1.02,sai:.67,fr:.69,vol:.82,cola:1.01,solta:.95,ali:.25,pot:.35,tre:.05},
 'Sal':{ac:1,sai:.97,fr:1.05,vol:1.08,cola:1.06,solta:.88,ali:.05,pot:.1,tre:0}};
const jeito=()=>JEITO[T.st.piso]||LISO;
function phys(dt,i){const J=jeito();
 const sa=Math.sin(C.a),ca=Math.cos(C.a);let vf=C.vx*sa+C.vz*ca,vl=-C.vx*ca+C.vz*sa;const S0=T.st,R0=rende(),of=R0.of,v=Math.hypot(vf,vl),k=clamp((Math.abs(C.d)-6)/4,0,1),gnd=C.air<.16,ag=C.ag=gnd?T.agua(C.x,C.z):0;
 C.st+=(i.st-C.st)*Math.min(1,dt*(Math.abs(i.st)>.05?6.5:10));
 if(gnd){const sl=Math.atan2(vl,Math.abs(vf)+1);
  vf+=i.th*R0.ac*J.ac*mix(J.sai,1,clamp(vf/15,0,1))*(1-Math.max(vf,0)/R0.vm)*(1-k*.4)*dt;
  if(i.br)vf+=vf>.4?-M.bk*J.fr*i.br*dt:vf>-8?-5*i.br*dt:0;if(i.hb)vf-=Math.sign(vf)*Math.min(Math.abs(vf),6.5*dt);
  vf*=Math.exp(-(.035+S0.dr*of+k*S0.off*of+ag*.75*of+(i.th?0:.12))*dt);vf-=C.pp*6*dt;if(v<.6&&!i.th&&!i.br)vf*=Math.exp(-6*dt);
  const g=i.hb?1.1:R0.gr-M.sl*i.th*Math.abs(C.st);const nl=vl*Math.exp(-g*(i.hb?1:S0.gr*mix(J.cola,J.solta,sst(.07,.35,Math.abs(sl))))*(1-ag*.35)*dt);if(i.th)vf+=(Math.abs(vl)-Math.abs(nl))*.42*Math.sign(vf||1);vl=nl;
  const tw=-C.st*(i.hb?M.tw+.6:M.tw)*(1+J.ali*(1-i.th)*sst(8,16,v))*sst(0,9,v)*Math.sign(vf>-.5?1:-1)/(1+(v/46)**2);
  C.w+=(tw-C.w)*Math.min(1,dt*(i.hb?4.2:5.2*J.vol));C.w-=sl*M.al*(1-J.pot*i.th*sst(.05,.2,Math.abs(sl)))*dt}
 C.a+=C.w*dt;const s2=Math.sin(C.a),c2=Math.cos(C.a);
 /* reprojeta a velocidade: a direção muda, o embalo lateral fica */
 const nx=sa*vf-ca*vl,nz=ca*vf+sa*vl;C.vx=nx;C.vz=nz;C.x+=nx*dt;C.z+=nz*dt;C.vf=nx*s2+nz*c2;C.vl=-nx*c2+nz*s2;
 const g=T.gh(C.x,C.z),gv=(g-C.gy)/dt;C.gy=g;C.vy-=15*dt;C.y+=C.vy*dt;
 if(C.y<=g){if(C.vy<gv-4.5){const f=clamp((gv-C.vy)/14,0,1);C.ps-=f*2.5;C.shake=Math.max(C.shake,f*.7);thud(f*.8);for(let q=0;q<22*f;q++)spray(C.x+(Math.random()-.5)*2,g+.1,C.z+(Math.random()-.5)*3,C.vx*.5+(Math.random()-.5)*6,1+Math.random()*3,C.vz*.5+(Math.random()-.5)*6,.5,.9)}C.y=g;C.vy=Math.max(C.vy,gv)}
 C.air=C.y-g;
 T.nr(C.x,C.z,near);C.s=near.s;C.d=near.d;
 colide(s2,c2);
 C.th=i.th;C.br=i.br||i.hb;C.spin+=(i.hb?0:C.vf+(i.th&&v<14?8:0))*dt/.335}
/* o carro são três círculos: frente, meio e traseira */
const PARTES=[1.15,-1.15,0];
function colide(s2,c2){
 /* barreiras, medidas ao longo da pista */
 const rel=C.a-near.a,cr=Math.cos(rel),sr=Math.sin(rel),sh=Math.sin(near.a),ch=Math.cos(near.a),R=.95;
 if(Math.abs(C.d)>4)for(const o of PARTES){const s=C.s+o*cr,d=C.d-o*sr,L=T.BR[d>0?1:0],ad=Math.abs(d),i0=Math.round(s/DS);let pen=0,ns=0,nd=0;
  for(let i=i0-1;i<=i0+1;i++){const b=L[i];if(!b||b[1]===b[0]&&C.air>1.2)continue;const ds=s-clamp(s,i*DS-1,i*DS+1),dd=ad-clamp(ad,b[0],b[1]),m=Math.hypot(ds,dd);if(m>=R)continue;
   /* já dentro da faixa: volta para o lado da pista */
   if(m<.001){pen=ad-b[0]+R;ns=0;nd=-1;break}if(R-m>pen){pen=R-m;ns=ds/m;nd=dd/m}}
  if(pen){nd*=Math.sign(d);bate(ns*sh-nd*ch,ns*ch+nd*sh,pen,o,true,s2,c2);break}}
 /* troncos, pedras, placas, bichos e casas */
 if(C.air>3)return;const S=T.spr;let a=0,b=S.length;while(a<b){const m=a+b>>1;S[m].z<C.z-14?a=m+1:b=m}
 for(;a<S.length&&S[a].z<C.z+14;a++){const e=S[a];if(!e.rad||Math.abs(e.x-C.x)>e.rad+2.2||Math.abs(e.z-C.z)>e.rad+2.2)continue;
  for(const o of PARTES){const dx=C.x+s2*o-e.x,dz=C.z+c2*o-e.z,Q=e.rad+R,d=Math.hypot(dx,dz);if(d<Q&&d>.001){bate(dx/d,dz/d,Q-d,o,false,s2,c2);break}}}}
/* u: direção do empurrão. Barreira deixa o carro raspar; tronco e pedra seguram mais */
function bate(ux,uz,pen,o,largo,s2,c2){C.x+=ux*pen;C.z+=uz*pen;const vn=C.vx*ux+C.vz*uz;if(vn>=0)return;const f=clamp(-vn/18,0,1),q=largo?1.2:1.35,k=largo?1-Math.min(.28,Math.max(0,-vn-1)*.03):.72;
 C.vx=(C.vx-ux*vn*q)*k;C.vz=(C.vz-uz*vn*q)*k;C.w+=(ux*c2-uz*s2)*(f*(o>0?1.6:o<0?-1.6:.3)+(largo&&o>0?.07:0));if(f<=.12)return;contaBatida();amassa(ux,uz,o,f,largo);
 C.shake=Math.max(C.shake,f*1.3);C.hit=f;thud(f*1.4);for(let n=0;n<30*f;n++)spray(C.x+s2*o-ux,C.y+Math.random()*1.5,C.z+c2*o-uz,(Math.random()-.5)*7,Math.random()*3,(Math.random()-.5)*7,.55,1.2)}
function robot(){const v=Math.max(C.vf,0),ls=C.s+7+v*.62,[x,z]=T.side(ls,0);let e=Math.atan2(x-C.x,z-C.z)-C.a;e=Math.atan2(Math.sin(e),Math.cos(e));
 let mv=rende().vm;for(let d=0;d<v*2.6+10;d+=4){const k=Math.abs(T.K[clamp((C.s+d)/DS|0,0,T.n-1)]);if(k>.003)mv=Math.min(mv,Math.sqrt(12*Math.min(T.st.gr,1.2)/k+2*9*Math.max(0,d-6)))}
 return{st:clamp(-e*2.7,-1,1),th:v<mv-1?1:0,br:v>mv+2?1:0,hb:0}}

/* ---------- Fluxo do jogo ---------- */
let mode='menu',cur=Math.max(0,STAGES.findIndex(s=>s.id===store.get('trecho'))),time=0,cd=0,cpi=0,splits=[],best=null,rec=[],gi=0,ni=0,camM=0,ret='run',msgT=0,auto=false,gar=false,alvo=null,depura=false,testada=false;
const fmt=t=>{const c=Math.round(t*100);return`${c/6000|0}:${String((c/100|0)%60).padStart(2,'0')}.${String(c%100).padStart(2,'0')}`};
const dl=d=>`<small class="${d<0?'good':'bad'}">${d<0?'−':'+'}${Math.abs(d).toFixed(2)} s</small>`;
function msg(h,t=1.6){$('msg').innerHTML=h;$('msg').classList.add('on');msgT=t}
function load(i){cur=i;store.set('trecho',STAGES[i].id);if(!climaVale(STAGES[i])){const t0=performance.now();build(STAGES[i],sorteiaClima(STAGES[i],chaveClima(STAGES[i])));cargaMs=performance.now()-t0}}
function start(){limpaPremio();if(!livre(STAGES[cur])||!livre(M)){if(conta&&!vivo)return trancado(M);if(!vivo){tela=livre(STAGES[cur])?'carro':'mapa';return pedeConta()}}encerraAula();testada=depura;gar=false;audio();load(cur);clearFx();place(PRE,vivo?vivo.lado*1.9:0);C.sujo=0;limpaLente();limpaGotas();consertaCarro();best=RECORDES?store.get(recKey(T.st)):null;if(best?.g)best.g=lerTrajeto(best.g);if(duelo&&!preparaDuelo())duelo=null;if(vivo)auto=false;if(depura)prova=null;else preparaProva();alvo=vivo?{sp:vivo.sp}:duelo||prova||best;time=0;cd=3.6;cpi=0;splits=[];rec=[];gi=0;ni=0;lastC=9;
 $('nome').hidden=true;$('best').textContent=vivo?'Duelo contra '+vivo.nome:duelo?'Duelo contra '+duelo.nome:prova?`${prova.l[0].nome} ${fmt(prova.l[0].t)}`:best?'Melhor '+fmt(best.t):T.st.name;$('prog').innerHTML=T.cps.map(c=>`<i class="cp" style="left:${(c-PRE)/T.st.len*100}%"></i>`).join('')+(vivo||duelo&&alvo?.g?'<i class="gh" id="pg"></i>':'')+'<i id="pc"></i>';$('msg').classList.remove('on');for(const q of T.notes)q.said=0;cala();chamaCopiloto(T.notes);noteK='';iniciaMedida();show('count');snapCam();document.activeElement?.blur()}
function togglePause(){if(vivo)return perguntaSair();if(mode==='pause'){audio();show(ret)}else if(mode==='run'||mode==='count'){ret=mode;show('pause');$('cont').focus()}}
function finish(){fechaMedida('chegou');if(T.cl)T.cl.gasto=true;const t=time,old=best?.t;splits.push(t);const nw=!testada&&(!old||t<old);if(RECORDES&&nw&&!testada){const r={t,sp:splits,e:E.id};store.set(recKey(T.st),{...r,g:gravaTrajeto(rec)})||store.set(recKey(T.st),r)}
 $('ft').textContent=fmt(t);$('fd').textContent=testada?'Modo debug: nada foi registrado.':!RECORDES?`${T.st.name}, ${M.name}`:nw?(old?`Novo recorde: ${(old-t).toFixed(2).replace('.',',')} s mais rápido.`:'Primeiro tempo registrado. Agora tente baixar esse tempo.'):`Faltou ${(t-old).toFixed(2).replace('.',',')} s para o seu recorde.`;
 $('split').innerHTML=splits.map((s,i)=>{const d=alvo?.sp?.[i]!=null?s-alvo.sp[i]:null;return`<tr><td>${i<3?'Parcial '+(i+1):'Chegada'}</td><td>${fmt(s)}</td><td class="${d<0?'good':'bad'}">${d==null?'':(d<0?'−':'+')+Math.abs(d).toFixed(2)}</td></tr>`}).join('');
 blip(880,.5);blip(1318,.7);show('end');contaChegada();fimDuelo(t,nw);if(vivo)fimVivo(t,nw);$('fd').classList.remove('ganhou');if(prova){fimProva(t);if(!auto)envia(T.st,M).catch(()=>{})}else mostraRank($('rank'),T.st,5,auto?null:envia(T.st,M).finally(()=>duelo&&fechaDuelo()));cala();for(const q of T.notes)q.said=1;reageChegada(nw&&!!old)}
let lastC=9,noteK='';
const nCol=g=>g<3?'#ff6a59':g<5?'#ffd27a':'#a9e8cf';
function noteH(q){if(q.lama)return`<div><svg viewBox="0 0 40 40" fill="none" stroke="#e0a873" stroke-width="4"><path d="M3 16q5.500-7 11 0t11 0 11 0M3 26q5.500-7 11 0t11 0 11 0"/></svg><b>Atoleiro</b></div>`;if(q.jump)return`<div><svg viewBox="0 0 40 40" fill="none" stroke="#fff" stroke-width="4"><path d="M3 33h9l9-13 4 13h12"/><path d="M20 13l12-5m-7-3 7 3-3 7"/></svg><b>Salto</b></div>`;
 const e={1:[4,30],2:[2,20],3:[4,13],4:[9,9],5:[13,6],6:[16,4]}[q.g],x=20+(20-e[0]);const tx=clamp(x,6,35),ty=e[1],an=Math.atan2(ty-16,tx-20)*(q.g===1?1:1),p=(o)=>`${tx-Math.cos(an+o)*9} ${ty-Math.sin(an+o)*9}`;
 return`<div><svg viewBox="0 0 40 40" fill="none" stroke="${nCol(q.g)}" stroke-width="4.5" style="transform:scaleX(${q.dir>0?-1:1})"><path d="M14 38V24Q14 15 20 16L${tx} ${ty}M${p(.6)}L${tx} ${ty}L${p(-.6)}"/></svg><b>${q.dir>0?'Esquerda':'Direita'} ${q.g}${q.long?' longa':''}</b></div>`}
function hud(dt){$('tm').textContent=fmt(time);$('kmh').textContent=Math.round(Math.abs(C.vf)*3.6);$('gear').textContent=C.vf<-.5?'R':C.gear;$('rpm').firstChild.style.cssText=`transform:scaleX(${C.rpm});background:${C.rpm>.9?'var(--hot)':'var(--ice)'}`;
 $('pc').style.left=clamp((C.s-PRE)/T.st.len*100,0,100)+'%';
 const N=T.notes;while(ni<N.length&&N[ni].s<C.s-4)ni++;const l=N.slice(ni,ni+2).filter(q=>q.s-C.s<260),k=l.map(q=>q.s).join();if(k!==noteK){noteK=k;$('note').innerHTML=l.map(noteH).join('')}
 const q=N[ni];if(q&&!q.said&&mode==='run'&&!narrando()&&q.s-C.s<avisoNota()){q.said=1;const x=N[ni+1];const ks=[nota(q)];if(x&&x.s-q.s<65){ks.push(nota(x));x.said=1}diz(ks)}
 if(msgT>0&&(msgT-=dt)<=0)$('msg').classList.remove('on')}

/* ---------- Câmera e desenho ---------- */
const cam={p:[0,0,0],t:[0,0,0],a:0,f:1.1,d:0},mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const snapCam=()=>{cam.a=C.a;cam.y=null;cam.shot=0;cam.ox=cam.oy=0};
/* olhar em volta: arrastar com o mouse, Q e E, ou o direcional direito; a roda muda a distância */
Object.assign(cam,{ox:0,oy:0,px:0,py:0,zo:clamp(store.get('zoom')||1,.7,1.8),mexe:false,solta:9});
const naTela=e=>!e.target.closest?.('button,#lista,#plista,#tabela,#tq,#lado,a')&&(mode!=='pause');
addEventListener('pointerdown',e=>{if(e.button<3&&naTela(e)){cam.mexe=true;cam.id=e.pointerId;cam.solta=0;cam.mx=e.clientX;cam.my=e.clientY}});
addEventListener('pointermove',e=>{if(!cam.mexe||e.pointerId!==cam.id)return;if(!e.buttons){cam.mexe=false;return}cam.ox-=(e.clientX-cam.mx)*.006;cam.oy=clamp(cam.oy+(e.clientY-cam.my)*.004,-.5,1.2);cam.mx=e.clientX;cam.my=e.clientY;cam.solta=0});
for(const n of['pointerup','pointercancel','blur'])addEventListener(n,e=>{if(n==='blur'||e.pointerId===cam.id)cam.mexe=false});
addEventListener('contextmenu',e=>{if(naTela(e))e.preventDefault()});
addEventListener('wheel',e=>{if(!naTela(e)||e.ctrlKey||mode==='menu'&&!gar)return;cam.zo=clamp(cam.zo*Math.exp(Math.sign(e.deltaY)*.08),.7,1.8);store.set('zoom',cam.zo)},{passive:true});
function olhar(dt){const g=controle(),z=v=>eixo(v,.18),corre=mode==='run'||mode==='count'||vendo,s=1-Math.exp(-dt*9);
 const tx=(corre?(K.olhaE?1.5:0)-(K.olhaD?1.5:0):0)-z(g?.axes[2])*2.6,ty=z(g?.axes[3])*.7;cam.px+=(tx-cam.px)*s;cam.py+=(ty-cam.py)*s;if(Math.abs(tx)+Math.abs(ty)>0)cam.solta=Math.min(cam.solta,1);
 if(!cam.mexe)cam.solta+=dt;cam.ox=Math.atan2(Math.sin(cam.ox),Math.cos(cam.ox));
 /* volta para trás do carro pouco depois de soltar */
 if(corre&&cam.solta>1){const k=Math.exp(-dt*3.5);cam.ox*=k;cam.oy*=k}}
let W=0,Hh=0,FB={},qH=360,slow=0,fc=0;
/* 2: todos os efeitos de luz; 1: só oclusão simples; 0: nenhum. Cai antes da resolução se o aparelho não aguentar. */
let fx=matchMedia('(pointer:coarse)').matches?1:2;
const fundo=(w,h)=>{const d=gl.createTexture();tex(8,d);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);tp(gl.NEAREST,gl.CLAMP_TO_EDGE);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);return d};
const CS={n:512,b:gl.createFramebuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,CS.b);CS.t=fundo(CS.n,CS.n);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
function target(w,h,f,depth,b8){const t=gl.createTexture();tex(4,t);if(HDR&&!b8)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);tp(f,gl.CLAMP_TO_EDGE);
 const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let d;if(depth)d=fundo(w,h);return{t,b,d,w,h}}
function size(){const dp=Math.min(devicePixelRatio||1,2),cw=Math.max(2,innerWidth*dp|0),ch=Math.max(2,innerHeight*dp|0);if(cw===cv.width&&ch===cv.height&&FB.q===qH)return;cv.width=cw;cv.height=ch;
 for(const k in FB)if(FB[k].b){gl.deleteFramebuffer(FB[k].b);gl.deleteTexture(FB[k].t);if(FB[k].d)gl.deleteTexture(FB[k].d)}
 const portrait=ch>cw;Hh=portrait?Math.round(qH*1.5):qH;W=Math.round(Hh*cw/ch);const a=[W>>2,Hh>>2],b=[W>>4,Hh>>4];
 FB={q:qH,s:target(W,Hh,gl.NEAREST,true),a:target(...a,gl.LINEAR),a2:target(...a,gl.LINEAR),b:target(...b,gl.LINEAR),b2:target(...b,gl.LINEAR),r:target(...a,gl.LINEAR),c:target(W,Hh,gl.NEAREST),hd:target(cw,ch,gl.LINEAR,false,true),got:target(Math.round(W*1.5),Math.round(Hh*1.5),gl.NEAREST),ras:target(W,Hh,gl.NEAREST),g:target(W,Hh,gl.NEAREST),g2:target(W,Hh,gl.NEAREST)};
 /* imagem final com a profundidade da cena, para o que é desenhado depois da luz */
 const b2=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b2);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,FB.c.t,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,FB.s.d,0);FB.f={b:b2}}
function camera(dt,t){olhar(dt);
 const f=[Math.sin(C.a),Math.cos(C.a)],sp=Math.hypot(C.vx,C.vz);let fov=1.02+.3*sst(8,46,sp);
 if(noPiloto())fov=camPiloto(dt);else if(noBox())fov=camBox();else if(noPodio())fov=camPodio();
 else if(mode==='menu'||mode==='end'&&!vendo){cam.shot-=dt;if(cam.shot<=0){cam.shot=9;cam.k=((cam.k??-1)+1)%3}
  if(gar&&cam.solta>2.5)cam.g+=dt*(calm?0:.3);const k=gar?1:cam.k,an=C.a+(gar?.7+cam.g:[2.45,-.5,.95][k]+Math.sin(t*.13)*.25)+cam.ox+cam.px,R0=(passo()>=0?8.8:[7,7.5,6.2][k])*clamp((M.cam.tras+2.6)/4.6,.95,1.3)*cam.zo,R=gar?Math.min(R0,6.8/Math.abs(Math.sin(an-C.a)+1e-6)):R0;/* parado, não passa da cerca */const x=C.x+Math.sin(an)*R,z=C.z+Math.cos(an)*R;
  cam.p=[x,Math.max(T.gh(x,z)+.55,C.y+[1.3,1.1,.9][k]+Math.sin(clamp(cam.oy+cam.py,-.25,1.2))*R),z];const sh=innerWidth>innerHeight?(passo()<0?1.9:.3):0,rx=-(cam.p[2]-C.z)/R,rz=(cam.p[0]-C.x)/R;cam.t=[C.x-rx*-sh,C.y+1.0,C.z-rz*-sh];fov=.95}
 else{const va=sp>4&&C.vf>0?Math.atan2(C.vx,C.vz):C.a;let ta=C.a+Math.atan2(Math.sin(va-C.a),Math.cos(va-C.a))*.55;let da=ta-cam.a;da=Math.atan2(Math.sin(da),Math.cos(da));cam.a+=da*(1-Math.exp(-dt*6));
  const c=M.cam,ox=cam.ox+cam.px,oy=cam.oy+cam.py;
  /* a do capô é fixa */
  if(camM===2){cam.ox=cam.oy=0;cam.p=[C.x+f[0]*c.eye,C.y+c.eh,C.z+f[1]*c.eye];cam.t=[C.x+f[0]*(c.eye+12),C.y+c.eh-.75-C.p*11,C.z+f[1]*(c.eye+12)]}
  else{const a=cam.a+ox,R0=(c.tras+[3.6,6][camM]+Math.max(0,c.alt-1.4)*2)*cam.zo+sp*.016,h0=c.alt*.45+[1.15,2.2][camM]*cam.zo,e=clamp(Math.atan2(h0,R0)+oy,.02,1.35),L=Math.hypot(R0,h0),R=L*Math.cos(e),x=C.x-Math.sin(a)*R,z=C.z-Math.cos(a)*R,base=c.alt*.55;
   const ty=Math.max(C.y+base+L*Math.sin(e),T.gh(x,z)+.7);cam.y=cam.y==null?ty:cam.y+(ty-cam.y)*(1-Math.exp(-dt*(cam.mexe?25:9)));cam.p=[x,cam.y,z];
   /* olhando em volta, a mira passa da pista à frente para o carro */
   const w=5*(1-sst(0,.9,Math.hypot(ox,oy)));cam.t=[C.x+Math.sin(a)*w,C.y+.6+c.alt*.32,C.z+Math.cos(a)*w]}}
 if(!calm){const s=C.shake*.22+(mode==='run'?sp*.00035:0);for(let i=0;i<3;i++)cam.p[i]+=Math.sin(t*(47+i*13)+i)*s}
 if(innerHeight>innerWidth)fov*=1.2;cam.f=fov}
let VP=null;const atual=g=>!g&&vendo&&vivo?.v||!g&&noPiloto()&&carroPiloto||({m:M,car:!g&&dano?.de===car?dano.m:car,wheel});
function carM(c,wh){const s=Math.sin(c.a),k=Math.cos(c.a);let Z=norm([s,c.p||0,k]),r0=c.r||0;let X=norm([k*Math.cos(r0),Math.sin(r0),-s*Math.cos(r0)]);const Y=norm([Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]]);
 const M=new Float32Array([...X,0,...Y,0,...Z,0,c.x,c.y,c.z,1]);if(!wh)return M;const[x,y,z,st,sp]=wh,cs=Math.cos(st),ss=Math.sin(st),cp=Math.cos(sp),sq=Math.sin(sp);
 return mul(M,new Float32Array([cs,0,-ss,0,ss*sq,cp,cs*sq,0,ss*cp,-sq,cs*cp,0,x,y,z,1]))}
/* ghost: desenha translúcido, como fantasma do adversário */
function drawCar(c,vp,ghost=0,{m:M,car,wheel}=atual(ghost),P=pCar){use(P,{uVP:vp,uM:carM(c),uGhost:ghost,uPool:T.pool(c.x,c.z),uSol:T.sol(c.x,c.z)});gl.bindVertexArray(car.v);gl.drawArrays(gl.TRIANGLES,0,car.n);gl.bindVertexArray(wheel.v);
 for(const x of[-M.w[0],M.w[0]])for(const z of[M.w[1],M.w[2]]){if(x<0&&z>0&&noBox()&&cena?.sem)continue;use(P,{uM:carM({...c,p:c.gp??c.p,r:c.gr??c.r},[x,M.wr||.335,z,z>0?-(c.st||0)*.5:0,c.spin||0])});gl.drawArrays(gl.TRIANGLES,0,wheel.n)}}
function post(P,dst,src,o){gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.b:null);gl.viewport(0,0,dst?dst.w:cv.width,dst?dst.h:cv.height);tex(4,src.t);use(P,o);gl.drawArrays(gl.TRIANGLES,0,3)}
function render(t,ghost){
 const st=T.cl||T.st,F=norm(cam.t.map((v,i)=>v-cam.p[i])),R=norm([-F[2],0,F[0]]),U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]],asp=W/Hh,ty=Math.tan(cam.f/2),tx=ty*asp,n=.25,f=900,P=cam.p;
 const dt3=v=>-(v[0]*P[0]+v[1]*P[1]+v[2]*P[2]);
 const vp=mul(new Float32Array([1/tx,0,0,0,0,1/ty,0,0,0,0,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]),new Float32Array([R[0],U[0],-F[0],0,R[1],U[1],-F[1],0,R[2],U[2],-F[2],0,dt3(R),dt3(U),-dt3(F),1]));
 const cf=[Math.sin(C.a),(C.p||0)-.045,Math.cos(C.a)];
 const G={uVP:vp,uCam:P,uSun:st.sun,uSunC:st.sunC,uAmb:st.amb,uFog:st.fog,uSunF:st.sunF,uZen:st.zen,uDens:st.dens,uBase:C.gy,uT:t%3600,uHead:st.head,uBrake:C.br?1:0,uAur:st.aur,uDisc:st.disc,uCarP:[C.x,C.y,C.z],uCarA:C.a,uLamp:[C.x+cf[0]*1.7,C.y+.95,C.z+cf[2]*1.7],uLampD:norm(cf),uR:R,uU:U,uF:F,uTan:[tx,ty],uEst:st.est,uMnt:st.mnt,uTrp:st.trp,uEsp:st.esp,uBri:st.bri,uFaixa:st.faixa||0,uArv:st.arv??1,uG1:st.g1,uG2:st.g2,uR1:st.r1,uR2:st.r2,uRt:st.rt,uPuf:st.puf,uTrk:st.trk,uSujo:st.bri?0:C.sujo||0,uRes:[W,Hh],uFx:fx,uNiv:T.yw??-999,uSal:st.agua?.sal||0,uVol:st.chuva?.02:.006+st.dens*.7,uNuv:!st.est&&st.tempo==='limpo'?1:0,uMir:temMiragem(T.st,T.cl)?1:0,uTmp:[st.chuva?1:0,st.tempo==='nevasca'?1:0,st.tempo==='areia'?1:0]};
 /* no box, o farol vira a lâmpada do teto */
 if(naCena()&&st.head){G.uHead=Math.min(st.head,1.7);G.uLamp=[C.x,C.y+5.4,C.z];G.uLampD=[0,-1,0]}
 const eu=noPodio()?carroPodio(true):ergueCarro({...C,p:C.p+C.ps*.05,r:C.r+C.rs,gp:C.p,gr:C.r});
 /* sombra do carro vista do sol */
 {const L=st.sun,X=norm([L[2],0,-L[0]]).map(v=>naCena()?v*.56:v),Y=[L[1]*X[2]-L[2]*X[1],L[2]*X[0]-L[0]*X[2],L[0]*X[1]-L[1]*X[0]],c=G.uCarP,q=v=>v[0]*c[0]+v[1]*c[1]+v[2]*c[2];G.uLX=X;G.uLY=Y;
  const k=1/4,z=-1/30;gl.bindFramebuffer(gl.FRAMEBUFFER,CS.b);gl.viewport(0,0,CS.n,CS.n);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
  const VS=new Float32Array([X[0]*k,Y[0]*k,L[0]*z,0,X[1]*k,Y[1]*k,L[1]*z,0,X[2]*k,Y[2]*k,L[2]*z,0,-q(X)*k,-q(Y)*k,-q(L)*z,1]);drawCar(eu,VS,0,undefined,pSomb);if(noPiloto())drawPiloto(VS,pSomb);if(noBox())drawBox(VS,pSomb);if(noPodio())drawPodio(VS,pSomb);tex(10,CS.t)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.s.b);gl.viewport(0,0,W,Hh);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);tex(3,T.lt);
 use(pCar,G);if(naCena())use(pCar,{uAmb:luzBox(st.amb)});drawCar(eu,vp);if(noPiloto())drawPiloto(vp);if(noBox())drawBox(vp);if(noPodio())drawPodio(vp);VP=vp;
 const vd=Math.min(560,3.6/st.dens),bk=mode==='menu'||mode==='end'?vd:70,r0=clamp((P[2]-bk-T.zA)/ROW|0,0,T.rows-2),r1=clamp((P[2]+vd-T.zA)/ROW|0,r0+1,T.rows-1);
 use(pTer,{...G,uLMZ:[T.zA,T.LH]});gl.bindVertexArray(T.tv);gl.drawElements(gl.TRIANGLES,(r1-r0)*(COLS-1)*6,gl.UNSIGNED_INT,r0*(COLS-1)*24);
 const S=T.spr,lb=z=>{let a=0,b=S.length;while(a<b){const m=a+b>>1;S[m].z<z?a=m+1:b=m}return a},i0=lb(P[2]-bk),i1=lb(P[2]+vd);
 use(pSpr,G);gl.bindVertexArray(T.sv);gl.bindBuffer(gl.ARRAY_BUFFER,T.sb);const o=i0*13;attr(1,3,13,o,1);attr(2,3,13,o+3,1);attr(3,4,13,o+6,1);attr(4,3,13,o+10,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,i1-i0);
 gl.depthMask(false);gl.depthFunc(gl.LEQUAL);
 /* céu só onde não há nada desenhado */
 gl.depthRange(1,1);use(pSky,G);gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthRange(0,1);
 /* as marcas de pneu não mexem no alfa, que guarda quanto cada ponto reflete */
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
 gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-3,-6);use(pTrk,G);gl.bindVertexArray(tV);gl.drawArrays(gl.TRIANGLES,0,TN*6);gl.disable(gl.POLYGON_OFFSET_FILL);
 /* luz em tela, água e, por cima, o que é pontilhado ou transparente */
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(empty);tex(8,FB.s.d);
 if(fx){post(pGI,FB.g,FB.s,G);post(pGIb,FB.g2,FB.g,G);tex(9,FB.g2.t)}
 post(pComp,FB.c,FB.s,G);
 if(T.yw!=null){use(pAgua,{...G,uAg:st.agua.cor,uMar:st.agua.mar||0});gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.f.b);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
 /* primeiro só a profundidade, para o lado de dentro do fantasma não aparecer */
 if(ghost){const v=(vivo||duelo)?.v;use(pCar,G);gl.colorMask(false,false,false,false);drawCar(ghost,vp,1,v);gl.colorMask(true,true,true,true);gl.enable(gl.BLEND);drawCar(ghost,vp,1,v);gl.disable(gl.BLEND)}
 /* nuvem de neve levantada */
 let m=0;for(const p of puf)if(p.l>0){pD.set([p.x,p.y,p.z,p.s*(1.6-p.l/p.m),Math.min(1,p.l/p.m*1.1)*.62,p.r],m*6);m++}
 if(m){gl.bindBuffer(gl.ARRAY_BUFFER,pB);gl.bufferSubData(gl.ARRAY_BUFFER,0,pD,0,m*6);use(pPuf,G);gl.bindVertexArray(pV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,m)}
 gl.depthMask(false);gl.enable(gl.BLEND);
 /* vaga-lumes entram antes do brilho; o resto do tempo é desenhado depois, em alta resolução */
 if(st.vaga){use(pSnow,{...G,uVel:[0,0,0],uPx:Hh,uWind:[.3,.2],uAl:.95,uTom:[1,1,1],uCai:.04,uRis:3,uBrl:[.5,1.1,.12]});gl.bindVertexArray(snowV.p);gl.drawArrays(gl.POINTS,0,Math.floor(1500*st.snow))}
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(empty);
 const{a,a2,b,b2}=FB;post(pBri,a,FB.c,{uPx2:[1/W,1/Hh]});
 const z=F[0]*st.sun[0]+F[1]*st.sun[1]+F[2]*st.sun[2],q=v=>v[0]*st.sun[0]+v[1]*st.sun[1]+v[2]*st.sun[2];
 post(pRay,FB.r,a,{uSP:z>.05?[q(R)/z/tx*.5+.5,q(U)/z/ty*.5+.5,st.disc*sst(.3,.8,z)]:[.5,.5,0]});
 post(pBlur,a2,a,{uDir:[1/a.w,0]});post(pBlur,a,a2,{uDir:[0,1/a.h]});post(pBlur,b2,a,{uDir:[1.4/b.w,0]});post(pBlur,b,b2,{uDir:[0,1/b.h]});
 tex(5,a.t);tex(6,b.t);tex(7,FB.r.t);post(pEnd,FB.hd,FB.c,{...G,uT:t%60,uHit:C.hit});climaHD(st,G,t);
 const suja=mode!=='menu',L=suja?[gotas.length?Math.max(lente.agua,.01):0,lente.gelo,lente.areia,lente.barro]:[0,0,0,0];if(L[0])pintaGotas();gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(empty);tex(11,FB.got.t);tex(12,FB.ras.t);post(pLen,null,FB.hd,{...G,uLen:L,uPxs:[cv.width,cv.height],uGr:[FB.got.w,FB.got.h]})}

function step(dt){
 let i=mode==='run'?(aula?.passo?.trava?{st:0,th:0,br:0,hb:1}:auto?(depura?humano(dt):robot()):input()):gar?{st:0,th:0,br:0,hb:1}:mode==='menu'?robot():{st:0,th:0,br:mode==='end'&&C.vf>1?1:0,hb:0};
 if(mode==='count'){gasLargada=input().th;i={st:0,th:0,br:0,hb:1};cd=vivo?cdVivo():cd-dt;const n=Math.ceil(cd-.6);if(n!==lastC&&n<=3){lastC=n;if(n>0){msg(n,.8);blip(440,.18)}else{msg('Vai!',1);blip(880,.5);show('run');contaLargada();reage('largada',1)}}}
 const n=Math.max(1,Math.ceil(dt*120));for(let k=0;k<n;k++)phys(dt/n,i);if(gar)C.br=0;
 const e=T.gh(C.x+Math.sin(C.a)*1.3,C.z+Math.cos(C.a)*1.3),g=T.gh(C.x-Math.sin(C.a)*1.3,C.z-Math.cos(C.a)*1.3),l=T.gh(C.x+Math.cos(C.a)*.8,C.z-Math.sin(C.a)*.8),r=T.gh(C.x-Math.cos(C.a)*.8,C.z+Math.sin(C.a)*.8);
 const gnd=C.air<.16,sp=Math.hypot(C.vx,C.vz);C.pp=(e-g)/2.6;const q=1-Math.exp(-dt*(gnd?16:1.6));C.p+=((gnd?C.pp:clamp(C.vy/Math.max(sp,10),-.25,.2))-C.p)*q;C.r+=((gnd?(l-r)/1.6:0)-C.r)*q;
 C.ps+=((C.th?.55:0)-(C.br&&sp>2?.9:0)-C.ps)*(1-Math.exp(-dt*7));C.rs+=(clamp(C.vl*.011,-.1,.1)*(gnd?1:.3)-C.rs)*(1-Math.exp(-dt*8));
 if(gnd&&sp>6){const q=jeito().tre*sp*dt*.05;C.ps+=(Math.random()-.5)*q;C.rs+=(Math.random()-.5)*q}
 C.shake*=Math.exp(-dt*6);C.hit*=Math.exp(-dt*9);
 const v=Math.abs(C.vf);if(v>GR(C.gear)*.97&&C.gear<5&&gnd)C.gear++;else if(C.gear>1&&v<GR(C.gear-1)*.8)C.gear--;const rp=clamp(.25+.75*(v-GR(C.gear-1)*.55)/(GR(C.gear)-GR(C.gear-1)*.55)+(gnd?0:.2),.16,1);C.rpm+=(Math.max(rp,mode==='count'?gasLargada*.8:0)-C.rpm)*(1-Math.exp(-dt*12));
 const st=T.st,sl=Math.abs(C.vl),off=Math.abs(C.d)>5.8;
 for(const w of[0,1]){const s=w?1:-1,x=C.x-Math.sin(C.a)*1.2+Math.cos(C.a)*.8*s,z=C.z-Math.cos(C.a)*1.2-Math.sin(C.a)*.8*s;track(w,x,z,gnd&&sp>1,clamp(.28+sl*.06+(off?.25:0),0,.75));
  const am=gnd?(sp*.022+sl*.16+(off?sp*.05:0)+(C.th&&sp<12&&mode!=='count'?.25:0)):0;let k=am*dt*42*(st.po>1?.8:1);if(C.ag>.3&&w===0&&sp>4){for(let j=0;j<3;j++){const R=Math.random;spray(C.x+(R()-.5)*1.8,C.y+.1,C.z+(R()-.5)*1.8,C.vx*.55+(R()-.5)*8,2+R()*3.5,C.vz*.55+(R()-.5)*8,.22+R()*.2,.5+R()*.4)}C.sujo=Math.min(1,(C.sujo||0)+dt*.5)}while(k>0){if(Math.random()<k){const R=Math.random;spray(x+(R()-.5)*.4,C.y+.15,z+(R()-.5)*.4,C.vx*.35+(R()-.5)*2.5+Math.cos(C.a)*C.vl*-.25,.8+R()*1.6+sl*.12,C.vz*.35+(R()-.5)*2.5+Math.sin(C.a)*C.vl*.25,.28*st.po+R()*.3+am*.1,(.5+R()*.7)*st.po)}k--}}
 if(gnd&&!st.bri)C.sujo=Math.min(1,(C.sujo||0)+sp*dt*(off?.0009:.00022)*(st.esp>1?1.8:1));
 for(const p of puf)if(p.l>0){p.l-=dt;p.vy-=2.6*dt;const d=Math.exp(-dt*1.8);p.vx*=d;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=dt*.9}
 if(mode==='run'||mode==='count')sujaLente(dt);soltaFumo(dt);
 if(mode==='run'){contaPasso(dt);time=vivo?Math.max(time,tVivo()):time+dt;while(time>=rec.length*.1)rec.push([+C.x.toFixed(2),+C.y.toFixed(2),+C.z.toFixed(2),+C.a.toFixed(3)]);
  if(aula){passoAula(dt,i);if(mode!=='run')return}
  else if(cpi<3&&C.s>=T.cps[cpi]){const d=alvo?.sp?.[cpi]!=null?time-alvo.sp[cpi]:null;splits.push(time);if(vivo)fala({k:'parcial',i:cpi,t:time});cpi++;msg(`${fmt(time)}${d==null?'':dl(d)}`,2.2);blip(660,.25);reageParcial(d)}
  else if(cpi===3&&C.s>=T.fin)return finish();
  if(T.yw!=null&&C.y<T.yw-.35){for(let q=0;q<40;q++)spray(C.x+(Math.random()-.5)*3,T.yw,C.z+(Math.random()-.5)*3,(Math.random()-.5)*8,2+Math.random()*5,(Math.random()-.5)*8,.4,1);thud(.8);recover();msg('Água!',1.2);rc.fora=0;reage('agua',.8)}
  if(Math.abs(C.d)>75)recover();if(!aula)observa(dt)}
 if(mode==='menu'&&!gar&&(C.s>T.fin||Math.abs(C.d)>25||(C.stk=sp<2?(C.stk||0)+dt:0)>2)){place(PRE+20);clearFx();snapCam()}
 if(mode==='end'&&C.s>T.fin+POST-120){C.vx=C.vz=0}
}
function sfx(){if(!AC)return;const t=AC.currentTime,on=mode==='run'||mode==='count',s=(p,v)=>p.setTargetAtTime(v,t,.04),sp=Math.hypot(C.vx,C.vz),hz=(38+C.rpm*118)*M.hz,R=ambiente(on,sp);s(au.eg.gain,on?.055+C.th*.075:0);s(au.ef.frequency,(280+C.rpm*1500+C.th*700)*R[2]);s(au.o[0].frequency,hz);s(au.o[1].frequency,hz*R[0]);s(au.o[2].frequency,hz*R[1]);
 s(au.sf.frequency,T.st.tom);s(au.wg.gain,on?.03+sp*.003:.03);s(au.wf.frequency,350+sp*14);s(au.sg.gain,on&&C.air<.16?clamp(Math.abs(C.vl)*.014+sp*(.0007+jeito().tre*.0018),0,.17):0);s(au.mg.gain,musica&&semTrilha?on?.1:.17:0);if(semTrilha)music()}
let last=0,acc=0;
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000;last=now;quadroMedida(raw);const dt=clamp(raw,.001,.05),t=now/1000;size();
 if(raw<.2&&document.visibilityState==='visible'){slow+=raw;if(++fc===90){if(slow/90>.0225){if(fx)fx--;else if(qH>216)qH=qH>270?270:216}fc=0;slow=0}}
 if(mode!=='pause'){
  /* ao vivo o relógio não espera: quadro lento vira vários passos */
  if(vivo)for(let r=clamp(raw,.001,.25);r>0;r-=.05)step(Math.min(r,.05));else step(dt);if(!vendo)camera(dt,t)}
 quadroControle();
 let gh=null;if(vivo){if(mode==='run'||mode==='count')gh=fantasmaVivo(dt);enviaPos()}else if(mode==='run'&&duelo&&alvo?.g){const k=time/.1,j=k|0,A=alvo.g[j],B=alvo.g[j+1];if(A&&B){const f=k-j;gh={x:mix(A[0],B[0],f),y:mix(A[1],B[1],f),z:mix(A[2],B[2],f),a:mix(A[3],B[3],f),p:clamp((B[1]-A[1])/Math.max(1,Math.hypot(B[0]-A[0],B[2]-A[2])),-.4,.4),r:0,spin:duelo.s[j]/.335};const far=Math.hypot(gh.x-C.x,gh.z-C.z)>1.6;const e=$('pg');if(e){T.nr(gh.x,gh.z,near);e.style.left=clamp((near.s-PRE)/T.st.len*100,0,100)+'%'}if(!far)gh=null}}
 if(vendo)assiste(dt,t);else render(t,gh);if(mode==='run'||mode==='count')hud(dt);if(vivo)hudVivo(gh);else if(duelo)hudDuelo(gh);sfx();trilha(dt);if(depura)quadroDebug(dt,raw)}
