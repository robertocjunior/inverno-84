'use strict';
/* ---------- Duelo ao vivo ----------
   O Firestore só entrega o convite e os endereços de cada lado. Depois disso os dois navegadores conversam direto,
   por WebRTC (UDP): um canal confiável para escolhas e resultado, outro sem reenvio para a posição do carro.
   Cada um simula o próprio carro; o do adversário aparece como fantasma, sem colisão. */
const GELO={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]};
const T_VETO=20,T_CARRO=45,T_CONVITE=45;
let vivo=null,envio=null,chegou=null,conectando=false,online=null,onlineEm=-1e9,presenteEm=-1e9,presenteLivre=null,desvio=0,barrado=false,rondando=false;
const relogio=()=>performance.now(),pausaMs=ms=>new Promise(r=>setTimeout(r,ms));
const disponivel=()=>!vivo&&!aula&&!conectando&&!depura;
const idade=f=>(Date.now()+desvio-Date.parse(f.em.timestampValue))/1000;
const seca=v=>Number.isFinite(v)&&Math.abs(v)<1e6;

/* ---------- Aviso no canto ---------- */
let popEm=0;
function pop(txt,botoes=[],ms=0){const e=$('pop');clearTimeout(popEm);e.hidden=!txt;if(!txt)return;e.innerHTML=`<p>${txt}</p>${botoes.length?'<div></div>':''}`;
 for(const[n,c,f]of botoes){const b=document.createElement('button');b.textContent=n;b.className=c;b.onclick=f;e.lastChild.append(b)}if(ms)popEm=setTimeout(()=>e.hidden=true,ms)}

/* ---------- Presença e convites ---------- */
async function marcaPresenca(){const c=conta,t0=Date.now();presenteEm=relogio();presenteLivre=disponivel();
 const r=await banco(':commit',{writes:[{update:{name:`${NUVEM.raiz}/presenca/${c.uid}`,fields:{nome:txt(c.nome),livre:{booleanValue:presenteLivre}}},updateTransforms:[{fieldPath:'em',setToServerValue:'REQUEST_TIME'}]}]});
 desvio=Date.parse(r.commitTime)-(t0+Date.now())/2}
async function leConvites(){const c=conta,r=await banco(':runQuery',{structuredQuery:{from:[{collectionId:'convites'}],where:{fieldFilter:{field:{fieldPath:'para'},op:'EQUAL',value:txt(c.uid)}},limit:5}});
 if(conta!==c||vivo||conectando)return;const f=r.map(x=>x.document?.fields).filter(f=>f&&f.estado.stringValue==='espera'&&idade(f)<T_CONVITE)[0];
 if(!f){if(chegou){chegou=null;pop()}return}
 const de=f.de.stringValue,em=f.em.timestampValue;if(chegou?.em===em)return;
 chegou={de,em,nome:f.deNome.stringValue,oferta:f.oferta.stringValue};blip(660,.2);setTimeout(()=>blip(990,.3),160);
 pop(`<b>${esc(chegou.nome)}</b> convidou você para um <b>${nomeFormato(leFormato(chegou.oferta))}</b>.<small class="so-pad">View aceita, Y recusa no menu</small>`,[['Aceitar','go',aceita],['Recusar','alt',recusa]])}
async function leOnline(){onlineEm=relogio();const c=conta,r=await banco(':runQuery',{structuredQuery:{from:[{collectionId:'presenca'}],where:{fieldFilter:{field:{fieldPath:'em'},op:'GREATER_THAN',value:{timestampValue:new Date(Date.now()+desvio-100000).toISOString()}}},orderBy:[{field:{fieldPath:'em'},direction:'DESCENDING'}],limit:30}});
 if(conta!==c)return;online=r.filter(x=>x.document).map(({document:d})=>({uid:d.name.split('/').pop(),nome:d.fields.nome.stringValue,livre:d.fields.livre.booleanValue})).filter(p=>p.uid!==c.uid);telaOnline()}
/* só com a aba visível, para poupar a cota grátis do banco */
async function ronda(){if(!conta){if(chegou||envio){chegou=envio=null;pop()}online=null;return}if(document.hidden||barrado)return;
 if(relogio()-presenteEm>45000||presenteLivre!==disponivel())await marcaPresenca();
 if(disponivel())await leConvites();if(mode==='menu'&&tela==='duelos'&&relogio()-onlineEm>7000)await leOnline()}
function rodaRonda(){if(rondando)return;rondando=true;ronda().catch(async x=>{if(x.http===403){if(mode!=='menu'||vivo||conectando)return;const p=conta&&await lePunicao();if(p)return expulsa(p);barrado=true;telaOnline('O duelo ao vivo ainda não foi liberado no servidor.')}else telaOnline('Sem conexão.')}).finally(()=>rondando=false)}
setInterval(rodaRonda,5000);
function abreOnline(){barrado=false;onlineEm=-1e9;telaOnline();rodaRonda()}
/* quem estava com o foco continua com ele */
function telaOnline(erro){if(depura)erro='Desligue o modo debug para duelar ao vivo.';const f=document.activeElement?.dataset.conv,foi=f!=null&&document.activeElement.closest('#online')&&'online',quem=foi&&document.activeElement.dataset.uid;
 const h='<div><h3>Jogadores online</h3>'+(erro?`<p class="lead">${erro}</p>`:!online?'<p class="lead">Procurando...</p>':!online.length?'<p class="lead">Ninguém online agora.</p>':`<ul>${online.map((p,i)=>`<li><span>${esc(p.nome)}</span><button data-conv="${i}" data-uid="${esc(p.uid)}"${p.livre&&!envio?'':' disabled'}>${p.livre?'Convidar':'Ocupado'}</button></li>`).join('')}</ul>`)+'</div>';$('online').innerHTML=h;
 if(foi){const b=[...$(foi).querySelectorAll('[data-uid]')].find(b=>b.dataset.uid===quem&&!b.disabled);b?b.focus({preventScroll:true}):foco()}}
$('online').onclick=e=>{const b=e.target.closest('[data-conv]'),p=b&&online?.[b.dataset.conv];if(p)convida(p.uid,p.nome)};

/* ---------- Conexão direta ---------- */
function novaLiga(){const pc=new RTCPeerConnection(GELO),l={pc,fila:[],ctl:pc.createDataChannel('ctl',{negotiated:true,id:0}),pos:pc.createDataChannel('pos',{negotiated:true,id:1,ordered:false,maxRetransmits:0})};l.pos.binaryType='arraybuffer';
 l.ctl.onmessage=e=>vivo?.l===l?ouve(e.data):l.fila.push(e.data);l.pos.onmessage=e=>{if(vivo?.l===l)recebePos(e.data)};l.ctl.onclose=()=>{if(vivo?.l===l)queda()};return l}
/* espera os endereços possíveis e manda tudo de uma vez */
const junta=pc=>Promise.race([pausaMs(3000),new Promise(r=>{const f=()=>pc.iceGatheringState==='complete'&&r();pc.addEventListener('icegatheringstatechange',f);f()})]);
async function canaisAbertos(l,ms){const ate=relogio()+ms;while(l.ctl.readyState!=='open'||l.pos.readyState!=='open'){if(relogio()>ate||l.pc.connectionState==='failed')throw Error('LIGA');await pausaMs(100)}}
const SEM_LIGA='Não deu para conectar direto. A rede de um dos dois bloqueia esse tipo de conexão.';
const apagaConvite=()=>conta&&banco('/convites/'+conta.uid,undefined,'DELETE').catch(()=>{});
async function convida(uid,nome){if(!disponivel()||envio)return;audio();const e=envio={uid,nome},c=conta;telaOnline();let fim='',liga=false;
 pop(`Convidando <b>${esc(nome)}</b> para um ${nomeFormato(formato)}...`,[['Cancelar','alt',()=>{if(envio===e&&!liga){envio=null;pop();telaOnline()}}]]);
 const l=e.l=novaLiga();l.formato=formato;abreTl(l,'convidou',nome);
 try{await l.pc.setLocalDescription();await junta(l.pc);if(envio!==e)return;
  await banco(':commit',{writes:[{update:{name:`${NUVEM.raiz}/convites/${c.uid}`,fields:{de:txt(c.uid),deNome:txt(c.nome),para:txt(uid),oferta:txt(poeFormato(l.pc.localDescription.sdp,l.formato)),resposta:txt(''),estado:txt('espera')}},updateTransforms:[{fieldPath:'em',setToServerValue:'REQUEST_TIME'}]}]});
  const ate=relogio()+T_CONVITE*1000;fim=`<b>${esc(nome)}</b> não respondeu.`;etapaTl(l,'convite');
  while(envio===e&&relogio()<ate){await pausaMs(2000);if(envio!==e)return;const f=(await banco('/convites/'+c.uid,undefined,'GET')).fields,s=f.estado.stringValue;
   if(s==='recusado'){fim=`<b>${esc(nome)}</b> recusou o convite.`;etapaTl(l,'recusado');break}
   if(s==='aceito'){liga=conectando=true;etapaTl(l,'conectando');pop(`Conectando com <b>${esc(nome)}</b>...`);fim=SEM_LIGA;await l.pc.setRemoteDescription({type:'answer',sdp:f.resposta.stringValue});await canaisAbertos(l,15000);if(envio!==e||conta!==c)return;fim='';pop();envio=null;conectando=false;ligouTl(l);comeca(l,true,uid,nome);return}}}
 catch(x){if(!fim||x.http||x.name==='TypeError')fim=x.http===403?'O duelo ao vivo ainda não foi liberado no servidor.':'Sem conexão. Tente de novo.'}
 finally{apagaConvite();if(liga)conectando=false;if(vivo?.l!==l){falhouTl(l,l.tl.etapa==='recusado'?'recusado':liga?'não conectou':envio!==e?'cancelado':l.tl.etapa==='convite'&&!/conexão/i.test(fim)?'sem resposta':'erro');l.pc.close()}if(envio===e){envio=null;if(fim)pop(fim,[],6000)}telaOnline()}}
const responde=(k,estado,resposta)=>banco(':commit',{writes:[{update:{name:`${NUVEM.raiz}/convites/${k.de}`,fields:{estado:txt(estado),resposta:txt(resposta)}},updateMask:{fieldPaths:['estado','resposta']},currentDocument:{exists:true}}]});
function recusa(){const k=chegou;chegou=null;pop();if(k)responde(k,'recusado','').catch(()=>{})}
async function aceita(){const k=chegou,c=conta;if(!k||vivo||conectando)return;audio();chegou=null;envio=null;conectando=true;pop(`Conectando com <b>${esc(k.nome)}</b>...`);const l=novaLiga();abreTl(l,'aceitou',k.nome);let fim='O convite não vale mais.';
 try{await l.pc.setRemoteDescription({type:'offer',sdp:tiraFormato(k.oferta)});await l.pc.setLocalDescription();await junta(l.pc);await responde(k,'aceito',l.pc.localDescription.sdp);etapaTl(l,'conectando');fim=SEM_LIGA;await canaisAbertos(l,20000);if(conta!==c)return;fim='';pop();conectando=false;ligouTl(l);comeca(l,false,k.de,k.nome)}
 catch{pop(fim,[],6000)}finally{conectando=false;if(vivo?.l!==l){falhouTl(l,l.tl.etapa==='conectando'?'não conectou':'convite vencido');l.pc.close()}}}

/* ---------- Partida ---------- */
const fala=m=>{const l=vivo?.l;if(l?.ctl.readyState==='open')l.ctl.send(JSON.stringify(m))};
function comeca(l,host,uid,nome){encerraAula();duelo=null;cala();vivo={l,host,uid,nome,lado:host?1:-1,fase:'inicio',antes:[M,E],rtt:1e9,dif:0,visto:relogio(),pingEm:0,pontos:[0,0],rodada:0,formato:l.formato||1,camp:null,mapas:[],vetos:[],sp:[],S:[],eu:[]};
 document.body.classList.add('vivo');$('pz').textContent='Sair';vivo.tic=setInterval(ticVivo,250);abre('veto');fala({k:'oi',v:VERSAO,r:{...veste}});for(const d of l.fila.splice(0))ouve(d)}
function fechaVivo(aviso){const v=vivo;if(!v)return;fechaRede(v,v.caiu?'caiu':'saí antes');fala({k:'tchau'});vivo=null;podio=null;vendo=false;$('papel').innerHTML='';clearInterval(v.tic);setTimeout(()=>v.l.pc.close(),300);document.body.classList.remove('vivo');$('pz').textContent='Pausa';$('vsai').hidden=true;$('nome').hidden=true;setCar(...v.antes);abre('duelos');if(aviso)pop(aviso,[],6000)}
/* o outro saiu ou a conexão caiu: durante a corrida, dá para terminar o trecho */
function queda(como='conexão'){const v=vivo;if(!v||v.caiu)return;v.caiu=true;v.comoCaiu=como;if(v.rd)v.rd.s=mode==='run'?Math.round(C.s-PRE):null;const n=esc(v.nome);if(v.fase==='corre'){msg(`${n} saiu`,2.5);v.am=null}else if(v.fase==='fim'){paraAssistir();resultado()}else if(v.fase==='podio')telaPodio();else if(v.camp?.res.length)abrePodio();else fechaVivo(`<b>${n}</b> saiu do duelo.`)}
function perguntaSair(){const v=vivo,e=$('vsai');if(!v)return;if(v.fase==='podio'||v.fase==='fim'&&!v.camp&&(v.caiu||v.fimRival!=null))return fechaVivo();e.hidden=!e.hidden;if(e.hidden)foco();else $('vfica').focus()}
$('vfica').onclick=()=>{$('vsai').hidden=true;mode==='run'||mode==='count'?document.activeElement?.blur():foco()};$('vsim').onclick=()=>fechaVivo();
addEventListener('pagehide',()=>fala({k:'tchau'}));
function ticVivo(){const v=vivo,n=relogio();if(!v)return;if(!v.caiu){if(n-v.pingEm>1000){v.pingEm=n;fala({k:'ping',t:n})}if(n-v.visto>10000||v.l.pc.connectionState==='failed')return queda()}
 const r=Math.max(0,Math.ceil((v.ate-n)/1000));
 if(v.fase==='veto'){$('vtempo').textContent=r+' s';if(r<=0&&minhaVez()){const L=sobra();veta(L[Math.random()*L.length|0])}}
 else if(v.fase==='carro'){const e=$('ptempo');if(e)e.textContent=r+' s';if(r<=0)confirmaCarro()}
 else if(v.fase==='fim')talvezAssista();if(v.camp)ticCamp(r)}
function ouve(d){const v=vivo;let m;try{m=JSON.parse(d)}catch{return}if(!v||!m)return;v.visto=relogio();
 if(m.k==='ping'){if(Number.isFinite(m.t))fala({k:'pong',t:m.t,n:relogio()})}
 else if(m.k==='pong'){const r=relogio()-m.t;if(r>=0&&v.fase==='corre')pingRede(v,r);if(r>=0&&r<v.rtt&&Number.isFinite(m.n)){v.rtt=r;v.dif=m.n+r/2-relogio()}}
 else if(m.k==='oi'){if(m.v!==VERSAO)fechaVivo('Vocês estão em versões diferentes do jogo. Recarreguem a página com Ctrl+F5.');else{v.vesteRival=m.r;if(v.host)comecaPartida()}}
 else if(m.k==='mapas'){if(!v.host&&(v.fase==='inicio'||v.fase==='fim')&&Array.isArray(m.l)&&m.l.length===7&&new Set(m.l).size===7&&m.l.every(i=>STAGES.some(s=>s.id===i))&&m.p?.length===2&&m.p[0]!==m.p[1]&&m.p.every(i=>TEAMS.some(t=>t.id===i)))comecaVeto(m)}
 else if(m.k==='camp'){if(!v.host&&(v.fase==='inicio'||v.fase==='podio')&&campValido(m))comecaCamp(m)}
 else if(m.k==='trechos'){if(!v.host&&v.camp&&!v.camp.l.length&&v.fase==='espera'&&v.carroRival&&trechosValidos(m.l))recebeTrechos(m.l)}
 else if(m.k==='trecho'){if(!v.host&&v.camp&&v.fase==='fim'&&v.contou&&m.i===v.camp.i+1&&m.i<v.camp.n)abreTabela(m.i)}
 else if(m.k==='segue'){if(v.camp&&v.fase==='fim'){v.querRival=true;telaRevanche()}}
 else if(m.k==='veta'){if(v.fase==='veto'&&!minhaVez()&&sobra().includes(m.id))registraVeto(m.id,false)}
 else if(m.k==='carro'){const c=CARS.find(c=>c.id===m.id)||CARS[0];v.carroRival=c;v.v=malhas(c,v.pintRival);if(tela==='carro')desenha();confere()}
 else if(m.k==='larga'){if(!v.host&&(v.fase==='espera'&&!v.camp||v.fase==='tabela')&&Number.isFinite(m.em))marcaLargada(clamp(m.em-v.dif,relogio()-2000,relogio()+5000))}
 else if(m.k==='parcial'){if(m.i>=0&&m.i<3&&seca(m.t))v.sp[m.i|0]=m.t}
 else if(m.k==='fim'){if(!seca(m.t)||v.fimRival!=null)return;v.fimRival=v.sp[3]=m.t;fimRede(v,m.n);if(v.fase==='corre')msg(`${esc(v.nome)} chegou<small>${fmt(m.t)}</small>`,2.5);else if(v.fase==='fim'){resultado();if(vendo){$('anome').textContent=v.nome+' chegou';setTimeout(()=>{if(vivo===v)paraAssistir()},1800)}}}
 else if(m.k==='revanche'){v.querRival=true;if(v.fase==='podio'){telaPodio();revanche()}else if(v.fase==='fim'){telaRevanche();if(!v.camp)revanche()}}
 else if(m.k==='tchau')queda('adversário saiu')}

/* ---------- Veto de trechos: sete sorteados, um tira de cada vez, o que sobra é o da corrida ---------- */
const embaralha=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l};
function novaRodada(){const um=GRUPOS.map(g=>embaralha(STAGES.filter(s=>s.grupo===g))[0]),l=embaralha([...um,...embaralha(STAGES.filter(s=>!um.includes(s))).slice(0,7-um.length)]).map(s=>s.id),m={k:'mapas',l,p:embaralha(TEAMS).slice(0,2).map(t=>t.id),n:(vivo.rodada+1)%2};fala(m);comecaVeto(m)}
function comecaVeto(m){const v=vivo,t=i=>TEAMS.find(t=>t.id===m.p[i]);Object.assign(v,{fase:'veto',camp:null,rodada:v.rodada+1,mapas:m.l,vetos:[],rd:novaRede(),go:null,primeiro:m.n?1:0,pint:t(v.host?0:1),pintRival:t(v.host?1:0),carro:null,carroRival:null,v:null,am:null,sp:[],S:[],eu:[],viu:false,fimMeu:null,fimRival:null,contou:false,quer:false,querRival:false,ate:relogio()+T_VETO*1000});$('vsai').hidden=true;vendo=false;abre('veto')}
const sobra=()=>vivo.mapas.filter(i=>!vivo.vetos.some(x=>x.id===i)),minhaVez=()=>((vivo.vetos.length+vivo.primeiro)%2===0)===vivo.host;
function veta(id){if(vivo?.fase!=='veto'||!minhaVez()||!sobra().includes(id))return;fala({k:'veta',id});registraVeto(id,true)}
function registraVeto(id,eu){const v=vivo;v.vetos.push({id,eu});v.ate=relogio()+T_VETO*1000;blip(eu?520:390,.15);
 if(sobra().length===1){v.fase='escolhido';blip(880,.4);setTimeout(()=>{if(vivo===v&&v.fase==='escolhido')faseCarro()},2500)}telaVeto()}
function telaVeto(){const v=vivo;if(!v||tela!=='veto')return;const n=esc(v.nome),fim=v.fase==='escolhido',meu=v.fase==='veto'&&minhaVez();
 $('vtit').textContent='Duelo contra '+v.nome;$('vtxt').innerHTML=v.fase==='inicio'?'Preparando...':fim?`Vai ser em <b>${esc(nomeTrecho(sobra()[0]))}</b>.`:meu?'<b>Sua vez.</b> Elimine um trecho.':`Vez de ${n} eliminar um trecho.`;$('vtempo').hidden=v.fase!=='veto';$('vtempo').textContent=T_VETO+' s';
 $('vmapas').innerHTML=v.mapas.map(i=>{const s=STAGES.find(s=>s.id===i),x=v.vetos.find(x=>x.id===i);return`<button data-veta="${i}" class="${x?'fora':fim?'final':''}"${x||!meu?' disabled':''}><small>${s.grupo}</small>${selosTrecho(s)}<b>${s.name}</b><span>${x?'Eliminado por '+(x.eu?'você':n):`${s.piso}, ${km(s)}`}</span></button>`}).join('');if(meu&&$('vsai').hidden)foco()}
$('vmapas').onclick=e=>{const b=e.target.closest('[data-veta]');if(b&&!b.disabled)veta(b.dataset.veta)};

/* ---------- Veículo ---------- */
function faseCarro(){const v=vivo;cur=STAGES.findIndex(s=>s.id===sobra()[0]);v.fase='carro';v.ate=relogio()+T_CARRO*1000;soLivres();setCar(M,v.pint);abre('carro')}
const passosVivo=()=>{const v=vivo;return[v.camp?['Trechos',v.camp.n+', por sorteio']:['Trecho',STAGES[cur].name],['Veículo',`<span id="ptempo"></span>${v.carroRival?esc(v.nome)+' já escolheu':''}`],['Pintura sorteada',v.pint.name]].map(([n,x],i)=>`<li${i===1?' aria-current="step"':''}><button disabled>${n}<span>${x}</span></button></li>`).join('')};
function confirmaCarro(){const v=vivo;if(v?.fase!=='carro')return;if(!livre(M)){if(relogio()<v.ate)return;soLivres()}v.fase='espera';v.carro=M;fala({k:'carro',id:M.id});$('vesp').textContent=v.carroRival?v.camp?'Sorteando os trechos':'Preparando a largada':`Aguardando ${v.nome}`;abre('vespera');confere()}
function confere(){const v=vivo;if(v.host&&v.fase==='espera'&&v.carroRival){if(v.camp)return sorteiaCamp();const em=relogio()+1500+Math.min(v.rtt,800);fala({k:'larga',em});marcaLargada(em)}}
/* os dois relógios foram comparados pelo ping, então a contagem começa no mesmo instante */
function marcaLargada(em){const v=vivo,r=v.rodada;v.fase='larga';v.go=em+3000;$('vesp').textContent='Preparando a largada';setTimeout(()=>{if(vivo===v&&v.rodada===r&&v.fase==='larga'){v.fase='corre';$('vsai').hidden=true;start()}},Math.max(0,em-relogio()))}

/* ---------- Corrida ---------- */
const tVivo=()=>(relogio()-vivo.go)/1000,cdVivo=()=>.6-tVivo();
let posEm=0,yAnt=0;
function enviaPos(){const v=vivo,n=relogio();if(v.fase!=='corre'&&v.fase!=='fim'||n-posEm<30)return;const d=(n-posEm)/1000,vy=d<.5?(C.y-yAnt)/d:0;posEm=n;yAnt=C.y;if(mode==='run')anota(v.eu,tVivo(),C.s);
 if(v.l.pos.readyState==='open'&&v.l.pos.bufferedAmount<4000){if(v.rd)v.rd.env++;v.l.pos.send(new Float32Array([tVivo(),C.x,C.y,C.z,C.a,C.p,C.r,C.vx,clamp(vy,-30,30),C.vz,C.st||0,C.s,v.rodada]))}}
/* progresso a cada 0,1 s, para medir a diferença em segundos */
function anota(S,t,s){if(t<0||t>3600)return;const j=t*10|0,m=Math.max(S.at(-1)||0,s);while(S.length<=j)S.push(m)}
const previsto=(a,t)=>{const d=clamp(t-a[0],0,.3);return[a[1]+a[7]*d,a[2]+a[8]*d,a[3]+a[9]*d,a[4]]},volta1=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* chega fora de ordem ou se perde: vale sempre a mais nova; o salto entre a prevista e a real é diluído */
function recebePos(b){const v=vivo;if(!(b instanceof ArrayBuffer)||b.byteLength!==52)return;const a=new Float32Array(b);if(!a.every(seca)||a[12]!==v.rodada)return;posRede(v);if(v.am&&a[0]<=v.am[0])return;v.visto=relogio();
 const t=tVivo();if(v.am&&v.go){const p=previsto(v.am,t),q=previsto(a,t);v.er=v.er.map((e,i)=>e+p[i]-q[i]);v.er[3]=volta1(v.er[3]);if(Math.hypot(v.er[0],v.er[2])>8)v.er=[0,0,0,0]}else v.er=[0,0,0,0];v.am=a;anota(v.S,a[0],a[11])}
function rivalAgora(dt){const v=vivo,a=v.am;if(!a||!v.v)return null;const p=previsto(a,tVivo()),k=Math.exp(-dt*10);v.er=v.er.map(e=>e*k);const e=$('pg');if(e)e.style.left=clamp((a[11]-PRE)/T.st.len*100,0,100)+'%';
 return{x:p[0]+v.er[0],y:p[1]+v.er[1],z:p[2]+v.er[2],a:p[3]+v.er[3],p:clamp(a[5],-.6,.6),r:clamp(a[6],-.6,.6),st:clamp(a[10],-1,1),spin:a[11]/.335}}
function fantasmaVivo(dt){const g=rivalAgora(dt);return g&&Math.hypot(g.x-C.x,g.z-C.z)>1.6?g:null}

/* ---------- Assistir ----------
   Quem chega mais de 5 segundos na frente passa a ver a corrida do outro. Durante o desenho, o carro dele ocupa o lugar do meu. */
let vendo=false;
const podeVer=()=>vivo?.fase==='fim'&&vivo.fimRival==null&&!vivo.caiu&&!!vivo.am&&!!vivo.v;
function vaiAssistir(){if(!podeVer()||vendo)return;const v=vivo;vendo=v.viu=true;cam.a=v.am[4];cam.y=null;cam.ox=cam.oy=0;camM=camM===2?0:camM;$('anome').textContent='Assistindo '+v.nome;$('aeu').textContent='Você chegou em '+fmt(v.fimMeu);show('end');foco()}
function paraAssistir(){if(!vendo)return;vendo=false;cam.shot=0;if(mode==='end'){show('end');foco()}}
/* diferença no ponto em que o outro está agora */
const atrasoRival=()=>tVivo()-quando({s:vivo.eu,t:vivo.fimMeu},vivo.am[11]);
function talvezAssista(){const v=vivo;if(v.viu||mode!=='end'||!podeVer()||!$('vsai').hidden)return;if(atrasoRival()>5||tVivo()-v.fimMeu>5)vaiAssistir()}
function assiste(dt,t){const g=rivalAgora(dt),v=vivo;if(!g){render(t,null);return}const a=v.am,C0={...C},M0=M,s=Math.sin(g.a),k=Math.cos(g.a),y=T.gh(g.x,g.z);
 Object.assign(C,g,{gy:y,air:Math.max(0,g.y-y),vx:a[7],vz:a[9],vf:a[7]*s+a[9]*k,vl:a[9]*s-a[7]*k,ps:0,rs:0,br:0,shake:0,hit:0,s:a[11]});M=v.v.m;if(!M.cam)enquadra(v.v.car);
 const sp=Math.hypot(C.vx,C.vz);if(sp>5&&C.air<.3&&Math.random()<dt*sp*1.2)for(const w of[-.8,.8])spray(C.x-s*1.2+k*w,C.y+.15,C.z-k*1.2-s*w,C.vx*.35,.8+Math.random()*1.5,C.vz*.35,.3,.8);
 camera(dt,t);render(t,null);Object.assign(C,C0);M=M0;
 if(relogio()-vhudEm>90){vhudEm=relogio();$('atm').textContent=fmt(v.fimRival??Math.max(0,tVivo()));$('akm').textContent=`${Math.round(sp*3.6)} km/h, faltam ${Math.max(0,Math.round((T.fin-a[11])/10)*10)} m`}}
$('avolta').onclick=paraAssistir;$('vver').onclick=vaiAssistir;$('acam').onclick=()=>{camM=(camM+1)%3};
let vhudEm=0;
function hudVivo(gh){const v=vivo;if(mode!=='run'&&mode!=='count'){$('nome').hidden=true;return}etiqueta(gh,v.nome);if(relogio()-vhudEm<100)return;vhudEm=relogio();const s=v.am?.[11];
 if(mode!=='run'||time<1||s==null||v.caiu){$('best').textContent=v.caiu?v.nome+' saiu':'Duelo contra '+v.nome;return}
 const d=s>C.s?time-quando({s:v.S,t:time},C.s):-(time-quando({s:v.eu,t:time},s));$('best').innerHTML=`<span class="${d<=0?'good':'bad'}">${d<=0?'−':'+'}${Math.abs(d).toFixed(1).replace('.',',')} s</span> ${esc(v.nome)}`}

/* ---------- Resultado e revanche ---------- */
function fimVivo(t,nw){const v=vivo;v.fase='fim';v.fimMeu=mil(t);v.nw=nw;v.quer=false;$('vsai').hidden=true;fala({k:'fim',t:v.fimMeu,n:v.rd.env});resultado()}
function resultado(){const v=vivo,n=v.nome,a=v.fimMeu,b=v.fimRival,sabe=b!=null||v.caiu;
 if(sabe&&!v.contou){v.contou=true;fechaRede(v,v.caiu?'caiu':'completo');if(b==null||a<b){v.pontos[0]++;if(!v.camp)contaVitoria()}else if(b<a)v.pontos[1]++;if(v.camp)contaCamp(a,b)}
 if(v.camp&&v.contou&&acabouCamp())fechaCamp();
 $('fd').textContent=(!sabe?`Aguardando ${n} chegar.`:b==null?`${n} saiu da corrida. Você venceu.`:a===b?'Empate.':a<b?`Você venceu ${n} por ${(b-a).toFixed(2).replace('.',',')} s.`:`${n} venceu por ${(a-b).toFixed(2).replace('.',',')} s.`)+(v.nw?' É o seu novo recorde no trecho.':'');
 $('placar').hidden=!sabe;$('placar').innerHTML=`Placar: ${esc(conta?.nome||'Você')} <b>${v.pontos[0]} x ${v.pontos[1]}</b> ${esc(n)}`;telaRevanche()}
function telaRevanche(){const v=vivo,b=$('vrev');$('vver').hidden=!podeVer();b.disabled=v.caiu||v.fimRival==null||v.quer;if(v.camp)return botaoCamp(b);b.textContent=v.quer&&!v.caiu?`Aguardando ${v.nome}`:v.querRival&&!v.caiu?'Aceitar revanche':'Revanche'}
function revanche(){const v=vivo;if(v.host&&v.quer&&v.querRival&&!v.caiu)comecaPartida()}
$('vrev').onclick=()=>{const v=vivo;if(v?.camp)return segueCamp();if(!v||v.quer)return;v.quer=true;fala({k:'revanche'});telaRevanche();revanche()};$('vfim').onclick=()=>fechaVivo();
