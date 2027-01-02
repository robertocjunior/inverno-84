'use strict';
/* ---------- Mapa da rota ----------
   Os 19 trechos em sequência sobre o mapa. Posições em longitude e latitude; algumas foram afastadas para caber o nome.
   Lado do nome: d direita, e esquerda, c em cima, b embaixo. */
const LUGAR={cacau:[-39.62,-19.42,'d'],juparana:[-40.1,-19.18,'c'],regencia:[-39.93,-19.78,'b'],colatina:[-40.63,-19.52,'e'],
 sooretama:[-40.5,-21.5,'d'],bacabal:[-43,-2.5,'d'],sweetlamb:[-3.7,52.5,'e'],transamazonica:[-62,-7,'e'],
 vargasen:[12.9,60.5,'e'],sestriere:[12.5,48,'d'],rovaniemi:[25.7,66.5,'d'],turini:[4.5,43,'e'],
 fafe:[-8.2,41.4,'b'],elatia:[22.9,38.6,'d'],ouninpohja:[25.2,61.9,'c'],calvi:[8.8,42.5,'b'],
 tenere:[10,18,'b'],atacama:[-70.3,-28.5,'b'],uyuni:[-67,-19,'c']};
const ponto=s=>{const[lo,la]=LUGAR[s.id];return[lo*100,-100*180/Math.PI*Math.log(Math.tan(Math.PI/4+la*Math.PI/360))]};
const PONTOS=ROTA.map(ponto);
/* arco entre dois trechos vizinhos da fila; u desenha só o começo dele */
const arco=(i,u=1)=>{const[a,b]=[PONTOS[i],PONTOS[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],m=[(a[0]+b[0])/2+dy*.18,(a[1]+b[1])/2-dx*.18*Math.sign(dx||1)],l=(p,q)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)],c=l(a,m);return`M${a}Q${c} ${l(c,l(m,b))}`};
let vista=null,alvoV=null,vistaC=0,novaRota=null,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
{const[t,f,e]=$('rg').querySelectorAll(':scope>path');t.setAttribute('d',MAPA_TERRA);f.setAttribute('d',MAPA_FRONTEIRAS);e.setAttribute('d',MAPA_ES)}
/* enquadra os pontos no espaço livre entre o topo, a ficha e os botões */
function enquadraRota(P){const W=innerWidth,H=innerHeight,c=$('rcard').getBoundingClientRect(),x0=TOQUE?30:W*.05+40,x1=(c.width?c.left:W)-40,y0=TOQUE?104:H*.24,y1=H-(TOQUE?40:H*.17);
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),e=Math.min(...ys),f=Math.max(...ys),k=Math.min((x1-x0)*.72/Math.max(b-a,60),(y1-y0)*.82/Math.max(f-e,45));
 return{k,x:(x0+x1)/2-k*(a+b)/2,y:(y0+y1)/2-k*(e+f)/2}}
function poeVista(v){vista=v;$('rg').setAttribute('transform',`translate(${v.x.toFixed(2)} ${v.y.toFixed(2)}) scale(${v.k})`);$('rmar').classList.toggle('perto',v.k>1.2);
 for(const b of $('rnos').children){const[x,y]=PONTOS[b.dataset.i],p=`translate(${(v.x+v.k*x).toFixed(1)}px,${(v.y+v.k*y).toFixed(1)}px)`;b.style.setProperty('--p',p);b.style.transform=p}}
/* a escala muda em proporção, então a viagem entre regiões parece um voo */
let viagem=0;
function voa(d,ms=900,fim){const a=vista,n=++viagem,W=innerWidth/2,H=innerHeight/2;if(!a||calmo||!ms){poeVista(d);fim?.();return}
 const ca=[(W-a.x)/a.k,(H-a.y)/a.k],cb=[(W-d.x)/d.k,(H-d.y)/d.k],longe=Math.hypot(cb[0]-ca[0],cb[1]-ca[1]),meio=Math.min(a.k,d.k,innerWidth/Math.max(longe*1.5,1)),t0=performance.now();
 const q=t=>{if(n!==viagem||tela!=='rota')return;const u=clamp((t-t0)/ms,0,1),e=u*u*(3-2*u),base=Math.log(a.k)+(Math.log(d.k)-Math.log(a.k))*e,alto=Math.min(0,Math.log(meio)-(Math.log(a.k)+Math.log(d.k))/2),k=Math.exp(base+alto*Math.sin(Math.PI*e)),x=mix(ca[0],cb[0],e),y=mix(ca[1],cb[1],e);
  poeVista(u===1?d:{k,x:W-k*x,y:H-k*y});u<1?requestAnimationFrame(q):fim?.()};requestAnimationFrame(q)}

/* ---------- Tela ---------- */
function telaRota(){const s=STAGES[cur],c=circuitoDe(s);desenhaRota();vistaC=CIRCUITOS.indexOf(c);const alvo=enquadraRota(trechosDe(c).map(ponto)),v=novaRota;novaRota=null;
 if(v){comemora(v,alvo);return}poeVista(enquadraRota(PONTOS));voa(alvo,1100)}
function desenhaRota(){const s=STAGES[cur],atual=proximoTrecho(),C0=circuitoDe(s);
 $('rcirc').innerHTML=CIRCUITOS.map((c,i)=>`<button class="alt" data-c="${i}" aria-pressed="${c===C0}">${c.nome}<small>${c.trechos.filter(i=>vencidos[i]!=null).length} de ${c.trechos.length}</small></button>`).join('');
 $('rlin').innerHTML=ROTA.slice(0,-1).map((a,i)=>{const d=arco(i),f=vencidos[a.id]!=null;const g=circuitoDe(a)===C0||circuitoDe(ROTA[i+1])===C0?'':' longe';return`<path class="base${g}" d="${d}"/><path class="${f?'feita':'falta'}${g}" data-l="${i}" d="${d}"/>`}).join('');
 $('rnos').innerHTML=ROTA.map((e,i)=>{const c=circuitoDe(e),f=vencidos[e.id]!=null,a=aberta(e);return`<button class="no ${f?'feito':a?'atual':'preso'}${c===C0?'':' fora'}" data-i="${i}" tabindex="${c===C0?0:-1}" aria-pressed="${e===s}" aria-label="${e.name}${a?'':', fechado'}">${c.trechos.indexOf(e.id)+1}<i></i><span class="${LUGAR[e.id][2]}">${e.name}</span></button>`}).join('');
 if(vista)poeVista(vista);fichaRota(s,atual)}
function fichaRota(s,atual){const c=circuitoDe(s),f=vencidos[s.id],a=aberta(s),p=premioDe(s);
 $('rcard').innerHTML=`<h3>${s.name}${selosTrecho(s)}</h3><p>${s.sub}. ${s.piso}, ${km(s)}</p><div class="premio">${f!=null?`<span>Vencido no ${NIVEIS[f][0].toLowerCase()}. Você ganhou o <b>${p.name}</b></span>`:a?`<span>Chegue em 1º e ganhe o <b>${p.name}</b></span>`:`<span>Abre depois de <b>${ROTA[naRota(s)-1].name}</b>. Prêmio: ${p.name}</span>`}</div><div class="rank"><h4>Rivais: ${esc(M.name)}, ${NIVEIS[nivel][0].toLowerCase()}</h4>${tabelaRivais(rivais(s,M))}</div>`;
 $('rok').textContent=a?'Escolher veículo':'Ir ao trecho aberto'}
function escolheRota(s,ms=900){const antes=circuitoDe(STAGES[cur]),c=circuitoDe(s);cur=STAGES.indexOf(s);desenhaRota();vistaC=CIRCUITOS.indexOf(c);if(c!==antes)voa(enquadraRota(trechosDe(c).map(ponto)),ms)}
function andaRota(v){escolheRota(ROTA[clamp(naRota(STAGES[cur])+v,0,ROTA.length-1)]);foco()}
/* ao trocar de circuito, cai no trecho aberto dele ou no primeiro */
function irAoCircuito(i){const L=trechosDe(CIRCUITOS[i]);escolheRota(L.find(s=>s===proximoTrecho())||L[0])}
function andaCircuito(v){irAoCircuito((vistaC+v+CIRCUITOS.length)%CIRCUITOS.length);foco()}
$('rcirc').onclick=e=>{const b=e.target.closest('button');if(b)irAoCircuito(+b.dataset.c)};
/* primeiro clique mostra, o segundo avança */
$('rnos').onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=ROTA[b.dataset.i];audio();s===STAGES[cur]?avancaRota():escolheRota(s)};
function avancaRota(){audio();const s=STAGES[cur];if(aberta(s))return abre('carro');escolheRota(proximoTrecho()||ROTA[0]);foco()}
$('rok').onclick=avancaRota;
addEventListener('resize',()=>{if(mode==='menu'&&tela==='rota'){viagem++;poeVista(enquadraRota(trechosDe(CIRCUITOS[vistaC]).map(ponto)))}});
/* depois do prêmio: a linha corre do trecho vencido até o próximo, que se abre */
function comemora(v,alvo){const i=naRota(v),L=document.querySelector(`#rlin [data-l="${i}"]`),de=enquadraRota(trechosDe(circuitoDe(v)).map(ponto));poeVista(de);if(!L||calmo){voa(alvo);return}
 const n=$('rnos').children[i+1],cl=n.className,muda=circuitoDe(v)!==circuitoDe(ROTA[i+1]),T0=performance.now(),ms=muda?1700:1000,id=viagem+1;n.className=cl.replace('atual','preso');
 L.setAttribute('d',arco(i,0));
 const abreNo=()=>{if(tela!=='rota'||!n.isConnected)return;n.className=cl+' abriu';blip(660,.12);setTimeout(()=>blip(990,.35),90)};
 voa(alvo,muda?ms:1);const q=t=>{if(!L.isConnected||tela!=='rota')return;const u=clamp((t-T0)/ms,0,1);L.setAttribute('d',arco(i,u));u<1?requestAnimationFrame(q):abreNo()};requestAnimationFrame(q)}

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
/* volta ao mapa com o veículo de antes e mostra o próximo trecho se abrindo */
function saiPremio(){const p=premio;if(!p)return abreCircuitos();$('papel').innerHTML='';$('portao').className='';setCar(...p.antes);const i=naRota(p.s),n=ROTA[i+1];novaRota=n&&vencidos[n.id]==null?p.s:null;abreCircuitos(novaRota?n:undefined)}
$('bpremio').onclick=abrePremio;$('psegue').onclick=saiPremio;
