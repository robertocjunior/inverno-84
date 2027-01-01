'use strict';
/* ---------- Administração ----------
   Nada aqui é secreto. A marca em admins/{uid} só mostra o painel; quem autoriza de verdade é o Google: as chamadas abaixo
   só funcionam com a conta dona do projeto. A autorização fica nesta variável, some ao fechar a aba e vence em uma hora. */
const PROJETO='inverno-84',CHAVE='AIzaSyAQrou5646QcY2GxeR8WvliSs8yr49kago',DOMINIO='@inverno84.game',
 CLIENTE='', /* ID do cliente OAuth (Web); é público */
 ESCOPOS='https://www.googleapis.com/auth/firebase https://www.googleapis.com/auth/monitoring.read',
 CONTAS='https://identitytoolkit.googleapis.com/v1/';
const LIMITES=[['Leituras','document/read_count',50000],['Gravações','document/write_count',20000],['Exclusões','document/delete_count',20000]],DISCO=1073741824;
const $=id=>document.getElementById(id),num=v=>v.toLocaleString('pt-BR'),diz=t=>{$('estado').textContent=t};
let acesso=null,jogadores=[];
async function pede(url,{corpo,passe,metodo}={}){const r=await fetch(url,{method:metodo||(corpo?'POST':'GET'),headers:{...(corpo?{'Content-Type':'application/json'}:{}),...(passe?{Authorization:'Bearer '+passe}:{})},body:corpo&&JSON.stringify(corpo),credentials:'omit',signal:AbortSignal.timeout(20000)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(new Error(j.error?.message||'HTTP '+r.status),{http:r.status,motivo:j.error?.details?.find(d=>d.reason)?.reason||''});return j}
const nuvem=(url,corpo)=>{if(!acesso||acesso.ate<Date.now()){fecha('A autorização venceu. Confirme de novo.');return Promise.reject(Object.assign(new Error('VENCEU'),{avisado:true}))}return pede(url,{corpo,passe:acesso.t}).catch(e=>{if(e.http===401){fecha('A autorização venceu. Confirme de novo.');e.avisado=true}throw e})};
function fecha(t){acesso=null;jogadores=[];$('painel').hidden=true;$('lista').replaceChildren();$('porta').hidden=false;diz(t||'')}
const porque=e=>e.motivo==='SERVICE_DISABLED'?'Falta ativar a Cloud Monitoring API no projeto.':e.http===403?'Esta conta Google não tem acesso ao projeto.':e.http?'O Google recusou o pedido: '+e.message:'Sem conexão. Tente de novo.';

/* ---------- Entrada ---------- */
async function verifica(){let c=null;try{c=JSON.parse(localStorage.getItem('inverno84.conta'))}catch{}
 if(!c?.rt)return diz('Entre na sua conta pelo jogo antes de abrir esta página.');
 try{const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+CHAVE,{method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:c.rt}),credentials:'omit'});if(!r.ok)return diz('Entre de novo na sua conta pelo jogo.');
  const t=await r.json();await pede(`https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/admins/${encodeURIComponent(t.user_id)}`,{passe:t.id_token})}
 catch(e){return diz(e.http===403||e.http===404?'Esta página é só para administradores.':'Sem conexão. Recarregue a página.')}
 if(!CLIENTE)return diz('Falta configurar o acesso do Google (CLIENTE em js/admin.js).');diz('');$('porta').hidden=false}
$('bgoogle').onclick=()=>{if(!window.google?.accounts?.oauth2)return diz('O acesso do Google ainda não carregou. Espere um instante e tente de novo.');
 window.google.accounts.oauth2.initTokenClient({client_id:CLIENTE,scope:ESCOPOS,error_callback:()=>diz('A janela do Google foi fechada.'),callback:r=>{if(r.error||!window.google.accounts.oauth2.hasGrantedAllScopes(r,...ESCOPOS.split(' ')))return diz('Autorização incompleta. Marque as duas permissões na janela do Google.');
  acesso={t:r.access_token,ate:Date.now()+(r.expires_in-60)*1000};abrePainel()}}).requestAccessToken()};
async function abrePainel(){diz('Carregando...');try{await leJogadores();$('porta').hidden=true;$('painel').hidden=false;diz('')}catch(e){if(!e.avisado)fecha(porque(e));return}leUso()}

/* ---------- Jogadores ---------- */
async function leJogadores(){const L=[];let p='';do{const r=await nuvem(`${CONTAS}projects/${PROJETO}/accounts:batchGet?maxResults=1000${p&&'&nextPageToken='+encodeURIComponent(p)}`);L.push(...(r.users||[]));p=r.nextPageToken||''}while(p);
 jogadores=L.sort((a,b)=>b.createdAt-a.createdAt);const dia=v=>v?new Date(+v).toLocaleDateString('pt-BR'):'Nunca';$('total').textContent=num(L.length);
 $('lista').replaceChildren(...jogadores.map(u=>{const tr=document.createElement('tr');for(const t of[(u.email||u.localId).replace(DOMINIO,''),dia(u.createdAt),dia(u.lastLoginAt),u.disabled?'Desativado':'Ativo']){const td=document.createElement('td');td.textContent=t;tr.append(td)}return tr}))}
const sorteia=(n,A)=>{let s='';while(s.length<n)for(const b of crypto.getRandomValues(new Uint8Array(n)))if(b<256-256%A.length&&s.length<n)s+=A[b%A.length];return s};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_');
/* importa a conta com a senha já embaralhada: é o único caminho que aceita o escopo "firebase", bem mais restrito que o acesso geral ao Google Cloud */
async function criaJogador(nome,senha){const email=nome+DOMINIO;await leJogadores();if(jogadores.some(u=>u.email===email))throw new Error('EXISTE');
 const sal=crypto.getRandomValues(new Uint8Array(16)),voltas=100000,k=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveBits']),h=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:voltas},k,256),em=String(Date.now());
 const r=await nuvem(`${CONTAS}projects/${PROJETO}/accounts:batchCreate`,{hashAlgorithm:'PBKDF2_SHA256',rounds:voltas,sanityCheck:true,allowOverwrite:false,users:[{localId:sorteia(28,'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'),email,passwordHash:b64(h),salt:b64(sal),createdAt:em,passwordUpdatedAt:em}]});
 if(r.error?.length)throw new Error(r.error[0].message||'RECUSADA');
 /* entra uma vez para provar que a senha funciona */
 await pede(CONTAS+'accounts:signInWithPassword?key='+CHAVE,{corpo:{email,password:senha,returnSecureToken:false}}).catch(()=>{throw new Error('SENHA')})}
$('gera').onclick=()=>{$('senha').value=sorteia(10,'abcdefghjkmnpqrstuvwxyz23456789')};
let convite='';
$('novo').onsubmit=async e=>{e.preventDefault();const b=$('cria'),nome=$('nome').value.trim(),senha=$('senha').value;if(b.disabled)return;b.disabled=true;b.textContent='Criando...';$('erro').textContent='';$('pronto').hidden=true;
 try{await criaJogador(nome,senha);convite=`Inverno 84: ${new URL('./',location.href).href}\nUsuário: ${nome}\nSenha: ${senha}`;$('pronto').firstElementChild.textContent=`Jogador ${nome} criado.\nSenha inicial: ${senha}`;$('copia').textContent='Copiar convite';$('pronto').hidden=false;$('novo').reset()}
 catch(x){if(!x.avisado)$('erro').textContent=x.message==='EXISTE'?'Já existe um jogador com esse nome.':x.message==='SENHA'?'A conta foi criada, mas o teste de entrada falhou. Confira a lista antes de tentar de novo.':porque(x)}
 finally{b.disabled=false;b.textContent='Criar jogador';if(acesso)leJogadores().catch(()=>{})}};
$('copia').onclick=()=>navigator.clipboard.writeText(convite).then(()=>$('copia').textContent='Copiado',()=>$('copia').textContent='Não foi possível copiar');

/* ---------- Uso ---------- */
/* a cota diária renova à meia-noite do horário do Pacífico */
function desdeRenovacao(agora=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(agora).map(x=>[x.type,+x.value]));return p.hour*3600+p.minute*60+p.second}
async function serie(tipo,seg,soma){const fim=new Date(),q=new URLSearchParams({filter:`metric.type="firestore.googleapis.com/${tipo}"`,'interval.startTime':new Date(fim-seg*1000).toISOString(),'interval.endTime':fim.toISOString()});
 if(soma){q.set('aggregation.alignmentPeriod',seg+'s');q.set('aggregation.perSeriesAligner','ALIGN_SUM');q.set('aggregation.crossSeriesReducer','REDUCE_SUM')}
 const r=await nuvem(`https://monitoring.googleapis.com/v3/projects/${PROJETO}/timeSeries?${q}`);return(r.timeSeries||[]).reduce((s,t)=>{const v=t.points?.[0]?.value;return s+Number(v?.int64Value??v?.doubleValue??0)},0)}
function barra(nome,v,max,txt){const d=document.createElement('div'),l=document.createElement('div'),a=document.createElement('span'),b=document.createElement('b'),p=document.createElement('progress');d.className='item'+(v>=max*.8?' alto':'');a.textContent=nome;b.textContent=txt;p.max=max;p.value=Math.min(v,max);p.setAttribute('aria-label',nome);l.append(a,b);d.append(l,p);return d}
async function leUso(){const b=$('atualiza');b.disabled=true;$('uso').textContent='Carregando...';const seg=Math.max(60,desdeRenovacao());
 try{const V=await Promise.all([...LIMITES.map(l=>serie(l[1],seg,true)),serie('storage/data_and_index_storage_bytes',7200,false)]);
  const h=new Date(Date.now()+(86400-seg)*1000).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),f=document.createElement('p');f.className='dica';f.textContent=`A cota diária renova às ${h}.`;
  $('uso').replaceChildren(...LIMITES.map((l,i)=>barra(l[0],V[i],l[2],`${num(V[i])} de ${num(l[2])}`)),barra('Espaço usado',V[3],DISCO,`${(V[3]/1048576).toLocaleString('pt-BR',{maximumFractionDigits:1})} MB de 1.024 MB`),f)}
 catch(e){$('uso').textContent=e.avisado?'':porque(e)}finally{b.disabled=false}}
$('atualiza').onclick=leUso;
/* não funciona dentro de outra página */
if(top===self)verifica();else diz('Abra esta página diretamente.');
