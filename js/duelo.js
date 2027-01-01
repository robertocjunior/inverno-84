'use strict';
/* ---------- Duelos ----------
   O adversário corre como fantasma do melhor tempo dele. Vencer um fantasma vale um ponto, uma única vez. */
let duelo=null,duelos=[],duelosEm=0,escoando=Promise.resolve();
const nomeTrecho=id=>STAGES.find(s=>s.id===id)?.name||id;
/* trajeto em texto: diferenças entre amostras de 0,1 s, em centímetros e milésimos de radiano */
function gravaTrajeto(r){const u=[0,0,0,0],o=[];for(const a of r)for(let i=0;i<4;i++){const v=Math.round(a[i]*(i<3?100:1000));o.push((v-u[i]).toString(36));u[i]=v}return o.join()}
function lerTrajeto(g){if(typeof g!=='string')return g;const u=[0,0,0,0],o=[],P=g.split(',');for(let k=0;k+3<P.length;k+=4)o.push(u.map((_,i)=>(u[i]+=parseInt(P[k+i],36))/(i<3?100:1000)));return o.length>9&&u.every(Number.isFinite)?o:null}

async function desafia(st,uid,nome,b){const tx=b.textContent;b.disabled=true;b.textContent='Carregando...';const erra=m=>{b.textContent=m;setTimeout(()=>{if(b.isConnected){b.textContent=tx;b.disabled=false}},2500)};
 try{const d=await puxaFantasma(st,uid,nome);if(!b.isConnected||b.offsetParent===null)return;if(!d)return erra('Sem fantasma ainda');enfrenta(d)}
 catch{erra('Sem conexão')}}
/* null quando o piloto não tem trajeto guardado */
async function puxaFantasma(st,uid,nome){let f;try{f=(await banco(`/trechos/${st}/fantasmas/${uid}`,undefined,'GET')).fields}catch(x){if(x.http===404)return null;throw x}const g=lerTrajeto(f.g.stringValue);if(!g)return null;
  const m=CARS.find(c=>c.id===f.carro.stringValue)||CARS[0],e=TEAMS.find(t=>t.id===f.pintura.stringValue)||TEAMS[0];
  return{st,uid,nome:f.nome.stringValue||nome,m,e,t:+f.t.doubleValue,g}}
function enfrenta(d){cur=STAGES.findIndex(s=>s.id===d.st);duelo={...d,v:malhas(d.m,d.e)};abre('carro')}

/* ---------- Desafiar campeão ----------
   Escolhe o trecho e corre contra o primeiro do ranking. Se o primeiro for o próprio jogador, vale o seguinte. */
let campeao=false;
function abreCampeao(){if(!conta)return abre('conta');audio();campeao=true;abre('mapa');const c=conta;leLideres().then(()=>{if(conta===c&&campeao&&mode==='menu'&&tela==='mapa'){const f=document.activeElement?.closest('#lista');desenha();if(f)foco()}}).catch(()=>{})}
async function desafiaCampeao(){const b=$('ok'),s=STAGES[cur];if(b.disabled)return;const aqui=()=>campeao&&mode==='menu'&&tela==='mapa'&&STAGES[cur]===s;b.disabled=true;b.textContent='Carregando...';
 const erra=m=>{if(!aqui())return;b.textContent=m;setTimeout(()=>{if(aqui()){botaoOk();foco()}},2500)};
 try{const l=(await ranking(s)).filter(d=>d.uid!==conta?.uid);for(const d of l){const f=await puxaFantasma(s.id,d.uid,d.nome);if(!aqui())return;if(f)return enfrenta(f)}erra(l.length?'Sem fantasma ainda':'Ninguém para desafiar aqui')}catch{erra('Sem conexão')}}
/* o que aparece do campeão na lista e ao lado */
const linhaCampeao=s=>{const d=lideres[s.id]?.d;return d?`${esc(d.nome)}, ${fmt(d.t)}`:d===null?'Ninguém correu aqui ainda':s.sub};
const fichaCampeao=s=>{const d=lideres[s.id]?.d;return d?`<p class="contra">${d.uid===conta?.uid?'<b>Você</b> é o campeão. O duelo será contra o próximo do ranking.':`Campeão: <b>${esc(d.nome)}</b><br>${fmt(d.t)}, ${esc(CARS.find(c=>c.id===d.carro)?.name||'')}`}</p>`:''};
/* posição do adversário ao longo do trecho, para medir a diferença em segundos */
function preparaDuelo(){const d=duelo;if(!conta||d.st!==T.st.id)return false;let m=0;d.s=d.g.map(p=>{T.nr(p[0],p[2],near);return m=Math.max(m,near.s)});d.sp=[...T.cps.map(s=>quando(d,s)),d.t];return true}
function quando(d,s){const S=d.s;let a=0,b=S.length-1;if(s>=S[b])return d.t;while(a<b){const m=a+b>>1;S[m]<s?a=m+1:b=m}return a?(a-1+(s-S[a-1])/Math.max(S[a]-S[a-1],.001))*.1:0}
let hudEm=0;
function hudDuelo(gh){const e=$('nome');if(mode!=='run'){if(mode!=='pause')e.hidden=true;return}
 if(Math.abs(time-hudEm)>.1){hudEm=time;const d=time-quando(duelo,C.s);$('best').innerHTML=time<1?esc(duelo.nome):`<span class="${d<0?'good':'bad'}">${d<0?'−':'+'}${Math.abs(d).toFixed(1).replace('.',',')} s</span> ${esc(duelo.nome)}`}
 etiqueta(gh,duelo.nome)}
/* nome flutuando sobre o fantasma */
function etiqueta(gh,nome){const e=$('nome');let on=false;if(gh&&VP){const p=[gh.x,gh.y+2.3,gh.z,1],q=i=>VP[i]*p[0]+VP[4+i]*p[1]+VP[8+i]*p[2]+VP[12+i],w=q(3);if(w>1&&w<220){if(e.textContent!==nome)e.textContent=nome;e.style.transform=`translate(${((q(0)/w*.5+.5)*innerWidth).toFixed(1)}px,${((.5-q(1)/w*.5)*innerHeight).toFixed(1)}px) translate(-50%,-100%)`;on=true}}e.hidden=!on}

/* ---------- Resultado ---------- */
const placar=uid=>[duelos.filter(d=>d.para===uid).length,duelos.filter(d=>d.de===uid).length];
const chave=d=>`${d.trecho}_${d.de}_${d.para}_${Math.trunc(d.alvo*1000)}`;
function fimDuelo(t,nw){if(vivo)return;$('placar').hidden=!duelo;if(!duelo)return;const v=mil(t)<duelo.t,d=Math.abs(duelo.t-mil(t)).toFixed(2).replace('.',',');
 $('fd').textContent=(v?`Você venceu ${duelo.nome} por ${d} s.`:`${duelo.nome} venceu por ${d} s.`)+(nw?' E é o seu novo recorde.':'');$('placar').textContent='';
 if(v&&!auto){const c=conta,k='vitorias.'+c.uid,n={trecho:duelo.st,de:c.uid,deNome:c.nome,para:duelo.uid,paraNome:duelo.nome,carro:M.id,t:mil(t),alvo:duelo.t};
  duelo.ja=duelos.some(x=>chave(x)===chave(n));if(!duelo.ja)store.set(k,[...(store.get(k)||[]),n])}}
async function fechaDuelo(){const d=duelo,el=$('placar');const r=await escoa();if(duelo!==d||mode!=='end')return;const[a,b]=placar(d.uid);
 el.innerHTML=`Placar: ${esc(conta.nome)} <b>${a} x ${b}</b> ${esc(d.nome)}`+(r==='recusada'?`<br>${esc(d.nome)} mudou o tempo durante o duelo. Desafie de novo para valer o ponto.`:r==='guardada'?'<br>Sem conexão. A vitória será enviada depois.':d.ja?'<br>Você já tinha vencido este tempo. O placar não muda.':'')}
/* vitórias ficam guardadas até o banco aceitar; recusada quer dizer que o fantasma já era outro */
function escoa(){return escoando=escoando.then(async()=>{const c=conta;if(!c)return;const k='vitorias.'+c.uid;let r='';for(const d of store.get(k)||[]){
  try{await banco(':commit',{writes:[{update:{name:`${NUVEM.raiz}/duelos/${chave(d)}`,fields:{de:txt(d.de),deNome:txt(d.deNome),para:txt(d.para),paraNome:txt(d.paraNome),trecho:txt(d.trecho),carro:txt(d.carro),t:num(d.t),alvo:num(d.alvo)}},updateTransforms:[{fieldPath:'em',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]});if(conta===c)duelos.push({...d,em:Date.now()})}
  catch(x){if(![400,403,409].includes(x.http)){r='guardada';break}if(x.http===403)r='recusada'}
  store.set(k,(store.get(k)||[]).filter(e=>chave(e)!==chave(d)))}return r}).catch(()=>'guardada')}
async function leDuelos(){if(!conta)return;const c=conta,L=await Promise.all(['de','para'].map(f=>banco(':runQuery',{structuredQuery:{from:[{collectionId:'duelos'}],where:{fieldFilter:{field:{fieldPath:f},op:'EQUAL',value:txt(c.uid)}},limit:300}})));if(conta!==c)return;
 duelos=L.flat().filter(x=>x.document).map(({document:{fields:f}})=>({de:f.de.stringValue,deNome:f.deNome.stringValue,para:f.para.stringValue,paraNome:f.paraNome.stringValue,trecho:f.trecho.stringValue,carro:f.carro.stringValue,t:+f.t.doubleValue,alvo:+f.alvo.doubleValue,em:Date.parse(f.em.timestampValue)}));duelosEm=Date.now()}
/* quem me venceu e ainda está na frente, do mais recente ao mais antigo; um por adversário e trecho */
function pendentes(){const v=new Set;return duelos.filter(d=>d.para===conta.uid).sort((a,b)=>b.em-a.em).filter(d=>{const k=d.de+d.trecho;if(v.has(k))return false;v.add(k);return!(nuvem[d.trecho]<d.t)&&!duelos.some(m=>m.para===d.de&&m.trecho===d.trecho&&m.em>d.em)})}
function telaDuelos(busca){if(!conta)return abre('conta');const P=pendentes(),N={};for(const d of duelos)d.de===conta.uid?N[d.para]=d.paraNome:N[d.de]=d.deNome;
 $('ldu').innerHTML=(P.length?`<div><h3>Revanches</h3><ul>${P.map((d,i)=>`<li><span>${esc(d.deNome)} bateu seu tempo em ${esc(nomeTrecho(d.trecho))} com ${fmt(d.t)}</span><button data-rev="${i}">Revanche</button></li>`).join('')}</ul></div>`:'')
  +`<div><h3>Placar contra fantasmas</h3>${Object.keys(N).length?`<ul>${Object.entries(N).map(([u,n])=>{const[a,b]=placar(u);return`<li><span>${esc(conta.nome)} contra ${esc(n)}</span><em>${a} x ${b}</em></li>`}).join('')}</ul>`:'<p class="lead">Nenhum duelo ainda.</p>'}</div>`;
 for(const b of document.querySelectorAll('[data-rev]')){const d=P[b.dataset.rev];b.onclick=()=>desafia(d.trecho,d.de,d.deNome,b)}
 if(busca&&Date.now()-duelosEm>30000)leDuelos().then(()=>{if(mode==='menu'&&tela==='duelos')telaDuelos()},()=>{})}
for(const i of['rmapa','rank'])$(i).onclick=e=>{const b=e.target.closest('[data-rival]'),s=$(i).st,d=b&&ranks[s.id]?.l[b.dataset.rival];if(d)desafia(s.id,d.uid,d.nome,b)};
