'use strict';
/* mesma versão dos scripts, para o navegador não repetir áudio antigo */
const VERSAO='?'+(document.currentScript.src.split('?')[1]||'');
/* ---------- Copiloto ----------
   Cada copiloto é uma pasta em vozes/ com notas e reações gravadas em variações: e3l-1.mp3, batida-2.mp3... */
const VOZES=[{id:'tecnico',nome:'Técnico'},{id:'empolgado',nome:'Empolgado'},{id:'veterano',nome:'Veterano'}];
const REACOES=['largada','reta','saida','batida','agua','voltou','pouso','derrapagem','parcial','lento','final','chegada'];
const variacoes=k=>/^[ed]\d/.test(k)?2:3;
let copiloto=store.get('copiloto'),daVez=null,falando=null,falas={},usadas={};
if(copiloto!=='sorteio'&&!VOZES.some(v=>v.id===copiloto))copiloto=VOZES[0].id;
const nota=q=>q.jump?'salto':q.lama?'atoleiro':(q.dir>0?'e':'d')+q.g+(q.long?'l':'');
const arqVoz=(v,k,n)=>falas[v.id+k+n]??=Object.assign(new Audio(`vozes/${v.id}/${k}-${n}.mp3${VERSAO}`),{preload:'auto'});
/* 'sorteio' escolhe um copiloto por corrida; as falas do trecho são carregadas antes da largada */
function chamaCopiloto(notas=[]){daVez=VOZES.find(v=>v.id===copiloto)||VOZES[Math.random()*VOZES.length|0];zeraReacoes();
 if(voice&&notas.length)for(const k of new Set([...notas.map(nota),...REACOES]))for(let n=1;n<=variacoes(k);n++)arqVoz(daVez,k,n)}
/* sorteia sem repetir a última variação usada */
function varia(k){const t=variacoes(k);let n=1+(Math.random()*t|0);if(n===usadas[k])n=n%t+1;return usadas[k]=n}
function cala(){filaVoz=[];if(falando){falando.onended=falando.onerror=null;falando.pause();falando=null}}
/* uma nota nova espera a anterior terminar, mas corta uma reação; notas em sequência usam a variação 1, a mais curta */
let filaVoz=[],reagindo=false;
function diz(ks){if(!voice||!sound)return;if(reagindo)cala();reagindo=false;const seq=ks.length>1||falando;filaVoz.push(...ks.map(k=>[k,seq||aula?1:varia(k)]));if(!falando)proxima()}
function proxima(){const f=filaVoz.shift();falando=null;if(!f){reagindo=false;return}if(!daVez)chamaCopiloto();const e=falando=arqVoz(daVez,...f);e.currentTime=0;e.onended=e.onerror=proxima;e.play().catch(()=>{if(falando===e)proxima()})}

/* ---------- Reações ----------
   Só falam com o copiloto livre e sem nota de curva chegando. */
const ESPERA={reta:25,saida:10,batida:7,agua:0,voltou:12,pouso:14,derrapagem:28,lento:18};
let rc={};
function zeraReacoes(){rc={t:0,ult:-9,por:{},fora:0,ar:0,lado:0,lento:0,fim:false}}
/* segundos até a próxima nota ser falada */
const folga=()=>{const q=T.notes.find(q=>!q.said&&q.s>C.s);return q?(q.s-C.s-avisoNota())/Math.max(C.vf,8):99};
const avisoNota=()=>Math.max(60,C.vf*3.2);
function reage(k,min=2.2){if(!voice||!sound||falando||rc.t-(rc.por[k]??-99)<(ESPERA[k]||0)||folga()<min)return false;
 const urgente=k!=='reta'&&k!=='derrapagem'&&k!=='lento'&&k!=='pouso';if(!urgente&&rc.t-rc.ult<7)return false;
 rc.ult=rc.por[k]=rc.t;reagindo=true;filaVoz=[[k,varia(k)]];proxima();return true}
/* chamado a cada passo da corrida */
function observa(dt){rc.t+=dt;const sp=Math.hypot(C.vx,C.vz),d=Math.abs(C.d),chao=C.air<.16;
 if(C.hit>.3)reage('batida',1.2);
 if(d>8.5)rc.fora+=dt;else if(d<5){if(rc.fora>1.2&&sp>6)reage('voltou');rc.fora=0}
 if(rc.fora>.4&&rc.fora-dt<=.4)reage('saida',1.2);
 if(!chao)rc.ar+=dt;else{if(rc.ar>.7&&d<7&&C.hit<.1)reage('pouso',1.4);rc.ar=0}
 if(chao&&sp>13&&Math.abs(C.vl)>5&&d<6)rc.lado+=dt;else{if(rc.lado>.9&&d<6&&C.hit<.1)reage('derrapagem',1.6);rc.lado=0}
 rc.lento=sp<6&&rc.t>6?rc.lento+dt:0;if(rc.lento>4)reage('lento');
 if(!rc.fim&&C.s>T.fin-230)rc.fim=reage('final',1.8);
 if(sp>20&&d<5&&folga()>3.5)reage('reta',3.5)}
/* botão das opções: passa por todos os copilotos, sorteio e desligado, com uma amostra */
function trocaCopiloto(){const L=[...VOZES.map(v=>v.id),'sorteio',null],i=L.indexOf(voice?copiloto:null),n=L[(i+1)%L.length];cala();voice=n!==null;store.set('voz',voice);if(n){copiloto=n;store.set('copiloto',n);chamaCopiloto();diz(['e3l','largada'])}}
const nomeCopiloto=()=>!voice?'Desligado':VOZES.find(v=>v.id===copiloto)?.nome||'Sorteado a cada corrida';
