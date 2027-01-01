'use strict';
/* ---------- Comandos ----------
   Teclas e botões que o jogador pode trocar em Opções; a escolha fica no aparelho.
   Fixos: Esc, Enter, mouse, analógicos, direcional, Menu e View. */
const ACOES=[['up','Acelerar'],['dn','Frear e ré'],['l','Virar à esquerda'],['r','Virar à direita'],['hb','Freio de mão'],['cam','Trocar câmera'],['olhaE','Olhar à esquerda'],['olhaD','Olhar à direita'],['rec','Voltar à pista'],['pausa','Pausa'],['som','Som']];
const TECLAS0={up:['ArrowUp','KeyW'],dn:['ArrowDown','KeyS'],l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],hb:['Space',null],cam:['KeyC',null],olhaE:['KeyQ',null],olhaD:['KeyE',null],rec:['KeyR',null],pausa:['KeyP',null],som:['KeyM',null]};
const ACOES_PAD=[['gas','Acelerar'],['fre','Frear e ré'],['hb','Freio de mão'],['cam','Trocar câmera'],['rec','Voltar à pista']],BOTOES0={gas:7,fre:6,hb:0,cam:2,rec:3};
const NOME_BOTAO={0:'A',1:'B',2:'X',3:'Y',4:'LB',5:'RB',6:'LT',7:'RT',10:'L3',11:'R3'};
/* só teclas com nome próprio; as de letra seguem o teclado do jogador, guardadas em nomesT */
const NOME_TECLA={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Espaço',ShiftLeft:'Shift esq.',ShiftRight:'Shift dir.',Backspace:'Apagar',Delete:'Delete',Insert:'Insert',Home:'Home',End:'End',PageUp:'Page Up',PageDown:'Page Down',CapsLock:'Caps Lock'};
const RESERVADA=/^(Escape|Enter|NumpadEnter|Tab|Control|Alt|Meta|OS|ContextMenu|F\d|Print|Scroll|Pause|NumLock|Audio|Media|Browser|Launch)/;
const copia=o=>JSON.parse(JSON.stringify(o));
/* o que veio salvo só vale inteiro: nada repetido e toda ação com comando */
function leTeclas(){const s=store.get('teclas');if(!s)return copia(TECLAS0);const r={},vistas=new Set;for(const[a]of ACOES){const p=s[a];if(!Array.isArray(p)||p.length!==2||!p.some(Boolean))return copia(TECLAS0);for(const c of p)if(c){if(typeof c!=='string'||RESERVADA.test(c)||vistas.has(c))return copia(TECLAS0);vistas.add(c)}r[a]=[...p]}return r}
function leBotoes(){const s=store.get('botoes');if(!s)return{...BOTOES0};const v=ACOES_PAD.map(([a])=>s[a]);return v.every(n=>NOME_BOTAO[n])&&new Set(v).size===v.length?Object.fromEntries(ACOES_PAD.map(([a])=>[a,s[a]])):{...BOTOES0}}
let teclas=leTeclas(),botoes=leBotoes(),nomesT=store.get('nomesTeclas')||{},KM={};
const ligaTeclas=()=>{KM={};for(const[a]of ACOES)for(const c of teclas[a])if(c)KM[c]=a};ligaTeclas();
const nomeTecla=c=>!c?'':NOME_TECLA[c]||(typeof nomesT[c]==='string'&&nomesT[c].slice(0,3))||c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Num ');
/* para o tutorial: todas as teclas ou botões de uma ação */
const dica=a=>teclas[a].filter(Boolean).map(nomeTecla).join(' ou '),tecla1=a=>nomeTecla(teclas[a].find(Boolean)),botao=a=>NOME_BOTAO[botoes[a]];
const dicaLados=()=>[0,1].filter(i=>teclas.l[i]&&teclas.r[i]).map(i=>nomeTecla(teclas.l[i])+' '+nomeTecla(teclas.r[i])).join(' ou ')||tecla1('l')+' '+tecla1('r');

/* ---------- Painel em Opções ---------- */
let abaCmd='tec',capta=null,avisoCmd='';
const linhaCmd=(n,bs)=>`<div><dt>${n}</dt><dd>${bs}</dd></div>`,botCmd=(a,s,n)=>{const v=capta&&capta.a===a&&capta.s===s;return`<button data-cmd="${a}" data-s="${s}"${v?' class="espera"':''} aria-label="${(abaCmd==='tec'?ACOES:ACOES_PAD).find(x=>x[0]===a)[1]}: ${v?'esperando':n||'vazio'}">${v?'...':esc(n||'')||'+'}</button>`};
function desenhaComandos(){const tec=abaCmd==='tec',foca=document.activeElement?.closest?.('#comandos')&&document.activeElement.dataset;
 for(const b of document.querySelectorAll('[data-cmdaba]'))b.setAttribute('aria-pressed',b.dataset.cmdaba===abaCmd);
 $('lcmd').innerHTML=tec?ACOES.map(([a,n])=>linhaCmd(n,[0,1].map(s=>botCmd(a,s,nomeTecla(teclas[a][s]))).join(''))).join(''):ACOES_PAD.map(([a,n])=>linhaCmd(n,botCmd(a,0,botao(a)))).join('');
 $('avisocmd').textContent=capta?(tec?'Aperte a nova tecla. Esc cancela.':'Aperte o novo botão no controle. Menu ou Esc cancela.'):avisoCmd||(tec?'Clique em uma tecla para trocar.':'Escolha um botão para trocar.');
 $('fixos').textContent=tec?'Sempre valem: Esc pausa, arrastar o mouse move a câmera e a roda muda a distância.':'Sempre valem: analógico esquerdo vira, analógico direito move a câmera e Menu pausa.';
 if(foca?.cmd)$('lcmd').querySelector(`[data-cmd="${foca.cmd}"][data-s="${foca.s}"]`)?.focus()}
function abreComandos(){abaCmd=usaPad||TOQUE?'pad':'tec';capta=null;avisoCmd='';desenhaComandos()}
function paraCapta(msg=''){capta=null;avisoCmd=msg;desenhaComandos()}
const captando=()=>{if(capta&&(mode!=='menu'||tela!=='opcoes'))capta=null;return capta};
/* comando repetido troca de lugar com o antigo; só não deixa a outra ação sem nenhum */
function gravaTecla(c,nome){const{a,s}=capta,velha=teclas[a][s],n=x=>ACOES.find(y=>y[0]===x)[1];if(velha===c)return paraCapta();const o=KM[c];
 if(o===a){teclas[a].reverse()}else{if(o){if(!velha&&teclas[o].filter(Boolean).length<2)return paraCapta(`${nome} já é a única tecla de ${n(o)}. Troque aquela primeiro.`);teclas[o][teclas[o].indexOf(c)]=velha||null}teclas[a][s]=c}
 if(!NOME_TECLA[c]){nomesT[c]=nome;store.set('nomesTeclas',nomesT)}store.set('teclas',teclas);ligaTeclas();for(const k in K)K[k]=0;paraCapta(o&&o!==a?`${nome} era de ${n(o)}${velha?', que ficou com '+nomeTecla(velha):''}.`:'')}
function gravaBotao(b){const{a}=capta,velho=botoes[a],o=Object.keys(botoes).find(k=>botoes[k]===b);if(o)botoes[o]=velho;botoes[a]=b;store.set('botoes',botoes);paraCapta(o&&o!==a?`${NOME_BOTAO[b]} era de ${ACOES_PAD.find(x=>x[0]===o)[1]}, que ficou com ${NOME_BOTAO[velho]}.`:'')}
/* antes de qualquer outro ouvinte de teclado */
addEventListener('keydown',e=>{if(!captando())return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape')return paraCapta();if(capta.pad)return;
 if(!e.code||e.code==='Unidentified'||RESERVADA.test(e.code)){avisoCmd='';$('avisocmd').textContent='Essa tecla é reservada. Aperte outra.';return}gravaTecla(e.code,NOME_TECLA[e.code]||(e.key.length===1&&e.key.trim()?e.key.toUpperCase():nomeTecla(e.code)))},true);
addEventListener('pointerdown',e=>{if(captando()&&!e.target.closest?.('[data-cmd]'))paraCapta()},true);
/* chamado pelo menu do controle a cada quadro; espera soltar tudo antes de ouvir */
function captaPad(g){const m=botoesPad(g);if(!capta.solto){if(!m)capta.solto=true;return}if(!m)return;if(m&1<<9||!capta.pad)paraCapta();else{const b=Object.keys(NOME_BOTAO).map(Number).find(n=>m&1<<n);if(b===undefined)return;gravaBotao(b)}pad0=-1}
$('comandos').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.cmdaba){abaCmd=b.dataset.cmdaba;return paraCapta()}
 if(b.id==='padraocmd'){if(abaCmd==='tec'){teclas=copia(TECLAS0);store.set('teclas',teclas);ligaTeclas()}else{botoes={...BOTOES0};store.set('botoes',botoes)}return paraCapta('Comandos padrão restaurados.')}
 if(b.dataset.cmd){if(abaCmd==='pad'&&!controle())return paraCapta('Ligue o controle e aperte um botão para o navegador reconhecer.');avisoCmd='';capta={a:b.dataset.cmd,s:+b.dataset.s,pad:abaCmd==='pad',solto:false};desenhaComandos()}};
