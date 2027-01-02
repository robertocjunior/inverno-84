'use strict';
/* ---------- Números do piloto ----------
   Distância, tempo, corridas e afins de quem tem conta. tot é o que já está na conta; novo é o que falta subir.
   O banco soma o que chega, então jogar em dois aparelhos não apaga nada. O tutorial não conta. */
const SOMAS=['metros','segundos','largadas','corridas','batidas','vitorias'],semNumeros=()=>({tot:{carros:{}},novo:{carros:{}}});
let numeros=semNumeros(),subindo=null,ultimaBatida=0;
function conta1(){return!!conta&&!aula&&!auto&&!depura&&!testada}
const chaveN=()=>'numeros.'+conta.uid,guardaNumeros=()=>{if(conta)store.set(chaveN(),numeros)};
function carregaNumeros(){const s=conta&&store.get(chaveN());numeros=semNumeros();if(s)for(const k of['tot','novo'])numeros[k]={...s[k],carros:{...s[k]?.carros}}}
const somaN=(k,v=1)=>{numeros.novo[k]=(numeros.novo[k]||0)+v};
const totalDe=k=>(numeros.tot[k]||0)+(numeros.novo[k]||0);
/* chamadas pela corrida */
function contaPasso(dt){if(!conta1())return;somaN('metros',Math.hypot(C.vx,C.vz)*dt);somaN('segundos',dt);const v=C.vf*3.6;if(v>(numeros.novo.vel||0))numeros.novo.vel=v}
function contaLargada(){if(!conta1())return;store.set('ultimo.'+conta.uid,{c:M.id,e:E.id});somaN('largadas');numeros.novo.carros[M.id]=(numeros.novo.carros[M.id]||0)+1;guardaNumeros()}
function contaBatida(){if(mode!=='run'||!conta1()||relogio()-ultimaBatida<1000)return;ultimaBatida=relogio();somaN('batidas')}
function contaChegada(){if(!conta1())return;somaN('corridas');guardaNumeros();enviaNumeros()}
function contaVitoria(){if(!conta1())return;somaN('vitorias');guardaNumeros();enviaNumeros()}
/* só inteiros sobem; a sobra fica para a próxima */
function enviaNumeros(){if(!conta||subindo)return subindo;const c=conta,n=numeros.novo,v={},T=[],N=numeros;
 for(const k of SOMAS){const q=Math.min(Math.floor(n[k]||0),1e6);if(q>0){v[k]=q;T.push({fieldPath:k,increment:{integerValue:String(q)}})}}
 const cr={...n.carros};for(const k in cr)T.push({fieldPath:'carros.'+k,increment:{integerValue:String(cr[k])}});if(!T.length)return null;
 const vel=Math.round(n.vel||0);if(vel>0)T.push({fieldPath:'vel',maximum:{integerValue:String(Math.min(vel,400))}});
 return subindo=(async()=>{try{await banco(':commit',{writes:[{update:{name:`${NUVEM.raiz}/numeros/${c.uid}`,fields:{}},updateMask:{fieldPaths:[]},updateTransforms:T}]});if(numeros!==N)return;
  for(const k in v){n[k]-=v[k];N.tot[k]=(N.tot[k]||0)+v[k]}for(const k in cr){if(!(n.carros[k]-=cr[k]))delete n.carros[k];N.tot.carros[k]=(N.tot.carros[k]||0)+cr[k]}N.tot.vel=Math.max(N.tot.vel||0,vel);guardaNumeros()}catch{}finally{subindo=null}})()}
async function sincronizaNumeros(){const c=conta,N=numeros;if(!c)return;await enviaNumeros();const d=await banco('/numeros/'+c.uid,undefined,'GET').catch(()=>null);if(numeros!==N||subindo||!d?.fields)return;
 const i=f=>+(f?.integerValue??f?.doubleValue??0),t={carros:{}};for(const k of[...SOMAS,'vel'])t[k]=i(d.fields[k]);const m=d.fields.carros?.mapValue?.fields||{};for(const k in m)t.carros[k]=i(m[k]);N.tot=t;guardaNumeros();if(noPiloto())telaNumeros()}
addEventListener('pagehide',guardaNumeros);document.addEventListener('visibilitychange',()=>{if(document.hidden)guardaNumeros()});

/* ---------- Carro ao lado do piloto ----------
   O da última corrida neste aparelho; sem nenhuma ainda, um sorteado. */
let carroPiloto=null;
function escolheCarroPiloto(){const u=conta&&store.get('ultimo.'+conta.uid),s=L=>L[Math.random()*L.length|0];const m=CARS.find(c=>c.id===u?.c);carroPiloto=malhas(m||s(CARS),m&&TEAMS.find(e=>e.id===u.e)||(m?TEAMS[0]:s(TEAMS)))}

/* ---------- Tela ---------- */
const inteiro=v=>Math.floor(v).toLocaleString('pt-BR');
const duracao=s=>s<60?`${Math.floor(s)} s`:s<3600?`${Math.floor(s/60)} min`:`${inteiro(s/3600)} h ${Math.floor(s%3600/60)} min`;
function telaNumeros(){const B=STAGES.map(s=>({s,b:melhor(s)})).filter(x=>x.b),m=B.reduce((a,x)=>{const v=x.s.len/x.b.t*3.6;return!a||v>a.v?{...x,v}:a},null);
 const cr={};for(const k of['tot','novo'])for(const i in numeros[k].carros)cr[i]=(cr[i]||0)+numeros[k].carros[i];const fav=Object.keys(cr).sort((a,b)=>cr[b]-cr[a])[0],nome=CARS.find(c=>c.id===fav)?.name;
 const d=totalDe('metros')/1000,vel=Math.max(numeros.tot.vel||0,numeros.novo.vel||0);
 const L=[['Distância',(d<100?d.toFixed(1).replace('.',','):inteiro(d))+' km'],['Tempo de corrida',duracao(totalDe('segundos'))],['Corridas concluídas',`${inteiro(totalDe('corridas'))} de ${inteiro(totalDe('largadas'))}`],['Trechos concluídos',`${B.length} de ${STAGES.length}`],
  ['Velocidade máxima',vel?Math.round(vel)+' km/h':'Nenhuma'],['Duelos vencidos',inteiro(duelos.filter(x=>x.de===conta?.uid).length+totalDe('vitorias'))],['Veículo favorito',nome||'Nenhum'],['Batidas',inteiro(totalDe('batidas'))]];
 $('pnum').innerHTML=`<div class="pmelhor"><h3>Melhor volta</h3>${m?`<strong>${fmt(m.b.t)}</strong><p><b>${esc(m.s.name)}</b><span>${esc(m.b.c.name)}, média de ${Math.round(m.v)} km/h</span></p>`:'<p><span>Termine uma corrida para ela aparecer aqui.</span></p>'}</div><dl>${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`}
carregaNumeros();
