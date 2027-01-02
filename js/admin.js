'use strict';
/* ---------- Administração ----------
   Nada aqui é secreto. Ver os dados, suspender, banir e anular tempos depende da marca em admins/{uid}, conferida pelas regras
   do banco. Criar conta e trocar senha exigem também a conta Google dona do projeto; essa autorização fica só nesta variável,
   some ao fechar a aba e vence em uma hora. */
const PROJETO='inverno-84',CHAVE='AIzaSyAQrou5646QcY2GxeR8WvliSs8yr49kago',DOMINIO='@inverno84.game',
 CLIENTE='1056042609734-qou97qbr66fs9sncovb3u2f13g7efp82.apps.googleusercontent.com', /* ID do cliente OAuth (Web); é público */
 ESCOPOS='https://www.googleapis.com/auth/firebase',
 CONTAS='https://identitytoolkit.googleapis.com/v1/',RAIZ=`projects/${PROJETO}/databases/(default)/documents`,BANCO='https://firestore.googleapis.com/v1/'+RAIZ;
/* mesmos nomes de js/carros.js */
const CARROS={lince:'Hatch 84',mini:'Pixie S',escort:'Convoy Mk2',a110:'Ventoux 10',stratos:'Cuneo V6',quattro:'Quadra S1',t16:'Savane T16',r5:'Cinq Turbo',rs200:'GB 200',delta:'Theta 4WD',celica:'Celesta GT4',impreza:'Impetus RS',evo:'Spear Evo',p206:'Savane 26',xsara:'Xalia WR',dakar:'Boxer 9 Raid',pajero:'Pampero',hilux:'Hilltop',ranger:'Warden V8',l200:'Trail 200',t4:'Trekker T4',x3:'Outlaw XR',willys:'Wilson 51',band:'Bandit 4x4'};
const $=id=>document.getElementById(id),num=v=>v.toLocaleString('pt-BR'),diz=t=>{$('estado').textContent=t};
/* tudo entra como texto ou elemento, nunca como HTML */
function cria(tag,at={},...filhos){const e=document.createElement(tag);for(const[k,v]of Object.entries(at))k in e&&k!=='list'?e[k]=v:e.setAttribute(k,v);e.append(...filhos);return e}
let acesso=null,contas=null,eu=null,passeJogo=null;
async function pede(url,{corpo,passe,metodo}={}){const r=await fetch(url,{method:metodo||(corpo?'POST':'GET'),headers:{...(corpo?{'Content-Type':'application/json'}:{}),...(passe?{Authorization:'Bearer '+passe}:{})},body:corpo&&JSON.stringify(corpo),credentials:'omit',signal:AbortSignal.timeout(20000)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(new Error((j.error||j[0]?.error)?.message||'HTTP '+r.status),{http:r.status});return j}
const SEM_REGRA='O banco recusou. Publique no console do Firebase as regras de firebase/firestore.rules.';
const porque=e=>e.dito||(e.http===403?SEM_REGRA:e.http?'O servidor recusou o pedido: '+e.message:'Sem conexão. Tente de novo.');
const avisa=t=>{$('aviso').textContent=t||'';$('aviso').hidden=!t};

/* ---------- Entrada ---------- */
/* mesmo critério de celular e tablet do jogo (TOQUE, em js/toque.js) */
const CELULAR=matchMedia('(pointer:coarse) and (hover:none)').matches||/Android|iPhone|iPod|iPad|Mobile/i.test(navigator.userAgent);
const guardada=()=>{try{return JSON.parse(localStorage.getItem('inverno84.conta'))}catch{return null}};
/* o passe vale uma hora e é renovado quando precisa */
async function passe(){if(passeJogo?.ate>Date.now())return passeJogo.t;const c=guardada();if(!c?.rt||eu&&c.uid!==eu.uid)throw Object.assign(new Error('SAIU'),{dito:'A conta mudou no jogo. Recarregue a página.'});
 const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+CHAVE,{method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:c.rt}),credentials:'omit'});if(!r.ok)throw Object.assign(new Error('ENTRE'),{dito:'Entre de novo na sua conta pelo jogo.'});
 const t=await r.json();eu??={uid:t.user_id,nome:c.nome};passeJogo={t:t.id_token,ate:Date.now()+(t.expires_in||3600)*1000-120000};return passeJogo.t}
const banco=async(cam,corpo,metodo)=>pede(BANCO+cam,{corpo,metodo,passe:await passe()});
async function verifica(){if(CELULAR)return diz('A administração só funciona no computador.');if(!guardada()?.rt)return diz('Entre na sua conta pelo jogo antes de abrir esta página.');
 try{await passe();await banco('/admins/'+encodeURIComponent(eu.uid))}catch(e){return diz(e.dito||(e.http===403||e.http===404?'Esta página é só para administradores.':'Sem conexão. Recarregue a página.'))}
 diz('');$('app').hidden=false;telaGoogle();vaiPara(location.hash.slice(1));await atualiza()}

/* ---------- Conta Google: só para criar conta e trocar senha ---------- */
const comAcesso=()=>acesso&&acesso.ate>Date.now();
function telaGoogle(){const ok=comAcesso();$('gtxt').textContent=ok?`Conta Google conectada até ${new Date(acesso.ate).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}.`:'Conta Google: só para criar jogador e trocar senha.';$('bgoogle').hidden=ok}
function comGoogle(f){if(comAcesso())return f();if(!window.google?.accounts?.oauth2)return avisa('O acesso do Google ainda não carregou. Espere um instante e tente de novo.');avisa('');
 window.google.accounts.oauth2.initTokenClient({client_id:CLIENTE,scope:ESCOPOS,error_callback:()=>avisa('A janela do Google foi fechada.'),callback:async r=>{if(r.error||!window.google.accounts.oauth2.hasGrantedAllScopes(r,...ESCOPOS.split(' ')))return avisa('Autorização incompleta. Aceite a permissão na janela do Google.');
  acesso={t:r.access_token,ate:Date.now()+(r.expires_in-60)*1000};telaGoogle();try{await leContas();desenha();f()}catch(e){avisa(e.http===403?'Esta conta Google não tem acesso ao projeto.':porque(e))}}}).requestAccessToken()}
const VENCEU='A autorização do Google venceu. Feche esta janela e conecte de novo.';
const nuvem=async(url,corpo)=>{const cai=()=>{acesso=null;telaGoogle();throw Object.assign(new Error('VENCEU'),{dito:VENCEU})};if(!comAcesso())cai();return pede(url,{corpo,passe:acesso.t}).catch(e=>{if(e.http===401)cai();throw e})};
$('bgoogle').onclick=()=>comGoogle(()=>{});

/* ---------- Dados ---------- */
const txt=v=>({stringValue:v}),valor=f=>f&&+(f.doubleValue??f.integerValue??0),mapaDe=f=>f?.mapValue?.fields||{},ms=f=>f?.timestampValue?Date.parse(f.timestampValue):null;
const consulta=async(col,q,pai='')=>(await banco(pai+':runQuery',{structuredQuery:{from:[{collectionId:col}],...q}})).filter(x=>x.document).map(x=>({id:x.document.name.split('/').pop(),f:x.document.fields||{},v:x.document.updateTime}));
const campo=(c,op,value)=>({fieldFilter:{field:{fieldPath:c},op,value}}),desc=c=>[{field:{fieldPath:c},direction:'DESCENDING'}],hora=t=>({timestampValue:new Date(t).toISOString()});
const quantos=async where=>valor((await banco(':runAggregationQuery',{structuredAggregationQuery:{structuredQuery:{from:[{collectionId:'presenca'}],...(where?{where}:{})},aggregations:[{alias:'n',count:{}}]}}))[0].result.aggregateFields.n);
const UMDIA=864e5,ONLINE=1e5,LOTE=300,pessoas=new Map,mods=new Map;let chefes=new Set,acoes=[],cartoes=null,ultimo=null,temMais=false;
const pessoa=(uid,d)=>{const p=pessoas.get(uid)||{uid,nome:uid};Object.assign(p,d);pessoas.set(uid,p);return p};
const entraPresenca=L=>L.forEach(x=>pessoa(x.id,{nome:x.f.nome.stringValue,visto:ms(x.f.em)}));
function entraMod(x){const f=x.f;mods.set(x.id,{uid:x.id,nome:f.nome.stringValue,tipo:f.tipo.stringValue,ate:ms(f.ate),motivo:f.motivo.stringValue,por:f.por.stringValue,em:ms(f.em),anulados:Object.fromEntries(Object.entries(mapaDe(f.anulados)).map(([k,v])=>[k,valor(v)])),v:x.v});if(!pessoas.has(x.id))pessoa(x.id,{nome:f.nome.stringValue})}
/* quem abriu o jogo ao menos uma vez aparece por aqui, sem a conta Google; os mais recentes primeiro */
async function lePresenca(mais){const L=await consulta('presenca',{...(mais&&ultimo?{where:campo('em','LESS_THAN',hora(ultimo))}:{}),orderBy:desc('em'),limit:LOTE});entraPresenca(L);if(L.length)ultimo=ms(L.at(-1).f.em);temMais=L.length===LOTE}
async function leModeracao(){const L=await consulta('moderacao',{orderBy:desc('em'),limit:500});mods.clear();L.forEach(entraMod)}
async function leAcoes(){acoes=(await consulta('auditoria',{orderBy:desc('em'),limit:200})).map(({f})=>({por:f.porNome.stringValue,acao:f.acao.stringValue,uid:f.alvo.stringValue,alvo:f.alvoNome.stringValue,motivo:f.motivo.stringValue,em:ms(f.em)}))}
async function leContas(){const L=[];let p='';do{const r=await nuvem(`${CONTAS}projects/${PROJETO}/accounts:batchGet?maxResults=1000${p&&'&nextPageToken='+encodeURIComponent(p)}`);L.push(...(r.users||[]));p=r.nextPageToken||''}while(p);contas=L;
 for(const u of L){const p=pessoa(u.localId,{nome:nomeDe(u),criado:+u.createdAt||null,desativado:!!u.disabled});p.visto=Math.max(p.visto||0,+u.lastLoginAt||0)||null}}
async function leCartoes(){const t=Date.now(),hoje=new Date().setHours(0,0,0,0),d=x=>campo('em','GREATER_THAN',hora(x));const[total,on,h,s,m]=await Promise.all([quantos(),quantos(d(t-ONLINE)),quantos(d(hoje)),quantos(d(t-7*UMDIA)),quantos(d(t-30*UMDIA))]);cartoes={total,on,h,s,m}}
/* se uma parte falhar, as outras aparecem mesmo assim */
async function atualiza(){const b=$('atualiza');if(b.disabled)return;b.disabled=true;b.textContent='Atualizando...';avisa('');
 const R=await Promise.allSettled([lePresenca(),leModeracao(),leAcoes(),leCartoes(),consulta('admins',{limit:100}).then(L=>{chefes=new Set(L.map(x=>x.id))}),...(comAcesso()?[leContas()]:[]),...(sec==='ranking'?[leRanking()]:[]),...(sec==='desempenho'?[leDesempenho()]:[])]),e=R.find(r=>r.status==='rejected');
 if(e)avisa(porque(e.reason));b.disabled=false;b.textContent='Atualizar';desenha()}
$('atualiza').onclick=atualiza;

/* ---------- Seções ---------- */
const SECOES={geral:'Visão geral',jogadores:'Jogadores',punicoes:'Punições',ranking:'Ranking',desempenho:'Desempenho',historico:'Histórico'};
let sec='geral';
function vaiPara(s){sec=SECOES[s]?s:'geral';for(const e of document.querySelectorAll('[data-tela]'))e.hidden=e.dataset.tela!==sec;for(const b of $('menu').children)b.dataset.sec===sec?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
 $('titulo').textContent=SECOES[sec];if(location.hash.slice(1)!==sec)history.replaceState(null,'','#'+sec);if(sec==='ranking'&&!rank)leRanking().catch(e=>avisa(porque(e)));if(sec==='desempenho'&&!leu)leDesempenho();desenha()}
$('menu').onclick=e=>{const b=e.target.closest('[data-sec]');if(b)vaiPara(b.dataset.sec)};addEventListener('hashchange',()=>vaiPara(location.hash.slice(1)));
function desenha(){const n=[...mods.values()].filter(punido).length;$('npun').textContent=n||'';({geral:telaGeral,jogadores:telaJogadores,punicoes:telaPunicoes,historico:telaHistorico}[sec]||(()=>{}))()}
const punido=m=>!!m&&(m.tipo==='banido'||m.tipo==='suspenso'&&m.ate>Date.now()),online=p=>p.visto>Date.now()-ONLINE;
const data=t=>t?new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
function faz(t){if(!t)return'Nunca';const s=(Date.now()-t)/1000;if(s<100)return'Agora';if(s<3600)return`Há ${Math.max(2,Math.round(s/60))} min`;if(s<86400)return`Há ${Math.round(s/3600)} h`;const d=Math.round(s/86400);return d<2?'Ontem':d<60?`Há ${d} dias`:data(t).slice(0,8)}
const marca=(c,t)=>cria('span',{className:'sit '+c},t);
function situacao(p){const m=mods.get(p.uid),L=[];if(punido(m))L.push(m.tipo==='banido'?marca('ban','Banido'):marca('sus','Suspenso até '+data(m.ate)));else if(p.desativado)L.push(marca('ban','Desativado no Firebase'));else L.push(online(p)?marca('on','Online'):marca('','Ativo'));if(chefes.has(p.uid))L.push(marca('adm','Administrador'));return L}
const abreNome=(uid,nome)=>cria('button',{className:'nome',onclick:e=>{e.stopPropagation();abreFicha(uid,nome)}},nome);

function telaGeral(){const c=cartoes;$('cartoes').replaceChildren(...[['Online agora',c?.on,'online'],['Jogaram hoje',c?.h,'dia'],['Últimos 7 dias',c?.s,'semana'],['Últimos 30 dias',c?.m,'todos'],['Já jogaram',c?.total,'todos'],['Punidos',[...mods.values()].filter(punido).length,null]].map(([t,v,f])=>cria('button',{onclick:()=>{if(f){filtro=f;pagina=0;vaiPara('jogadores')}else vaiPara('punicoes')}},cria('b',{},v==null?'...':num(v)),cria('span',{},t))));
 const L=[...pessoas.values()].filter(online).sort((a,b)=>a.nome.localeCompare(b.nome));$('gonline').replaceChildren(...(L.length?L.slice(0,12).map(p=>cria('li',{},abreNome(p.uid,p.nome))):[cria('li',{},'Ninguém online.')]),...(L.length>12?[cria('li',{},`E mais ${L.length-12}.`)]:[]));
 $('gacoes').replaceChildren(...(acoes.length?acoes.slice(0,8).map(a=>cria('li',{},cria('span',{},a.acao+': ',abreNome(a.uid,a.alvo)),cria('small',{},`${a.por}, ${data(a.em)}`))):[cria('li',{},'Nenhuma ação registrada.')]))}

/* ---------- Jogadores ---------- */
const FILTROS={todos:['Todos',()=>true],online:['Online',online],dia:['Hoje',p=>p.visto>=new Date().setHours(0,0,0,0)],semana:['7 dias',p=>p.visto>Date.now()-7*UMDIA],parados:['Parados há 30 dias',p=>!(p.visto>Date.now()-30*UMDIA)],punidos:['Punidos',p=>punido(mods.get(p.uid))||p.desativado],chefes:['Administradores',p=>chefes.has(p.uid)]};
const ORDEM={nome:['Jogador',(a,b)=>a.nome.localeCompare(b.nome),true],visto:['Último acesso',(a,b)=>(b.visto||0)-(a.visto||0)],criado:['Conta criada',(a,b)=>(b.criado||0)-(a.criado||0)]};
let filtro='todos',ordem='visto',pagina=0,buscaEm=0;const LINHAS=25,sonda=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function telaJogadores(){const q=sonda($('busca').value),L=[...pessoas.values()].filter(FILTROS[filtro][1]).filter(p=>!q||sonda(p.nome).includes(q)||p.uid===$('busca').value.trim()).sort(ORDEM[ordem][1]),P=Math.max(1,Math.ceil(L.length/LINHAS));pagina=Math.min(pagina,P-1);
 $('filtro').replaceChildren(...Object.entries(FILTROS).map(([k,[n]])=>cria('button',{'aria-pressed':String(k===filtro),onclick:()=>{filtro=k;pagina=0;telaJogadores()}},n)));
 const cab=k=>cria('button',{className:ORDEM[k][2]?'sobe':'','aria-pressed':String(k===ordem),onclick:()=>{ordem=k;pagina=0;telaJogadores()}},ORDEM[k][0]),D=L.slice(pagina*LINHAS,(pagina+1)*LINHAS);
 tabela('tjogadores',[cab('nome'),'Situação',cab('visto'),...(contas?[cab('criado')]:[])],D.map(p=>[abreNome(p.uid,p.nome),cria('span',{},...situacao(p)),faz(p.visto),...(contas?[p.criado?data(p.criado).slice(0,8):'']:[])]),q?'Ninguém com esse nome.':'Ninguém neste filtro.');
 if(D.length)[...$('tjogadores').tBodies[0].rows].forEach((r,i)=>r.onclick=()=>abreFicha(D[i].uid,D[i].nome));
 $('conta').textContent=L.length?`${num(pagina*LINHAS+1)} a ${num(pagina*LINHAS+D.length)} de ${num(L.length)}${temMais&&!contas?' carregados':''}`:'';$('ante').disabled=!pagina;$('prox').disabled=pagina>=P-1;$('mais').hidden=!temMais||!!contas}
$('ante').onclick=()=>{pagina--;telaJogadores()};$('prox').onclick=()=>{pagina++;telaJogadores()};
$('mais').onclick=async()=>{$('mais').disabled=true;await lePresenca(true).catch(e=>avisa(porque(e)));$('mais').disabled=false;telaJogadores()};
/* com muita gente, o nome também é procurado no banco */
$('busca').oninput=()=>{pagina=0;telaJogadores();clearTimeout(buscaEm);const q=sonda($('busca').value);if(!temMais||contas||q.length<2)return;buscaEm=setTimeout(async()=>{try{entraPresenca(await consulta('presenca',{where:{compositeFilter:{op:'AND',filters:[campo('nome','GREATER_THAN_OR_EQUAL',txt(q)),campo('nome','LESS_THAN',txt(q+'\uf8ff'))]}},limit:30}));if(sec==='jogadores')telaJogadores()}catch(e){avisa(porque(e))}},400)};

/* ---------- Ficha do jogador ---------- */
const fmt=t=>{const c=Math.round(t*100),s=c%6000/100;return`${Math.floor(c/6000)}:${s.toFixed(2).padStart(5,'0')}`},duracao=s=>s<3600?Math.round(s/60)+' min':`${Math.floor(s/3600)} h ${Math.round(s%3600/60)} min`;
/* diferença para o tempo do piloto automático com o mesmo veículo */
function contraRef(id,carro,t){const r=REFS[id]?.[3+CARROS_REF.indexOf(carro)]/10;if(!r||!CARROS_REF.includes(carro))return'';const d=Math.round((t/r-1)*100);return cria('span',{className:d<=-20?'alerta':''},(d>0?'+':d<0?'−':'')+Math.abs(d)+'%')}
const nomeTrecho=id=>STAGES.find(s=>s.id===id)?.name||id;let aberta=null;
async function abreFicha(uid,nome){const p=pessoas.get(uid)||pessoa(uid,{nome});aberta=uid;topoFicha();$('fnum').replaceChildren();tabela('ftempos',['Trecho'],[],'Carregando...');$('fap').textContent='Carregando...';if(!$('ficha').open)$('ficha').showModal();$('ficha').scrollTop=0;
 const ja=()=>aberta===uid,some=e=>{if(e.http===404)return null;throw e};
 const nums=Promise.all([banco('/numeros/'+uid).catch(some),banco('/circuitos/'+uid).catch(some)]).then(([n,c])=>{if(!ja())return;const f=n?.fields||{},v=k=>valor(f[k])||0;
  $('fnum').replaceChildren(...[['Distância',num(Math.round(v('metros')/1000))+' km'],['Tempo de corrida',duracao(v('segundos'))],['Corridas concluídas',num(v('corridas'))],['Duelos vencidos',num(v('vitorias'))],['Batidas',num(v('batidas'))],['Trechos de circuito',`${Object.keys(mapaDe(c?.fields?.v)).length} de 19`]].map(([a,b])=>cria('div',{},cria('dt',{},a),cria('dd',{},b))))});
 const tel=consulta('telemetria',{where:campo('uid','EQUAL',txt(uid)),limit:40}).then(L=>{if(!ja())return;const C=L.map(lido).filter(x=>x?.tipo==='c'&&x.fps).sort((a,b)=>b.em-a.em),a=C[0]?.ap||{};$('fap').textContent=C.length?[placa(a.gpu),a.nav,a.so+(a.toque?', toque':''),`média de ${n1(media(C.map(x=>+x.fps.med)))} fps em ${C.length} ${C.length>1?"corridas":"corrida"}`].filter(Boolean).join('. ')+'.':'Sem dados: a pessoa não permitiu a telemetria ou ainda não correu.'});
 const R=await Promise.allSettled([nums,tel,temposFicha(uid)]),e=R.find(r=>r.status==='rejected');if(e&&ja()){$('fap').textContent=porque(e.reason)}}
async function temposFicha(uid){const r=await banco(':batchGet',{documents:STAGES.map(s=>`${RAIZ}/trechos/${s.id}/tempos/${uid}`)});if(aberta!==uid)return;
 const L=r.filter(x=>x.found).map(x=>({id:x.found.name.split('/').at(-3),carro:x.found.fields.carro.stringValue,t:valor(x.found.fields.t)}));
 tabela('ftempos',['Trecho','Tempo','Veículo','Referência',''],L.map(x=>[nomeTrecho(x.id),fmt(x.t),CARROS[x.carro]||x.carro,contraRef(x.id,x.carro,x.t),cria('button',{onclick:()=>anula(uid,x.id,x.t)},'Anular')]),'Nenhum tempo no ranking.')}
function topoFicha(){const uid=aberta,p=pessoas.get(uid),m=mods.get(uid),pun=punido(m),chefe=chefes.has(uid);if(!p)return;$('fnome').textContent=p.nome;$('fsit').replaceChildren(...situacao(p),` Último acesso: ${faz(p.visto)}.`);$('fuid').textContent='UID: '+uid;
 $('fpun').hidden=!pun;if(pun)$('fpun').textContent=`${m.tipo==='banido'?'Banido':'Suspenso até '+data(m.ate)} por ${m.por}. ${m.motivo?'Motivo: '+m.motivo:'Sem motivo informado.'}`;
 const b=(t,f,c='')=>cria('button',{className:c,onclick:f},t);$('fbotoes').replaceChildren(...(chefe?[]:pun?[b('Encerrar punição',()=>libera(uid),'go'),b(m.tipo==='banido'?'Trocar por suspensão':'Mudar prazo',()=>suspende(uid)),...(m.tipo==='banido'?[]:[b('Banir',()=>bane(uid),'perigo')])]:[b('Suspender',()=>suspende(uid)),b('Banir',()=>bane(uid),'perigo')]),b('Trocar senha',()=>comGoogle(()=>senhaNova(uid))))}
$('ffecha').onclick=()=>$('ficha').close();$('ficha').onclose=()=>{if(!$('ficha').open)aberta=null};$('ficha').onclick=e=>{if(e.target===$('ficha')&&e.clientX<$('ficha').getBoundingClientRect().left)$('ficha').close()};

/* ---------- Janela de ação ---------- */
let agora=null,copiar='';
const entrada=(rot,at,extra)=>cria('label',{},rot,extra?cria('span',{className:'junto'},cria('input',at),extra):cria('input',at)),motivo=()=>cria('label',{},'Motivo, que o jogador vai ver',cria('input',{id:'cmotivo',maxLength:200,list:'motivos'}));
function janela({titulo,texto='',campos=[],ok,faz}){agora=faz;$('atit').textContent=titulo;$('atxt').textContent=texto;$('acampos').replaceChildren(...campos);$('aerro').textContent='';$('aok').textContent=ok;$('aform').hidden=false;$('apronto').hidden=true;if(!$('acao').open)$('acao').showModal();($('acampos').querySelector('input,select')||$('aok')).focus()}
const ERROS={EXISTE:'Já existe um jogador com esse nome.',SENHA:'A senha foi gravada, mas o teste de entrada falhou. Tente entrar no jogo com ela antes de repetir.',SUMIU:'Esse jogador não existe mais.'};
$('aform').onsubmit=async e=>{e.preventDefault();const b=$('aok'),r=b.textContent;if(b.disabled)return;b.disabled=$('acanc').disabled=true;b.textContent='Salvando...';$('aerro').textContent='';
 try{const x=await agora();if(x){copiar=x.copia;$('apronto').firstElementChild.textContent=x.texto;$('acopia').textContent='Copiar mensagem';$('aform').hidden=true;$('apronto').hidden=false;$('acopia').focus()}else $('acao').close();desenha();if(aberta)topoFicha()}
 catch(x){$('aerro').textContent=ERROS[x.message]||porque(x)}finally{b.disabled=$('acanc').disabled=false;b.textContent=r}};
$('acanc').onclick=$('afim').onclick=()=>$('acao').close();$('acao').oncancel=e=>{if($('aok').disabled)e.preventDefault()};$('acao').onclose=()=>{agora=null;copiar='';$('acampos').replaceChildren();$('apronto').firstElementChild.textContent=''};
$('acopia').onclick=()=>navigator.clipboard.writeText(copiar).then(()=>$('acopia').textContent='Copiado',()=>$('acopia').textContent='Não foi possível copiar');

/* ---------- Moderação ----------
   Um documento por jogador e um registro de quem fez, gravados juntos. A versão lida vai na gravação: se outro
   administrador mudou no meio, o banco recusa em vez de um apagar a decisão do outro. */
async function modera(uid,muda,acao,motivo,apaga=[]){const nome=pessoas.get(uid)?.nome||uid,d=await banco('/moderacao/'+uid).catch(e=>{if(e.http===404)return null;throw e});if(d)entraMod({id:uid,f:d.fields,v:d.updateTime});
 const a=mods.get(uid)||{tipo:'',ate:null,motivo:'',anulados:{}},vale=punido(a),n={tipo:vale?a.tipo:'',ate:vale?a.ate:null,motivo:vale?a.motivo:'',anulados:a.anulados,...muda(a)},EM=[{fieldPath:'em',setToServerValue:'REQUEST_TIME'}];
 await banco(':commit',{writes:[{update:{name:`${RAIZ}/moderacao/${uid}`,fields:{nome:txt(nome),tipo:txt(n.tipo),ate:n.tipo==='suspenso'?hora(n.ate):{nullValue:null},motivo:txt(n.motivo),por:txt(eu.nome),anulados:{mapValue:{fields:Object.fromEntries(Object.entries(n.anulados).map(([k,v])=>[k,{doubleValue:v}]))}}}},updateTransforms:EM,currentDocument:d?{updateTime:d.updateTime}:{exists:false}},
  {update:{name:`${RAIZ}/auditoria/${sorteia(20,'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789')}`,fields:{por:txt(eu.uid),porNome:txt(eu.nome),acao:txt(acao),alvo:txt(uid),alvoNome:txt(nome),motivo:txt(motivo)}},updateTransforms:EM,currentDocument:{exists:false}},...apaga.map(c=>({delete:RAIZ+c}))]})
  .catch(e=>{throw/precondition|FAILED_PRECONDITION|version/i.test(e.message)?Object.assign(e,{dito:'Outro administrador mudou este jogador agora. Atualize e tente de novo.'}):e});
 await Promise.all([leModeracao(),leAcoes()]).catch(()=>{})}
const nomeUid=uid=>pessoas.get(uid)?.nome||uid,lido1=id=>$(id).value.trim();
const PRAZOS=[['1 hora',1],['6 horas',6],['1 dia',24],['3 dias',72],['7 dias',168],['15 dias',360],['30 dias',720],['90 dias',2160]];
function suspende(uid){janela({titulo:`Suspender ${nomeUid(uid)}`,texto:'A pessoa sai da conta em até um minuto, ou quando terminar a corrida. Até o fim do prazo, não entra, não grava tempo e não duela. A suspensão acaba sozinha.',campos:[cria('label',{},'Por quanto tempo',cria('select',{id:'cprazo'},...PRAZOS.map(([n,h])=>cria('option',{value:String(h),selected:h===24},n)))),motivo()],ok:'Suspender',
 faz:()=>{const h=+$('cprazo').value,m=lido1('cmotivo');return modera(uid,()=>({tipo:'suspenso',ate:Date.now()+h*36e5,motivo:m}),`Suspendeu por ${PRAZOS.find(p=>p[1]===h)[0]}`,m)}})}
function bane(uid){janela({titulo:`Banir ${nomeUid(uid)}`,texto:'A pessoa sai da conta em até um minuto, ou quando terminar a corrida, e não entra mais. Os tempos dela continuam no ranking; para tirar, use Anular em cada um. Dá para desfazer depois.',campos:[motivo()],ok:'Banir',faz:()=>{const m=lido1('cmotivo');return modera(uid,()=>({tipo:'banido',ate:null,motivo:m}),'Baniu',m)}})}
function libera(uid){janela({titulo:`Encerrar a punição de ${nomeUid(uid)}?`,texto:'A conta volta a funcionar na hora.',ok:'Encerrar punição',faz:()=>modera(uid,()=>({tipo:'',ate:null,motivo:''}),'Encerrou a punição','')})}
function anula(uid,id,t){janela({titulo:`Anular ${fmt(t)} em ${nomeTrecho(id)}?`,texto:`O tempo e o fantasma de ${nomeUid(uid)} saem do ranking, e o tempo some também do jogo da pessoa. Isso não tem volta: para aparecer de novo neste trecho, ela precisa correr outra vez, com um tempo mais lento que o anulado.`,campos:[cria('label',{},'Motivo, para o histórico',cria('input',{id:'cmotivo',maxLength:200,list:'motivos'}))],ok:'Anular tempo',
 faz:async()=>{await modera(uid,a=>({anulados:{...a.anulados,[id]:Math.max(t,a.anulados[id]||0)}}),`Anulou ${fmt(t)} em ${nomeTrecho(id)}`,lido1('cmotivo'),[`/trechos/${id}/tempos/${uid}`,`/trechos/${id}/fantasmas/${uid}`]);if(sec==='ranking')await leRanking().catch(()=>{});if(aberta===uid)await temposFicha(uid).catch(()=>{})}})}
function permite(uid,id){janela({titulo:`Permitir de novo em ${nomeTrecho(id)}?`,texto:`${nomeUid(uid)} poderá gravar qualquer tempo neste trecho. O tempo anulado não volta sozinho.`,ok:'Permitir',faz:()=>modera(uid,a=>{const n={...a.anulados};delete n[id];return{anulados:n}},`Permitiu de novo em ${nomeTrecho(id)}`,'')})}
function telaPunicoes(){const T=[...mods.values()].sort((a,b)=>b.em-a.em),b=(t,f)=>cria('button',{onclick:f},t),L=T.filter(punido),solta=t=>cria('div',{className:'solta'},t);
 tabela('tpun',['Jogador','Punição','Motivo','Por','Desde',''],L.map(m=>[abreNome(m.uid,m.nome),m.tipo==='banido'?marca('ban','Banido'):marca('sus','Até '+data(m.ate)),solta(m.motivo||'Não informado'),m.por,data(m.em),cria('div',{className:'acoes'},b('Encerrar',()=>libera(m.uid)),b('Mudar prazo',()=>suspende(m.uid)))]),'Ninguém punido.');
 tabela('tpunfim',['Jogador','O que foi','Detalhe',''],[...T.filter(m=>m.tipo==='suspenso'&&!punido(m)).map(m=>[abreNome(m.uid,m.nome),'Suspensão encerrada em '+data(m.ate),solta(m.motivo||''),'']),...T.flatMap(m=>Object.entries(m.anulados).map(([id,t])=>[abreNome(m.uid,m.nome),'Tempo anulado',`${nomeTrecho(id)}, ${fmt(t)}`,cria('div',{className:'acoes'},b('Permitir de novo',()=>permite(m.uid,id)))]))])}
function telaHistorico(){tabela('thist',['Quando','Administrador','Ação','Jogador','Motivo'],acoes.map(a=>[data(a.em),a.por,a.acao,abreNome(a.uid,a.alvo),cria('div',{className:'solta'},a.motivo)]),'Nenhuma ação registrada.')}

/* ---------- Ranking ---------- */
let rank=null;$('rtrecho').append(...GRUPOS.map(g=>cria('optgroup',{label:g},...STAGES.filter(s=>s.grupo===g).map(s=>cria('option',{value:s.id},s.name)))));
async function leRanking(){const id=$('rtrecho').value;rank=id;tabela('trank',['Posição'],[],'Carregando...');const L=await consulta('tempos',{orderBy:[{field:{fieldPath:'t'}}],limit:100},'/trechos/'+id);if(rank!==id)return;
 tabela('trank',['Posição','Jogador','Tempo','Veículo','Contra a referência',''],L.map((x,i)=>{const t=valor(x.f.t),c=x.f.carro.stringValue;if(!pessoas.has(x.id))pessoa(x.id,{nome:x.f.nome.stringValue});return[i+1,abreNome(x.id,x.f.nome.stringValue),fmt(t),CARROS[c]||c,contraRef(id,c,t),cria('div',{className:'acoes'},cria('button',{onclick:()=>anula(x.id,id,t)},'Anular'))]}),'Ninguém correu aqui ainda.')}
$('rtrecho').onchange=()=>leRanking().catch(e=>avisa(porque(e)));

/* ---------- Desempenho ----------
   Lê a telemetria de quem permitiu. */
const n1=v=>v==null?'':(Math.round(v*10)/10).toLocaleString('pt-BR'),media=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:null,quando=e=>new Date(e).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const agrupa=(L,k)=>{const M=new Map;for(const x of L){const q=k(x);M.has(q)?M.get(q).push(x):M.set(q,[x])}return[...M]};
function tabela(id,cab,linhas,vazio='Nada ainda'){const t=$(id),linha=(L,tag)=>{const tr=cria('tr');for(const v of L)tr.append(cria(tag,{},v??''));return tr},h=cria('thead'),b=cria('tbody');h.append(linha(cab,'th'));if(linhas.length)b.append(...linhas.map(l=>linha(l,'td')));else{const tr=linha([vazio],'td');tr.className='vazio';tr.firstChild.colSpan=cab.length;b.append(tr)}t.replaceChildren(h,b)}
const placa=g=>String(g||'não informada').replace(/^ANGLE \((.*)\)$/,'$1').replace(/^[^,]+, /,'').replace(/ (Direct3D|OpenGL|Vulkan|\(0x).*$/,'');
function faixa(nome,len,Q){const N=50,V=Array(N).fill(0);for(const q of Q)if(q.s>=0)V[Math.min(N-1,Math.floor(q.s/len*N))]++;const S='http://www.w3.org/2000/svg',g=document.createElementNS(S,'svg'),m=Math.max(1,...V),p=document.createElement('p'),d=document.createElement('div');g.setAttribute('viewBox','0 0 500 60');g.setAttribute('role','img');
 const pior=V.indexOf(Math.max(...V));g.setAttribute('aria-label',`${nome}: ${Q.length} quedas, mais perto do metro ${Math.round((pior+.5)/N*len)}`);V.forEach((v,i)=>{const r=document.createElementNS(S,'rect'),h=v?6+v/m*52:2,t=document.createElementNS(S,'title');r.setAttribute('x',i*10+1);r.setAttribute('width',8);r.setAttribute('y',60-h);r.setAttribute('height',h);if(v)r.setAttribute('class','q');t.textContent=`Metro ${Math.round(i/N*len)} a ${Math.round((i+1)/N*len)}: ${v}`;r.append(t);g.append(r)});
 p.textContent=`${nome}: ${Q.length} quedas, pior ponto perto do metro ${Math.round((pior+.5)/N*len)}`;d.append(p,g);return d}
let leu=false;
function lido({f}){try{const d=JSON.parse(f.d.stringValue);return d&&typeof d==='object'?{...d,quem:f.nome.stringValue,tipo:f.tipo.stringValue,em:ms(f.em)}:null}catch{return null}}
async function leDesempenho(){leu=true;$('dtxt').textContent='Carregando...';
 try{mostraDesempenho((await consulta('telemetria',{orderBy:desc('em'),limit:400})).map(lido).filter(Boolean))}
 catch(e){leu=false;$('dados').hidden=true;$('dtxt').textContent=e.dito||e.http||e.name==='TypeError'||e.name==='TimeoutError'?porque(e):'Os dados vieram em um formato inesperado.'}}
function mostraDesempenho(L){const C=L.filter(x=>x.tipo==='c'&&x.fps&&Array.isArray(x.quedas)),D=L.filter(x=>x.tipo==='d'),ap=x=>x.ap||{},f=(X,k)=>media(X.map(x=>+x.fps[k]).filter(Number.isFinite));
 $('dtxt').textContent=`${num(C.length)} corridas e ${num(D.length)} registros de duelo, de ${num(new Set(L.map(x=>x.quem)).size)} jogadores que permitiram o envio.`;$('dados').hidden=false;
 const P=agrupa(C,x=>x.trecho).map(([,X])=>({X,p:f(X,'p1')})).sort((a,b)=>a.p-b.p);
 tabela('ttrechos',['Trecho','Corridas','Fps médio','1% pior','Mínimo','Quedas por corrida','Carregar (ms)'],P.map(({X,p})=>[X[0].nome,X.length,n1(f(X,'med')),n1(p),n1(f(X,'min')),n1(media(X.map(x=>x.nQuedas||0))),n1(Math.round(media(X.map(x=>x.carga||0))))]));
 $('mapas').replaceChildren(...agrupa(C,x=>x.trecho).map(([,X])=>({X,Q:X.flatMap(x=>x.quedas)})).filter(x=>x.Q.length&&x.X[0].len>0).sort((a,b)=>b.Q.length-a.Q.length).slice(0,8).map(({X,Q})=>faixa(X[0].nome,X[0].len,Q)));
 tabela('taparelhos',['Placa de vídeo','Jogadores','Corridas','Fps médio','1% pior','Reduziu a qualidade','Núcleos','Memória','Navegador','Sistema'],agrupa(C,x=>placa(ap(x).gpu)+ap(x).nav+ap(x).so).map(([,X])=>({X,p:f(X,'p1')})).sort((a,b)=>a.p-b.p).map(({X,p})=>{const a=ap(X[0]);return[placa(a.gpu),[...new Set(X.map(x=>x.quem))].join(', '),X.length,n1(f(X,'med')),n1(p),`${X.filter(x=>x.ajustes?.length).length} de ${X.length}`,a.nucleos||'',a.mem?a.mem+' GB':'',a.nav,a.so+(a.toque?', toque':'')]}));
 /* os dois lados do mesmo duelo ficam juntos */
 tabela('tduelos',['Quando','Jogador','Contra','Resultado','Trecho','Conectou em','Caminho','Roteador','Ping médio, pior','Variação','Perda','Maior vão','Fps'],agrupa(D,x=>x.sala||x.quem+x.em).flatMap(([,X])=>X.sort((a,b)=>(a.rodada||0)-(b.rodada||0)||a.quem.localeCompare(b.quem))).map(x=>[quando(x.em),x.quem,x.rival,x.res+(x.queda?` (${x.queda.como}${x.queda.s!=null?', metro '+x.queda.s:''})`:'')+(x.cam===undefined?`, etapa ${x.etapa}`:''),x.nome,x.ms?n1(x.ms/1000)+' s':'',x.cam,x.rot,x.ping?`${x.ping[0]}, ${x.ping[1]} ms`:'',x.ping?x.ping[2]+' ms':'',x.perda==null?'':n1(x.perda)+'%',x.vao?x.vao+' ms':'',x.fps?n1(x.fps.med):'']));
 tabela('tcorridas',['Quando','Jogador','Trecho','Clima','Fim','Tempo','Fps médio','1% pior','Pior queda','Tela'],C.slice(0,40).map(x=>{const q=x.quedas[0];return[quando(x.em),x.quem,x.nome,`${x.hora}, ${x.tempo}`,x.fim,x.seg+' s',n1(x.fps.med),n1(x.fps.p1),q?`${q.ms} ms no metro ${q.s}`:'',(x.tela||[]).slice(0,2).join('×')]}));
 tabela('terros',['Quando','Jogador','Trecho','Erro'],C.filter(x=>x.erros?.length).flatMap(x=>x.erros.map(e=>[quando(x.em),x.quem,x.nome,e])).slice(0,40))}
let dado='Trechos';
function telaDado(){const D=[...document.querySelectorAll('[data-dado]')];for(const e of D)e.hidden=e.dataset.dado!==dado;$('dabas').replaceChildren(...D.map(e=>cria('button',{'aria-pressed':String(e.dataset.dado===dado),onclick:()=>{dado=e.dataset.dado;telaDado()}},e.dataset.dado)))}telaDado();

/* ---------- Contas: criar e trocar senha ---------- */
const nomeDe=u=>(u.email||u.localId).replace(DOMINIO,'');
const sorteia=(n,A)=>{let s='';while(s.length<n)for(const b of crypto.getRandomValues(new Uint8Array(n)))if(b<256-256%A.length&&s.length<n)s+=A[b%A.length];return s};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_');
/* importa a conta com a senha já embaralhada: é o único caminho que aceita o escopo "firebase", bem mais restrito que o acesso geral ao Google Cloud */
async function grava(u,senha,troca){const sal=crypto.getRandomValues(new Uint8Array(16)),voltas=100000,k=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveBits']),h=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:voltas},k,256);
 const r=await nuvem(`${CONTAS}projects/${PROJETO}/accounts:batchCreate`,{hashAlgorithm:'PBKDF2_SHA256',rounds:voltas,sanityCheck:true,allowOverwrite:troca,users:[{...u,passwordHash:b64(h),salt:b64(sal)}]});
 if(r.error?.length)throw new Error(r.error[0].message||'RECUSADA');
 /* entra uma vez para provar que a senha funciona */
 if(!u.disabled)await pede(CONTAS+'accounts:signInWithPassword?key='+CHAVE,{corpo:{email:u.email,password:senha,returnSecureToken:false}}).catch(()=>{throw new Error('SENHA')})}
async function criaJogador(nome,senha){const email=nome+DOMINIO;await leContas();if(contas.some(u=>u.email===email))throw new Error('EXISTE');const em=String(Date.now());
 await grava({localId:sorteia(28,'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'),email,createdAt:em,passwordUpdatedAt:em},senha,false)}
/* regrava a mesma conta (mesmo uid) com a senha nova e derruba os acessos antigos; a data igual à da criação faz o jogo pedir uma senha pessoal */
async function trocaSenha(uid,senha){await leContas();const v=contas.find(u=>u.localId===uid);if(!v)throw new Error('SUMIU');const u={passwordUpdatedAt:+v.createdAt,validSince:String(Math.floor(Date.now()/1000))};
 for(const k of['localId','email','emailVerified','displayName','disabled','createdAt','lastLoginAt','customAttributes'])if(v[k]!==undefined)u[k]=v[k];await grava(u,senha,true);return nomeDe(v)}
const campoSenha=rot=>{const c=entrada(rot,{id:'csenha',required:true,minLength:6,maxLength:60,spellcheck:false},cria('button',{type:'button',onclick:()=>{$('csenha').value=sorteia(10,'abcdefghjkmnpqrstuvwxyz23456789')}},'Gerar'));return c};
const convite=(feito,nome,senha)=>({texto:`${feito}\nSenha: ${senha}`,copia:`Inverno 84: ${new URL('./',location.href).href}\nUsuário: ${nome}\nSenha: ${senha}`});
function jogadorNovo(){janela({titulo:'Novo jogador',texto:'No primeiro acesso, o jogo pede para a pessoa trocar a senha.',campos:[entrada('Usuário, só letras minúsculas e números',{id:'cnome',required:true,minLength:3,maxLength:20,pattern:'[a-z0-9]+',spellcheck:false}),campoSenha('Senha inicial')],ok:'Criar jogador',
 faz:async()=>{const n=lido1('cnome'),s=$('csenha').value;await criaJogador(n,s);await leContas().catch(()=>{});return convite(`Jogador ${n} criado.`,n,s)}})}
function senhaNova(uid){janela({titulo:`Trocar a senha de ${nomeUid(uid)}`,texto:'Use se a pessoa esqueceu a senha. Ela sai dos aparelhos em que entrou. Tempos e duelos continuam na conta.',campos:[campoSenha('Senha nova')],ok:'Trocar senha',faz:async()=>{const s=$('csenha').value,n=await trocaSenha(uid,s);return convite(`Senha de ${n} trocada.`,n,s)}})}
$('bnovo').onclick=()=>comGoogle(jogadorNovo);
/* não funciona dentro de outra página */
if(top===self)verifica();else diz('Abra esta página diretamente.');
