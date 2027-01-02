'use strict';
/* ---------- Circuitos: tela ----------
   Uma aba por circuito e os trechos em lista, na ordem em que abrem. */
function telaRota(){const s=STAGES[cur],atual=proximoTrecho(),C0=circuitoDe(s);
 $('rcirc').innerHTML=CIRCUITOS.map((c,i)=>`<button class="alt" data-c="${i}" aria-pressed="${c===C0}">${c.nome}<small>${c.trechos.filter(i=>vencidos[i]!=null).length} de ${c.trechos.length}</small></button>`).join('');
 $('rlista').innerHTML=trechosDe(C0).map((e,i)=>{const f=vencidos[e.id]!=null,a=aberta(e);return`<li class="${f?'feito':a?'aberto':'preso'}"><button data-s="${e.id}" aria-pressed="${e===s}" aria-label="${e.name}, ${f?'vencido':a?'aberto':'fechado'}"><i>${i+1}</i><b>${e.name}</b><span>${f?'Ganhou':'Vale'} ${premioDe(e).name}</span></button></li>`}).join('');
 fichaRota(s)}
function fichaRota(s){const f=vencidos[s.id],a=aberta(s),p=premioDe(s);
 $('rcard').innerHTML=`<h3>${s.name}${selosTrecho(s)}</h3><p>${s.sub}. ${s.piso}, ${km(s)}</p><div class="premio">${f!=null?`<span>Vencido no ${NIVEIS[f][0].toLowerCase()}. Você ganhou o <b>${p.name}</b></span>`:a?`<span>Chegue em 1º e ganhe o <b>${p.name}</b></span>`:`<span>Abre depois de <b>${ROTA[naRota(s)-1].name}</b>. Prêmio: ${p.name}</span>`}</div><div class="rank"><h4>Rivais: ${esc(M.name)}, ${NIVEIS[nivel][0].toLowerCase()}</h4>${tabelaRivais(rivais(s,M))}</div>`;
 $('rok').textContent=a?'Escolher veículo':'Ir ao trecho aberto'}
function escolheRota(s){cur=STAGES.indexOf(s);telaRota();foco()}
function andaRota(v){escolheRota(ROTA[clamp(naRota(STAGES[cur])+v,0,ROTA.length-1)])}
/* ao trocar de circuito, cai no trecho aberto dele ou no primeiro */
function irAoCircuito(i){const L=trechosDe(CIRCUITOS[i]);escolheRota(L.find(s=>s===proximoTrecho())||L[0])}
function andaCircuito(v){irAoCircuito((CIRCUITOS.indexOf(circuitoDe(STAGES[cur]))+v+CIRCUITOS.length)%CIRCUITOS.length)}
$('rcirc').onclick=e=>{const b=e.target.closest('button');if(b)irAoCircuito(+b.dataset.c)};
/* primeiro clique mostra, o segundo avança */
$('rlista').onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=STAGES.find(s=>s.id===b.dataset.s);audio();s===STAGES[cur]?avancaRota():escolheRota(s)};
function avancaRota(){audio();const s=STAGES[cur];if(aberta(s))return abre('carro');escolheRota(proximoTrecho()||ROTA[0])}
$('rok').onclick=avancaRota;

/* ---------- Veículo novo ---------- */
let premio=null,premioEm=0;
/* chamado na chegada: mostra a classificação por um instante e abre o prêmio sozinho */
function esperaPremio(s){premio={s,antes:[M,E]};document.body.classList.add('premiado');premioEm=setTimeout(abrePremio,4500);setTimeout(()=>{if(premio&&mode==='end')$('bpremio').focus()},50)}
function limpaPremio(){clearTimeout(premioEm);premio=null;document.body.classList.remove('premiado')}
const fecham=()=>{const p=$('portao');p.className='on';p.offsetWidth;p.className='on fecha';blip(70,.3,.35,'sawtooth');setTimeout(()=>blip(48,.35,.5,'sawtooth'),360)};
const abrem=()=>{$('portao').className='on abre';for(const[i,f]of[523,659,784,1047].entries())setTimeout(()=>blip(f,i===3?.9:.3,.18,'triangle'),300+i*110);setTimeout(()=>{$('portao').className=''},900)};
function abrePremio(){const p=premio;if(!p||p.foi||mode!=='end')return;p.foi=true;clearTimeout(premioEm);fecham();
 setTimeout(()=>{if(premio!==p)return $('portao').className='';document.body.classList.remove('premiado');const m=premioDe(p.s);dano=null;setCar(m,TEAMS[0]);tela='premio';gar=true;clearFx();place(PRE+24);cam.g=-1.1;cam.zo=1;cam.ox=cam.oy=0;
  $('pnome2').textContent=m.name;$('psub2').textContent=m.sub;$('pselos').innerHTML='<span class="selos">'+doCarro(m).map(t=>selo(t)).join('')+'</span>';$('pstats').innerHTML=barras(m).map(([n,v])=>`<div>${n}<i><u style="width:${clamp(v,.08,1)*100}%"></u></i></div>`).join('');
  show('menu');const e=$('premio');e.classList.remove('vai');setTimeout(()=>{if(premio!==p)return $('portao').className='';abrem();e.classList.add('vai');confete();foco()},420)},480)}
function confete(){const e=$('papel');e.innerHTML=Array.from({length:70},()=>`<i style="left:${Math.random()*100}%;background:${['#ff4b38','#f2e3c2','#2f7fd0','#ffd27a'][Math.random()*4|0]};--x:${(Math.random()-.5)*260}px;--r:${Math.random()*1400-700}deg;animation-duration:${2.2+Math.random()*2.2}s;animation-delay:${.4+Math.random()*.9}s"></i>`).join('');setTimeout(()=>{e.innerHTML=''},6200)}
/* volta aos circuitos com o veículo de antes, já no próximo trecho */
function saiPremio(){const p=premio;if(!p)return abreCircuitos();$('papel').innerHTML='';$('portao').className='';setCar(...p.antes);abreCircuitos()}
$('bpremio').onclick=abrePremio;$('psegue').onclick=saiPremio;
