'use strict';
/* mesma versão dos scripts, para o navegador não repetir áudio antigo */
const VERSAO='?'+(document.currentScript.src.split('?')[1]||'');
/* ---------- Copiloto ----------
   Cada copiloto é uma pasta em vozes/ com notas e reações gravadas em variações: e3l-1.mp3, batida-2.mp3...
   js/falas.js descreve cada uma: [segundos, humor de -1 a 1, se tem palavrão, número do bordão]. */
const VOZES=[{id:'tecnico',nome:'Otávio'},{id:'empolgado',nome:'Juca'},{id:'veterano',nome:'Osvaldo'}];
const REACOES=['largada','reta','saida','batida','batidaforte','agua','voltou','pouso','pousoruim','derrapagem','parcial','parcialruim','lento','final','chegada','chegadaruim','recorde'];
/* sem gravação própria, usa a parecida; as outras ficam mudas */
const PARECIDA={batidaforte:'batida',recorde:'chegada'};
const gravadas=k=>FALAS[daVez?.id]?.[k]||[];
let copiloto=store.get('copiloto'),daVez=null,falando=null,falas={},elenco={},usos=store.get('falas')||{},ditas=[];
if(copiloto!=='sorteio'&&!VOZES.some(v=>v.id===copiloto))copiloto=VOZES[0].id;
const nota=q=>q.jump?'salto':q.lama?'atoleiro':(q.dir>0?'e':'d')+q.g+(q.long?'l':'');
const arqVoz=(v,k,n)=>falas[v.id+k+n]??=novaFala(`vozes/${v.id}/${k}-${n}.mp3${VERSAO}`);
/* 'sorteio' escolhe um copiloto por corrida; as falas do trecho são carregadas antes da largada */
function chamaCopiloto(notas=[]){daVez=VOZES.find(v=>v.id===copiloto)||VOZES[Math.random()*VOZES.length|0];zeraReacoes();elenco={};store.set('falas',usos);
 if(voice&&notas.length)for(const k of new Set([...notas.map(nota),...REACOES]))for(const n of escala(k))arqVoz(daVez,k,n)}
/* cada corrida carrega 5 variações de cada fala, as que estão há mais tempo sem tocar, mesmo entre uma partida e outra */
const uso=(k,n)=>usos[daVez.id+k+n]||0,maisAntigas=(k,L)=>L.map(n=>[uso(k,n),Math.random(),n]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(a=>a[2]);
const escala=k=>elenco[k]??=maisAntigas(k,gravadas(k).map((_,i)=>i+1)).slice(0,5);
/* ---------- Humor ----------
   Vai de -1 (irritado) a 1 (animado). Cada copiloto começa o dia de um jeito, reage aos acontecimentos e volta aos poucos ao normal.
   boca: segundos mínimos entre um palavrão e outro */
const GENIO={tecnico:{base:.15,sente:.6,boca:150},empolgado:{base:.55,sente:.9,boca:55},veterano:{base:0,sente:1.3,boca:32}};
const genio=()=>GENIO[daVez.id];
const mudaHumor=d=>{rc.humor=clamp(rc.humor+d*genio().sente,-1,1)};
/* escolhe a fala: descansada, no humor do momento, sem repetir bordão recente e com palavrão racionado. curta: notas em sequência */
function varia(k,curta){const G=gravadas(k);if(!G.length)return 1;const m=Math.min(...G.map(g=>g[0])),L=escala(k),h=rc.humor??0,forte=k==='batidaforte'||k==='recorde'||k==='pousoruim';
 const espera=genio().boca*(h<-.4?.6:h>.3?1.5:1)*(forte?.4:1),calado=rc.t-(rc.boca??-99)<espera;let melhor=L[0],menor=1e9;
 L.forEach((n,i)=>{const[d,hu,x,b]=G[n-1],ult=ditas.lastIndexOf(b);let p=i*.35+Math.abs(hu-h)*1.1+Math.random()*.5;if(ult>=0)p+=6-(ditas.length-1-ult)*.6;if(x)p+=calado?8:h<-.4||forte?-.3:.8;if(curta)p+=Math.max(0,d-m-.5)*4;if(p<menor){menor=p;melhor=n}});
 const g=G[melhor-1];if(g[2])rc.boca=rc.t;ditas.push(g[3]);if(ditas.length>10)ditas.shift();elenco[k]=[...L.filter(n=>n!==melhor),melhor];usos[daVez.id+k+melhor]=usos.n=(usos.n||0)+1;return melhor}
function cala(){filaVoz=[];if(falando){falando.onended=falando.onerror=null;falando.pause();falando=null}}
/* uma nota nova espera a anterior terminar, mas corta uma reação */
let filaVoz=[],reagindo=false;
function diz(ks){if(!voice||!sound)return;if(reagindo)cala();reagindo=false;if(!daVez)chamaCopiloto();const seq=ks.length>1||!!falando;filaVoz.push(...ks.map(k=>[k,aula?1:varia(k,seq)]));if(!falando)proxima()}
function proxima(){const f=filaVoz.shift();falando=null;if(!f){reagindo=false;return}if(!daVez)chamaCopiloto();const e=falando=arqVoz(daVez,...f);e.currentTime=0;e.onended=e.onerror=proxima;e.play().catch(()=>{if(falando===e)proxima()})}

/* ---------- Reações ----------
   Só falam com o copiloto livre e sem nota de curva chegando. */
const ESPERA={reta:25,saida:10,batida:7,batidaforte:7,agua:0,voltou:12,pouso:14,pousoruim:14,derrapagem:28,lento:18},CALMAS=['reta','derrapagem','lento','pouso','pousoruim'];
let rc={};
/* mal: segundos desde a última batida ou saída de pista; elogio só vale longe disso */
function zeraReacoes(){rc={t:0,ult:-9,por:{},fora:0,ar:0,lado:0,lento:0,fim:false,mal:99,bateu:0,batidas:0,voo:null,pouso:null,deslize:null,limpo:0,boca:-20-Math.random()*40};rc.humor=daVez?clamp(genio().base+Math.random()*.8-.4,-1,1):0}
/* segundos até a próxima nota ser falada */
const folga=()=>{const q=T.notes.find(q=>!q.said&&q.s>C.s);return q?(q.s-C.s-avisoNota())/Math.max(C.vf,8):99};
const avisoNota=()=>Math.max(60,C.vf*3.2);
function reage(k,min=2.2){if(!daVez)chamaCopiloto();if(!gravadas(k).length&&!gravadas(k=PARECIDA[k]).length)return false;if(!voice||!sound||falando||rc.t-(rc.por[k]??-99)<(ESPERA[k]||0)||folga()<min)return false;
 if(CALMAS.includes(k)&&rc.t-rc.ult<7)return false;
 rc.ult=rc.por[k]=rc.t;reagindo=true;filaVoz=[[k,varia(k)]];proxima();return true}
/* chamado a cada passo da corrida */
function observa(dt){rc.t+=dt;const sp=Math.hypot(C.vx,C.vz),d=Math.abs(C.d),chao=C.air<.16;
 rc.mal=C.hit>.1||d>6.5?0:rc.mal+dt;rc.humor+=(genio().base-rc.humor)*dt*.02;
 /* 20 s limpos e andando animam um pouco */
 rc.limpo=rc.mal>1&&sp>12?rc.limpo+dt:0;if(rc.limpo>20){rc.limpo=0;mudaHumor(.2)}
rc.bateu=Math.max(0,rc.bateu-dt);
 if(C.hit>.3){if(!rc.bateu){rc.batidas++;mudaHumor(C.hit>.6?-.5:-.25)}rc.bateu=.6;reage(C.hit>.6?'batidaforte':'batida',1.2)}
 if(d>8.5)rc.fora+=dt;else if(d<5){if(rc.fora>1.2&&sp>6)reage('voltou');rc.fora=0}
 if(rc.fora>.4&&rc.fora-dt<=.4){mudaHumor(-.2);reage('saida',1.2)}
 /* salto: só conta o que saiu de uma rampa, e a opinião espera o carro assentar. Voo causado por batida não é salto */
 if(!chao){if(!rc.ar)rc.voo={rampa:T.notes.some(q=>q.jump&&C.s>q.s-8&&C.s<q.s+55),limpo:rc.mal>1.5};rc.ar+=dt}
 else{if(rc.ar>.5&&rc.voo.rampa)rc.pouso={t:.7,ar:rc.ar,limpo:rc.voo.limpo&&rc.mal>rc.ar};rc.ar=0}
 if(rc.pouso&&(rc.pouso.t-=dt)<=0){const p=rc.pouso;rc.pouso=null;const reto=Math.abs(C.vl)<4&&Math.abs(C.w)<.9&&d<5.5&&sp>10;
  if(p.limpo&&rc.mal>p.ar+.7&&reto){if(p.ar>.7){mudaHumor(.25);reage('pouso',1.4)}}else if(!p.limpo||rc.mal<1.2||!reto)reage('pousoruim',1.4)}
 /* derrapagem: só em curva, e só se o carro saiu dela inteiro e andando */
 if(chao&&sp>13&&Math.abs(C.vl)>5&&d<6){rc.lado+=dt;rc.curva=rc.curva||Math.abs(T.K[clamp(C.s/DS|0,0,T.n-1)])>.006}
 else{if(rc.lado>.9&&rc.curva)rc.deslize={t:.6,lado:rc.lado};rc.lado=0;rc.curva=false}
 if(rc.deslize&&(rc.deslize.t-=dt)<=0){const e=rc.deslize;rc.deslize=null;if(rc.mal>e.lado+1.5&&sp>12&&Math.abs(C.vl)<4)reage('derrapagem',1.6)}
 rc.lento=sp<6&&rc.t>6&&rc.mal>5?rc.lento+dt:0;if(rc.lento>4)reage('lento');
 if(!rc.fim&&C.s>T.fin-230&&rc.mal>1)rc.fim=reage('final',1.8);
 if(sp>20&&d<5&&rc.mal>4&&folga()>3.5)reage('reta',3.5)}
/* d: diferença para o tempo de referência, se houver */
const reageParcial=d=>{if(d!=null)mudaHumor(d>1?-.3:d<0?.4:0);return rc.mal<2||reage(d>1?'parcialruim':'parcial')};
const reageChegada=recorde=>reage(recorde?'recorde':rc.batidas>=4?'chegadaruim':'chegada',0);
/* botão das opções: passa por todos os copilotos, sorteio e desligado, com uma amostra */
function trocaCopiloto(){const L=[...VOZES.map(v=>v.id),'sorteio',null],i=L.indexOf(voice?copiloto:null),n=L[(i+1)%L.length];cala();voice=n!==null;store.set('voz',voice);if(n){copiloto=n;store.set('copiloto',n);chamaCopiloto();diz(['e3l','largada'])}}
const nomeCopiloto=()=>!voice?'Desligado':VOZES.find(v=>v.id===copiloto)?.nome||'Sorteado a cada corrida';
