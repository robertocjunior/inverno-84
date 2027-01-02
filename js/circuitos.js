'use strict';
/* ---------- Circuitos ----------
   Cada trecho vencido dá um veículo, do pior ao melhor. Os rivais são fictícios: o tempo deles sai do tempo de referência
   do veículo que o jogador escolheu (js/tempos.js), da dificuldade e de uma pequena variação fixa por trecho. */
const CIRCUITOS=[
 {nome:'Capixaba',longo:'Copa Capixaba',trechos:['cacau','juparana','regencia','colatina'],premios:['mini','band','r5','ranger'],pilotos:['Tainá Brandino','Zeca Mourante','Lia Fontanari','Davi Pessanho','Beto Cacauara']},
 {nome:'Lama',longo:'Circuito da Lama',trechos:['sooretama','bacabal','sweetlamb','transamazonica'],premios:['a110','escort','l200','x3'],pilotos:['Jurema Sallim','Owen Prycewell','Chico Barreiral','Rita Caldeirão','Tonho Lameira']},
 {nome:'Inverno',longo:'Taça de Inverno',trechos:['vargasen','sestriere','rovaniemi','turini'],premios:['pajero','delta','hilux','stratos'],pilotos:['Ingrid Solvika','Aksel Lindquar','Matteo Bruscati','Elina Korpivara','Jules Armandot']},
 {nome:'Mundo',longo:'Volta ao Mundo',trechos:['fafe','elatia','ouninpohja','calvi'],premios:['celica','evo','xsara','dakar'],pilotos:['Veikko Harjulin','Eleni Marakidou','Nuno Valadinho','Lucien Corvisi','Kaito Minezawa']},
 {nome:'Deserto',longo:'Raide do Deserto',trechos:['tenere','atacama','uyuni'],premios:['impreza','t16','rs200'],pilotos:['Amadou Serrane','Inés Atacazo','Farid Lamsanir','Mateo Quispero','Nora Valkenbos']}];
/* quanto o melhor rival leva em relação à referência */
const NIVEIS=[['Fácil',1.22],['Médio',1.08],['Difícil',.985]];
let nivel=clamp(store.get('dificuldade')??1,0,2)|0;
let campanha=false,prova=null,vencidos={};
const circuitoDe=s=>CIRCUITOS.find(c=>c.trechos.includes(s.id)),trechosDe=c=>c.trechos.map(i=>STAGES.find(s=>s.id===i));
const premioDe=s=>{const c=circuitoDe(s);return c&&CARS.find(m=>m.id===c.premios[c.trechos.indexOf(s.id)])};
/* onde se ganha um veículo; vazio para os que já vêm liberados */
const origem=m=>{const c=CIRCUITOS.find(c=>c.premios.includes(m.id));return c&&STAGES.find(s=>s.id===c.trechos[c.premios.indexOf(m.id)])};
const ganhou=m=>{const s=origem(m);return!s||vencidos[s.id]!=null};
/* o próximo circuito abre quando falta no máximo um trecho do anterior */
const faltam=c=>{const a=CIRCUITOS[CIRCUITOS.indexOf(c)-1];return a?Math.max(0,a.trechos.length-1-a.trechos.filter(i=>vencidos[i]!=null).length):0};
const abreEm=c=>{const a=CIRCUITOS[CIRCUITOS.indexOf(c)-1],n=faltam(c);return`Vença mais ${n} em ${a.nome}`};
const naCampanha=()=>campanha&&!!conta&&!!circuitoDe(STAGES[cur]);

/* ---------- Rivais ---------- */
const sorte=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296};
const referencia=(s,m)=>{const r=REFS[s.id],i=CARROS_REF.indexOf(m.id);return r[3+i]/10};
function rivais(s,m,n=nivel){const c=circuitoDe(s),base=referencia(s,m)*NIVEIS[n][1],fortes=CARS.filter(x=>combina(x,s));
 return c.pilotos.map((nome,i)=>({nome,ord:i+sorte(s.id+nome)*3.2})).sort((a,b)=>a.ord-b.ord)
  .map((p,i)=>({nome:p.nome,carro:fortes[sorte(p.nome+s.id)*fortes.length|0],t:mil(base*(1+[0,.009,.02,.034,.052][i]+(sorte(p.nome+s.id+m.id)-.5)*.007))})).sort((a,b)=>a.t-b.t)}
const tabelaRivais=(l,eu)=>`<ol>${l.map((d,i)=>`<li${d===eu?' class="eu"':''}><b>${i+1}</b><span>${esc(d.nome)}<small>${esc(d.carro.name)}</small></span><em>${fmt(d.t)}</em></li>`).join('')}</ol>`;
function mostraRivais(el){const s=STAGES[cur];el.st=s;el.vez=(el.vez||0)+1;el.hidden=false;el.innerHTML=`<h4>Rivais: ${esc(M.name)}, ${NIVEIS[nivel][0].toLowerCase()}</h4>${tabelaRivais(rivais(s,M))}`}

/* ---------- Telas ---------- */
function abreCircuitos(s){if(!conta)return abre('conta');audio();campeao=false;campanha=true;
 const aqui=circuitoDe(STAGES[cur]);
 if(!s&&(!aqui||faltam(aqui)))s=CIRCUITOS.filter(c=>!faltam(c)).flatMap(trechosDe).find(s=>vencidos[s.id]==null)||trechosDe(CIRCUITOS[0])[0];
 if(s)cur=STAGES.indexOf(s);abre('mapa')}
const linhaCircuito=s=>vencidos[s.id]!=null?`<span class="feito">Ganhou ${premioDe(s).name}</span>`:`<span>Vale ${premioDe(s).name}</span>`;
function fichaCircuito(s){const c=circuitoDe(s),n=c.trechos.filter(i=>vencidos[i]!=null).length;return`<p class="contra cir"><b>${c.longo}</b>, ${n} de ${c.trechos.length}<br>${faltam(c)?abreEm(c):vencidos[s.id]!=null?`Você já ganhou o ${premioDe(s).name}`:`Chegue em 1º e ganhe o ${premioDe(s).name}`}</p>`}
/* veículo que ainda não foi ganho: o botão leva ao trecho que o libera */
function trancado(m){const s=origem(m);abreCircuitos(s)}
function telaDif(){$('dif').lastChild.textContent=NIVEIS[nivel][0]}
$('dif').onclick=()=>{nivel=(nivel+1)%NIVEIS.length;store.set('dificuldade',nivel);telaDif()};
$('bcirc').onclick=()=>abreCircuitos();

/* ---------- Prova ---------- */
/* a tabela é fixada na largada: mudar a dificuldade depois não altera a corrida */
function preparaProva(){prova=null;if(!naCampanha()||vivo||duelo||faltam(circuitoDe(STAGES[cur])))return;const l=rivais(STAGES[cur],M),t=l[0].t;prova={s:STAGES[cur],m:M,l,n:nivel,sp:[...REFS[STAGES[cur].id].slice(0,3).map(f=>t*f),t]}}
function fimProva(t){const p=prova,eu={nome:conta.nome,carro:p.m,t:mil(t)},l=[...p.l,eu].sort((a,b)=>a.t-b.t||(a===eu?1:-1)),pos=l.indexOf(eu)+1,el=$('rank'),c=circuitoDe(p.s),prox=CIRCUITOS[CIRCUITOS.indexOf(c)+1];
 let tx=pos===1?'1º lugar.':`${pos}º lugar. Faltou ${(eu.t-p.l[0].t).toFixed(2).replace('.',',')} s para vencer.`;
 if(pos===1&&!auto){const novo=vencidos[p.s.id]==null,fechado=prox&&faltam(prox)>0;if(novo||p.n>vencidos[p.s.id]){vencidos[p.s.id]=p.n;guardaCircuitos();enviaCircuitos()}
  if(novo)tx=`1º lugar. Você ganhou o ${premioDe(p.s).name}!`+(fechado&&!faltam(prox)?` Circuito aberto: ${prox.longo}.`:'')}
 $('fd').textContent=tx;$('fd').classList.toggle('ganhou',pos===1);el.st=p.s;el.vez=(el.vez||0)+1;el.hidden=false;el.innerHTML=`<h4>Classificação, nível ${NIVEIS[p.n][0].toLowerCase()}</h4>${tabelaRivais(l,eu)}`}

/* ---------- Conta ----------
   As vitórias ficam neste aparelho e na conta; juntar os dois lados nunca tira um veículo */
const guardaCircuitos=()=>{if(conta)store.set('circuitos.'+conta.uid,vencidos)};
function carregaCircuitos(){const v=conta&&store.get('circuitos.'+conta.uid);vencidos={};if(v)for(const c of CIRCUITOS)for(const i of c.trechos)if(v[i]>=0)vencidos[i]=clamp(v[i]|0,0,2)}
let noBanco={};
async function enviaCircuitos(){const c=conta,v=vencidos,N=noBanco;if(!c)return;const K=Object.keys(v).filter(i=>!(N[i]>=v[i])),q={...v};if(!K.length)return;
 try{await banco(':commit',{writes:[{update:{name:`${NUVEM.raiz}/circuitos/${c.uid}`,fields:{v:{mapValue:{fields:Object.fromEntries(K.map(i=>[i,{integerValue:String(q[i])}]))}}}},updateMask:{fieldPaths:K.map(i=>'v.'+i)}}]});for(const i of K)N[i]=q[i]}catch{}}
async function sincronizaCircuitos(){const c=conta;if(!c)return;let d;try{d=await banco('/circuitos/'+c.uid,undefined,'GET')}catch(x){if(x.http!==404)return}if(conta!==c)return;
 const f=d?.fields?.v?.mapValue?.fields||{};let mudou=false;noBanco={};for(const k of CIRCUITOS)for(const i of k.trechos){const n=f[i]?clamp(+f[i].integerValue|0,0,2):-1;if(n>=0)noBanco[i]=n;if(n>(vencidos[i]??-1)){vencidos[i]=n;mudou=true}}
 guardaCircuitos();await enviaCircuitos();if(mudou&&conta===c&&mode==='menu'&&passo()>=0&&!vivo)desenha()}
