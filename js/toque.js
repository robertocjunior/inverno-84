'use strict';
/* ---------- Celular e tablet ----------
   Tela cheia sempre, deitado, com direção à esquerda e pedais à direita. Com um controle de Xbox ou XInput ligado, os botões de toque somem. */
const TOQUE=matchMedia('(pointer:coarse) and (hover:none)').matches||/Android|iPhone|iPod|iPad|Mobile/i.test(navigator.userAgent);
const TQ={dir:0,gas:0,fre:0,hb:0};
/* escolhas guardadas no aparelho */
const DIRECOES={slider:'Deslizante',setas:'Setas',volante:'Volante'};
let tqModo=store.get('toqueDirecao'),tqInv=store.get('toqueInvertido')===true;if(!DIRECOES[tqModo])tqModo='slider';
function aplicaToque(){document.body.dataset.direcao=tqModo;document.body.classList.toggle('tqinv',tqInv);soltaDedos();
 for(const b of document.querySelectorAll('[data-tqop]')){const inv=b.dataset.tqop==='inv';if(inv)b.setAttribute('aria-checked',tqInv);b.lastChild.textContent=inv?(tqInv?'Ligado':'Desligado'):DIRECOES[tqModo]}}
function trocaToque(op){if(op==='inv')store.set('toqueInvertido',tqInv=!tqInv);else{const L=Object.keys(DIRECOES);store.set('toqueDirecao',tqModo=L[(L.indexOf(tqModo)+1)%L.length])}aplicaToque()}
/* ---------- Tela cheia ---------- */
const raizEl=document.documentElement,pedeCheia=raizEl.requestFullscreen||raizEl.webkitRequestFullscreen,ehIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const instalado=()=>!!navigator.standalone||matchMedia('(display-mode:standalone)').matches||matchMedia('(display-mode:fullscreen)').matches,emCheia=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)||instalado();
let semCheia=false;
function entraCheia(){audio();let p;try{p=pedeCheia.call(raizEl,{navigationUI:'hide'})}catch(e){p=Promise.reject(e)}
 return Promise.resolve(p).then(()=>screen.orientation?.lock?.('landscape')?.catch?.(()=>{}),()=>{semCheia=true}).finally(()=>setTimeout(vigiaTela,150))}
/* cobre o jogo enquanto não estiver em tela cheia e deitado; a corrida pausa, menos no duelo ao vivo */
function vigiaTela(){if(!TOQUE)return;const falta=!emCheia()&&!semCheia,em=document.activeElement?.tagName==='INPUT',pe=innerHeight>innerWidth&&!em,caso=falta?(pedeCheia?'tela':'instala'):pe?'vire':'',e=$('cheia');
 if(caso&&(mode==='run'||mode==='count')&&!vivo)togglePause();e.hidden=!caso;if(!caso||e.dataset.caso===caso)return;e.dataset.caso=caso;
 $('chtxt').innerHTML=caso==='tela'?'O jogo roda em tela cheia, com o celular deitado.':caso==='vire'?'Vire o celular de lado para jogar.':ehIOS?'O Safari do iPhone não deixa o site ocupar a tela toda. Para jogar em tela cheia, toque em <b>Compartilhar</b>, depois em <b>Adicionar à Tela de Início</b>, e abra o jogo pelo ícone.':'Este navegador não tem tela cheia. Abra o jogo no Chrome.';
 $('chok').hidden=caso==='vire';$('chok').textContent=caso==='tela'?'Jogar em tela cheia':'Continuar assim mesmo'}
/* ---------- Direção e pedais ---------- */
const dedos=new Map();
function soltaDedos(){dedos.clear();leDedos()}
function leDedos(){TQ.dir=TQ.gas=TQ.fre=TQ.hb=0;for(const d of dedos.values())if(d.tipo==='dir')TQ.dir=d.v;else if(d.tipo)TQ[d.tipo]=1;
 for(const b of document.querySelectorAll('[data-tq]'))b.classList.toggle('on',!!TQ[b.dataset.tq]);$('tqbola').style.transform=`translateX(${(TQ.dir*100).toFixed(0)}%)`;$('tqvolante').style.transform=`rotate(${(TQ.dir*GIRO).toFixed(1)}deg)`;for(const b of document.querySelectorAll('[data-seta]'))b.classList.toggle('on',TQ.dir*b.dataset.seta>0)}
/* graus do volante até o batente */
const GIRO=100;
const meio=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
/* setas: vale o lado em que o dedo está. Volante: soma o giro do dedo em volta do centro */
function viraSeta(d,e){d.v=e.clientX<meio($('tqsetas'))[0]?-1:1}
function viraVolante(d,e){const[x,y]=d.c,dx=e.clientX-x,dy=e.clientY-y;if(Math.hypot(dx,dy)<14)return;const a=Math.atan2(dy,dx)*180/Math.PI;if(d.a!==undefined)d.g=clamp(d.g+((a-d.a+540)%360-180),-GIRO,GIRO);d.a=a;d.v=d.g/GIRO}
/* o dedo desliza de um pedal para o outro sem levantar */
const pedalEm=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-tq]')?.dataset.tq||null;
function dedo(e){const d=dedos.get(e.pointerId);if(!d)return;if(d.tipo==='dir'&&tqModo==='setas')viraSeta(d,e);else if(d.tipo==='dir'&&tqModo==='volante')viraVolante(d,e);else if(d.tipo==='dir'){const L=64,dx=e.clientX-d.x0;if(Math.abs(dx)>L)d.x0=e.clientX-Math.sign(dx)*L;const v=clamp(dx/L,-1,1);d.v=Math.abs(v)<.06?0:Math.sign(v)*Math.abs(v)**1.25}else d.tipo=pedalEm(e);leDedos()}
const leToque=i=>{if(TOQUE&&!document.body.classList.contains('compad')){if(TQ.dir)i.st=TQ.dir;i.th=Math.max(i.th,TQ.gas);i.br=Math.max(i.br,TQ.fre);if(TQ.hb)i.hb=1}return i};
/* chamado pelo controle a cada quadro */
function marcaPad(v){if(!TOQUE||document.body.classList.contains('compad')===v)return;document.body.classList.toggle('compad',v);soltaDedos();trocaEntrada(v)}
/* ---------- Som ----------
   No iPhone, só o que nasce de um toque pode tocar, e o volume de <audio> é fixo. As falas vão pelo Web Audio;
   a música reaproveita dois <audio> liberados no primeiro toque, com o volume no Web Audio. */
class FalaWeb{constructor(u){this.paused=true;this.currentTime=0;this.onended=this.onerror=null;this.vez=0;this.b=fetch(u).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error('HTTP '+r.status)));this.b.catch(()=>{})}
 async play(){const v=++this.vez;this.paused=false;if(!AC)audio();if(!(this.d instanceof AudioBuffer)){const b=await this.b;this.d=this.d instanceof AudioBuffer?this.d:await AC.decodeAudioData(b.slice(0))}
  if(this.vez!==v||this.paused)return;const s=this.s=AC.createBufferSource();s.buffer=this.d;s.connect(AC.destination);s.onended=()=>{if(this.vez===v&&!this.paused){this.paused=true;this.onended?.()}};s.start()}
 pause(){this.vez++;this.paused=true;try{this.s?.stop()}catch{}this.s=null}}
const novaFala=u=>TOQUE&&location.protocol!=='file:'?new FalaWeb(u):Object.assign(new Audio(u),{preload:'auto'});
let tocadores=[];
function liberaMusica(){if(tocadores.length||!AC)return;for(let i=0;i<2;i++){const el=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='),g=AC.createGain();g.gain.value=0;AC.createMediaElementSource(el).connect(g).connect(AC.destination);el.play().catch(()=>{});tocadores.push({el,g,dono:null,em:0})}}
class MusicaWeb{constructor(u){const p=this.p=tocadores.find(p=>!p.dono)||[...tocadores].sort((a,b)=>a.em-b.em)[0];p.dono=this;p.em=performance.now();this.v=0;p.g.gain.value=0;p.el.onended=()=>{if(p.dono===this)this.onended?.()};p.el.onerror=()=>{if(p.dono===this)this.onerror?.()};p.el.src=u}
 get meu(){return this.p.dono===this}get volume(){return this.meu?this.v:0}set volume(v){this.v=v;if(this.meu)this.p.g.gain.value=v}get paused(){return this.meu?this.p.el.paused:true}get ended(){return this.meu?this.p.el.ended:true}
 play(){return this.meu?this.p.el.play():Promise.resolve()}pause(){if(this.meu)this.p.el.pause()}removeAttribute(){if(this.meu)this.p.dono=null}}
const novaMusica=u=>TOQUE&&tocadores.length?new MusicaWeb(u):new Audio(u);

/* o celular pode descartar a placa de vídeo em segundo plano */
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
if(TOQUE){document.body.classList.add('toque');const t=$('tq');aplicaToque();for(const b of document.querySelectorAll('[data-tqop]'))b.onclick=()=>trocaToque(b.dataset.tqop);
 t.addEventListener('pointerdown',e=>{e.preventDefault();const b=pedalEm(e);if(b)dedos.set(e.pointerId,{tipo:b});else if(e.target.closest('#tqdir')&&![...dedos.values()].some(d=>d.tipo==='dir')){const d={tipo:'dir',x0:e.clientX,v:0,g:0,c:meio($('tqvolante'))};dedos.set(e.pointerId,d);if(tqModo==='setas')viraSeta(d,e);else if(tqModo==='volante')viraVolante(d,e)}leDedos()});
 addEventListener('pointermove',dedo);for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(dedos.delete(e.pointerId))leDedos()});addEventListener('blur',soltaDedos);
 for(const n of['touchstart','touchmove'])t.addEventListener(n,e=>e.preventDefault(),{passive:false});for(const n of['gesturestart','dblclick'])addEventListener(n,e=>e.preventDefault(),{passive:false});
 $('tqcam').onpointerdown=()=>{if(mode==='run')camM=(camM+1)%3};$('tqvol').onpointerdown=()=>{if(mode==='run')recover()};$('aula').onclick=()=>pulaPasso();
 $('chok').onclick=()=>{if($('cheia').dataset.caso==='tela')entraCheia();else{audio();semCheia=true;vigiaTela()}};
 /* o navegador suspende o som ao trocar de aplicativo: qualquer toque religa */
 for(const n of['touchend','click'])addEventListener(n,()=>{audio();liberaMusica()},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){soltaDedos();if((mode==='run'||mode==='count')&&!vivo)togglePause()}});
 for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>setTimeout(vigiaTela,100));addEventListener('resize',()=>setTimeout(vigiaTela,100));addEventListener('focusout',()=>setTimeout(vigiaTela,300));addEventListener('load',vigiaTela)}
