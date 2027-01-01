'use strict';
/* ---------- Copiloto ----------
   Cada voz é uma pasta em vozes/ com as 26 falas gravadas. */
const VOZES=[
 {id:'faber',nome:'Faber',ext:'mp3'},
 {id:'cadu',nome:'Cadu',ext:'mp3'},
 {id:'jeff',nome:'Jeff',ext:'mp3'}
];
let copiloto=store.get('copiloto')||VOZES[0].id,daVez=null,falando=null,falas={};
const nota=q=>q.jump?'salto':q.lama?'atoleiro':(q.dir>0?'e':'d')+q.g+(q.long?'l':'');
const arqVoz=(v,k)=>falas[v.id+k]??=Object.assign(new Audio(`vozes/${v.id}/${k}.${v.ext}`),{preload:'auto'});
/* 'sorteio' escolhe uma voz por corrida; as falas do trecho são carregadas antes da largada */
function chamaCopiloto(notas=[]){daVez=VOZES.find(v=>v.id===copiloto)||VOZES[Math.random()*VOZES.length|0];if(voice)for(const k of new Set(notas.map(nota)))arqVoz(daVez,k)}
function cala(){filaVoz=[];if(falando){falando.onended=null;falando.pause();falando=null}}
/* uma nota nova espera a anterior terminar */
let filaVoz=[];
function diz(ks){if(!voice||!sound)return;filaVoz.push(...ks);if(!falando)proxima()}
function proxima(){const k=filaVoz.shift();falando=null;if(!k)return;if(!daVez)chamaCopiloto();const e=falando=arqVoz(daVez,k);e.currentTime=0;e.onended=e.onerror=proxima;e.play().catch(()=>{if(falando===e)proxima()})}
/* botão das opções: passa por todas as vozes, sorteio e desligado, com uma amostra */
function trocaCopiloto(){const L=[...VOZES.map(v=>v.id),'sorteio',null],i=L.indexOf(voice?copiloto:null),n=L[(i+1)%L.length];cala();voice=n!==null;store.set('voz',voice);if(n){copiloto=n;store.set('copiloto',n);chamaCopiloto();diz(['e3l','salto'])}}
const nomeCopiloto=()=>!voice?'Desligado':VOZES.find(v=>v.id===copiloto)?.nome||'Sorteado a cada corrida';
