'use strict';
/* ---------- Controle ----------
   Xbox, XInput e qualquer controle que o navegador entregue no layout padrão: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 View, 9 Menu, 12 a 15 direcional */
/* o Chrome do Android põe controles que não conhece (GameSir e outros) na mesma ordem de botões, mas sem marcar 'standard' */
const noAndroid=/Android/i.test(navigator.userAgent),serve=g=>g.mapping==='standard'||noAndroid&&g.buttons.length>=16&&g.axes.length>=4,ehPad=g=>!!g&&g.connected&&serve(g);
let padI=-1,usaPad=false,vibra=store.get('vibra')!==false,pad0=-1,corrida0=-1,repete=0,vibraEm=0,avisouSom=false;
const aperta=(g,n)=>g.buttons[n]?.value||+!!g.buttons[n]?.pressed,mexeu=g=>g.buttons.some((_,n)=>aperta(g,n)>.3)||g.axes.slice(0,4).some(v=>Math.abs(v)>.5);
/* com mais de um ligado, vale o último usado */
function controle(){const L=[...(navigator.getGamepads?.()||[])].filter(ehPad);marcaPad(L.length>0);if(!L.length)return null;const n=L.find(g=>g.index!==padI&&mexeu(g)),a=L.find(g=>g.index===padI);if(n&&!(a&&mexeu(a)))padI=n.index;return L.find(g=>g.index===padI)||L[0]}
function trocaEntrada(v){if(usaPad===v)return;usaPad=v;document.body.classList.toggle('pad',v)}
/* zona morta reescalada e curva suave: movimento curto corrige, movimento inteiro esterça tudo */
const eixo=(v,z=.14)=>Math.abs(v||0)<z?0:Math.sign(v)*((Math.min(Math.abs(v),1)-z)/(1-z))**1.4,gatilho=v=>v<.05?0:Math.min(1,(v-.05)/.9);
const sobreposto=()=>!$('vsai').hidden,botoesPad=g=>g.buttons.reduce((m,_,n)=>aperta(g,n)>.5?m|1<<n:m,0);
/* corrida: soma ao teclado; ações valem uma vez por aperto */
function leControle(i){const g=controle();if(!g)return i;if(mexeu(g))trocaEntrada(true);const b=n=>aperta(g,n),m=botoesPad(g),novo=n=>m&~corrida0&1<<n,x=eixo(g.axes[0]);
 if(x)i.st=x;if(b(14)>.5)i.st=-1;if(b(15)>.5)i.st=1;i.th=Math.max(i.th,gatilho(b(botoes.gas)));i.br=Math.max(i.br,gatilho(b(botoes.fre)));
 if(!sobreposto()){if(b(botoes.hb)>.5)i.hb=1;const pausa=novo(9),pula=novo(8),cam=novo(botoes.cam),volta=novo(botoes.rec);corrida0=m;
  if(pausa)togglePause();else if(mode==='run'){if(pula){if(aula)pulaPasso();else popPad(true)}if(cam)camM=(camM+1)%3;if(volta)recover()}}else corrida0=m;return i}
/* menus: direcional repete ao segurar; o resto vale uma vez */
function controleMenu(){const g=controle();if(!g)return;if(captando())return captaPad(g);if(mexeu(g))trocaEntrada(true);const x=g.axes[0]||0,y=g.axes[1]||0,b=n=>aperta(g,n)>.5,t=relogio();corrida0=botoesPad(g);
 const L=[['cima',b(12)||y<-.6],['baixo',b(13)||y>.6],['esq',b(14)||x<-.6],['dir',b(15)||x>.6],['aba-',b(4)],['aba+',b(5)],['ok',b(0)],['volta',b(1)],['menu',b(9)],['view',b(8)],['y',b(3)]];let m=0;L.forEach(([,v],i)=>{if(v)m|=1<<i});
 let novo=m&~pad0;const seta=m&15;if(novo&15)repete=t+420;else if(seta&&seta===(pad0&15)&&t>repete){novo|=seta;repete=t+120}pad0=m;
 const r=eixo(g.axes[3],.25),s=r&&[...document.querySelectorAll('.screen')].find(e=>!e.hidden);if(s){const e=s.id==='sel'||s.id==='piloto'&&editando?null:s;e?.scrollBy(0,r*16)}
 if(!novo)return;const c=L[31-Math.clz32(novo&-novo)][0];
 if(AC?.state==='suspended'&&sound&&!avisouSom&&$('pop').hidden){avisouSom=true;pop('Para ligar o som, clique na tela ou aperte uma tecla.',[],6000)}
 if(c==='view')popPad(true);else if(c==='y')popPad(false);else if(c==='menu'){if(mode==='pause'||sobreposto())togglePause();else comando('ok')}
 else if(c[0]==='a'&&c!=='avanca'){if(mode==='menu'&&passo()>=0&&TELAS[tela].abas)vizinhaAba(c==='aba-'?-1:1);else if(mode==='menu'&&tela==='rota')andaCircuito(c==='aba-'?-1:1);else if(noPiloto()&&editando)vizinhaPeca(c==='aba-'?-1:1)}else comando(c)}
/* convite de duelo: View aceita, Y recusa ou cancela */
function popPad(sim){const e=$('pop'),b=!e.hidden&&e.querySelector(sim?'.go':'.alt');if(b)b.click()}
function quadroControle(){const c=mode==='run'||mode==='count';if(c&&!sobreposto())pad0=-1;else controleMenu();if(c)treme()}
/* vibração: batida no motor forte; derrapagem, atoleiro e fora da pista no leve */
function treme(){const t=relogio();if(!vibra||t-vibraEm<90)return;if(!usaPad){if(TOQUE&&C.hit>.25){vibraEm=t+200;navigator.vibrate?.(Math.round(C.hit*70))}return}const g=controle(),a=g?.vibrationActuator;if(!a?.playEffect)return;const sp=Math.hypot(C.vx,C.vz),chao=C.air<.16;
 const f=clamp(C.hit*1.3+C.shake*.35,0,1),l=clamp(chao&&mode==='run'?(Math.abs(C.d)>5.8?sp*.014:0)+Math.max(0,Math.abs(C.vl)-3)*.035+(C.ag>.3?.4:0)+jeito().tre*sp*.003:0,0,.6);if(f<.06&&l<.06)return;vibraEm=t;
 Promise.resolve(a.playEffect('dual-rumble',{duration:130,strongMagnitude:f,weakMagnitude:Math.max(l,f*.6)})).catch(()=>{})}
addEventListener('keydown',()=>trocaEntrada(false),true);addEventListener('pointerdown',()=>{if(!TOQUE)trocaEntrada(false)},true);
addEventListener('gamepadconnected',e=>{const ok=serve(e.gamepad);if(ok)trocaEntrada(true);if($('pop').hidden)pop(ok?'Controle conectado.':'Controle não reconhecido: '+e.gamepad.id.replace(/[<>&]/g,'').slice(0,60)+'. Se ele tiver modos, mude para Xbox ou XInput.',[],ok?2500:12000)});
addEventListener('gamepaddisconnected',e=>{if(!serve(e.gamepad)||controle())return;const era=usaPad;trocaEntrada(false);if(era&&(mode==='run'||mode==='count')&&!vivo)togglePause();if($('pop').hidden)pop('Controle desconectado.',[],4000)});
