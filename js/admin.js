'use strict';
/* ---------- Administração ----------
   Nada aqui é secreto. A marca em admins/{uid} só mostra o painel; quem autoriza de verdade é o Google: as chamadas abaixo
   só funcionam com a conta dona do projeto. A autorização fica nesta variável, some ao fechar a aba e vence em uma hora. */
const PROJETO='inverno-84',CHAVE='AIzaSyAQrou5646QcY2GxeR8WvliSs8yr49kago',DOMINIO='@inverno84.game',
 CLIENTE='1056042609734-qou97qbr66fs9sncovb3u2f13g7efp82.apps.googleusercontent.com', /* ID do cliente OAuth (Web); é público */
 ESCOPOS='https://www.googleapis.com/auth/firebase',
 CONTAS='https://identitytoolkit.googleapis.com/v1/';
const $=id=>document.getElementById(id),num=v=>v.toLocaleString('pt-BR'),diz=t=>{$('estado').textContent=t};
let acesso=null,jogadores=[],passeJogo='';
async function pede(url,{corpo,passe,metodo}={}){const r=await fetch(url,{method:metodo||(corpo?'POST':'GET'),headers:{...(corpo?{'Content-Type':'application/json'}:{}),...(passe?{Authorization:'Bearer '+passe}:{})},body:corpo&&JSON.stringify(corpo),credentials:'omit',signal:AbortSignal.timeout(20000)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(new Error(j.error?.message||'HTTP '+r.status),{http:r.status});return j}
const nuvem=(url,corpo)=>{if(!acesso||acesso.ate<Date.now()){fecha('A autorização venceu. Confirme de novo.');return Promise.reject(Object.assign(new Error('VENCEU'),{avisado:true}))}return pede(url,{corpo,passe:acesso.t}).catch(e=>{if(e.http===401){fecha('A autorização venceu. Confirme de novo.');e.avisado=true}throw e})};
function fecha(t){acesso=null;jogadores=[];$('painel').hidden=true;for(const f of limpa)f();$('quem').replaceChildren();$('lista').replaceChildren();$('porta').hidden=false;diz(t||'')}
const porque=e=>e.http===403?'Esta conta Google não tem acesso ao projeto.':e.http?'O Google recusou o pedido: '+e.message:'Sem conexão. Tente de novo.';

/* ---------- Entrada ---------- */
/* mesmo critério de celular e tablet do jogo (TOQUE, em js/toque.js) */
const CELULAR=matchMedia('(pointer:coarse) and (hover:none)').matches||/Android|iPhone|iPod|iPad|Mobile/i.test(navigator.userAgent);
async function verifica(){if(CELULAR)return diz('A administração só funciona no computador.');let c=null;try{c=JSON.parse(localStorage.getItem('inverno84.conta'))}catch{}
 if(!c?.rt)return diz('Entre na sua conta pelo jogo antes de abrir esta página.');
 try{const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+CHAVE,{method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:c.rt}),credentials:'omit'});if(!r.ok)return diz('Entre de novo na sua conta pelo jogo.');
  const t=await r.json();await pede(`https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/admins/${encodeURIComponent(t.user_id)}`,{passe:t.id_token});passeJogo=t.id_token}
 catch(e){return diz(e.http===403||e.http===404?'Esta página é só para administradores.':'Sem conexão. Recarregue a página.')}
 $('testes').hidden=$('desempenho').hidden=false;leDesempenho();
 if(!CLIENTE)return diz('Falta configurar o acesso do Google (CLIENTE em js/admin.js).');diz('');$('porta').hidden=false}
$('bgoogle').onclick=()=>{if(!window.google?.accounts?.oauth2)return diz('O acesso do Google ainda não carregou. Espere um instante e tente de novo.');
 window.google.accounts.oauth2.initTokenClient({client_id:CLIENTE,scope:ESCOPOS,error_callback:()=>diz('A janela do Google foi fechada.'),callback:r=>{if(r.error||!window.google.accounts.oauth2.hasGrantedAllScopes(r,...ESCOPOS.split(' ')))return diz('Autorização incompleta. Aceite a permissão na janela do Google.');
  acesso={t:r.access_token,ate:Date.now()+(r.expires_in-60)*1000};abrePainel()}}).requestAccessToken()};
async function abrePainel(){diz('Carregando...');try{await leJogadores();$('porta').hidden=true;$('painel').hidden=false;diz('')}catch(e){if(!e.avisado)fecha(porque(e))}}

/* ---------- Desempenho ----------
   Lê a telemetria de quem permitiu. Basta a marca de administrador; não precisa da autorização do Google. */
const n1=v=>v==null?'':(Math.round(v*10)/10).toLocaleString('pt-BR'),media=L=>L.length?L.reduce((a,b)=>a+b,0)/L.length:null,quando=e=>new Date(e).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const agrupa=(L,k)=>{const M=new Map;for(const x of L){const q=k(x);M.has(q)?M.get(q).push(x):M.set(q,[x])}return[...M]};
/* tudo entra como texto, nunca como HTML */
function tabela(id,cab,linhas){const t=$(id),linha=(L,tag)=>{const tr=document.createElement('tr');for(const v of L){const c=document.createElement(tag);c.textContent=v??'';tr.append(c)}return tr},h=document.createElement('thead'),b=document.createElement('tbody');h.append(linha(cab,'th'));b.append(...(linhas.length?linhas:[['Nada ainda']]).map(l=>linha(l,'td')));t.replaceChildren(h,b)}
const placa=g=>String(g||'não informada').replace(/^ANGLE \((.*)\)$/,'$1').replace(/^[^,]+, /,'').replace(/ (Direct3D|OpenGL|Vulkan|\(0x).*$/,'');
function faixa(nome,len,Q){const N=50,V=Array(N).fill(0);for(const q of Q)if(q.s>=0)V[Math.min(N-1,Math.floor(q.s/len*N))]++;const S='http://www.w3.org/2000/svg',g=document.createElementNS(S,'svg'),m=Math.max(1,...V),p=document.createElement('p'),d=document.createElement('div');g.setAttribute('viewBox','0 0 500 60');g.setAttribute('role','img');
 const pior=V.indexOf(Math.max(...V));g.setAttribute('aria-label',`${nome}: ${Q.length} quedas, mais perto do metro ${Math.round((pior+.5)/N*len)}`);V.forEach((v,i)=>{const r=document.createElementNS(S,'rect'),h=v?6+v/m*52:2,t=document.createElementNS(S,'title');r.setAttribute('x',i*10+1);r.setAttribute('width',8);r.setAttribute('y',60-h);r.setAttribute('height',h);if(v)r.setAttribute('class','q');t.textContent=`Metro ${Math.round(i/N*len)} a ${Math.round((i+1)/N*len)}: ${v}`;r.append(t);g.append(r)});
 p.textContent=`${nome}: ${Q.length} quedas, pior ponto perto do metro ${Math.round((pior+.5)/N*len)}`;d.append(p,g);return d}
async function leDesempenho(){const b=$('atualiza');b.disabled=true;$('dtxt').textContent='Carregando...';
 try{const R=await pede(`https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents:runQuery`,{passe:passeJogo,corpo:{structuredQuery:{from:[{collectionId:'telemetria'}],orderBy:[{field:{fieldPath:'em'},direction:'DESCENDING'}],limit:400}}});
  const L=R.filter(x=>x.document).map(({document:{fields:f}})=>{try{const d=JSON.parse(f.d.stringValue);return d&&typeof d==='object'?{...d,quem:f.nome.stringValue,tipo:f.tipo.stringValue,em:Date.parse(f.em.timestampValue)}:null}catch{return null}}).filter(Boolean);
  mostraDesempenho(L)}
 catch(e){$('dados').hidden=true;$('dtxt').textContent=e.http===403?'O banco recusou. Publique as regras de firebase/firestore.rules no console, ou recarregue a página se ela ficou aberta por mais de uma hora.':e.http||e.name==='TypeError'||e.name==='TimeoutError'?porque(e):'Os dados vieram em um formato inesperado.'}
 finally{b.disabled=false}}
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
$('atualiza').onclick=()=>passeJogo&&leDesempenho();

/* ---------- Jogadores ---------- */
const nomeDe=u=>(u.email||u.localId).replace(DOMINIO,'');
async function leJogadores(){const L=[];let p='';do{const r=await nuvem(`${CONTAS}projects/${PROJETO}/accounts:batchGet?maxResults=1000${p&&'&nextPageToken='+encodeURIComponent(p)}`);L.push(...(r.users||[]));p=r.nextPageToken||''}while(p);
 jogadores=L.sort((a,b)=>b.createdAt-a.createdAt);const dia=v=>v?new Date(+v).toLocaleDateString('pt-BR'):'Nunca';$('total').textContent=num(L.length);
 const q=$('quem'),era=q.value;q.replaceChildren(new Option('Escolha',''),...jogadores.filter(u=>u.email).map(u=>new Option(nomeDe(u),u.localId)));q.value=jogadores.some(u=>u.localId===era)?era:'';
 $('lista').replaceChildren(...jogadores.map(u=>{const tr=document.createElement('tr');for(const t of[nomeDe(u),dia(u.createdAt),dia(u.lastLoginAt),u.disabled?'Desativado':'Ativo']){const td=document.createElement('td');td.textContent=t;tr.append(td)}return tr}))}
const sorteia=(n,A)=>{let s='';while(s.length<n)for(const b of crypto.getRandomValues(new Uint8Array(n)))if(b<256-256%A.length&&s.length<n)s+=A[b%A.length];return s};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_');
/* importa a conta com a senha já embaralhada: é o único caminho que aceita o escopo "firebase", bem mais restrito que o acesso geral ao Google Cloud */
async function grava(u,senha,troca){const sal=crypto.getRandomValues(new Uint8Array(16)),voltas=100000,k=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveBits']),h=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:voltas},k,256);
 const r=await nuvem(`${CONTAS}projects/${PROJETO}/accounts:batchCreate`,{hashAlgorithm:'PBKDF2_SHA256',rounds:voltas,sanityCheck:true,allowOverwrite:troca,users:[{...u,passwordHash:b64(h),salt:b64(sal)}]});
 if(r.error?.length)throw new Error(r.error[0].message||'RECUSADA');
 /* entra uma vez para provar que a senha funciona */
 if(!u.disabled)await pede(CONTAS+'accounts:signInWithPassword?key='+CHAVE,{corpo:{email:u.email,password:senha,returnSecureToken:false}}).catch(()=>{throw new Error('SENHA')})}
async function criaJogador(nome,senha){const email=nome+DOMINIO;await leJogadores();if(jogadores.some(u=>u.email===email))throw new Error('EXISTE');const em=String(Date.now());
 await grava({localId:sorteia(28,'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'),email,createdAt:em,passwordUpdatedAt:em},senha,false)}
/* regrava a mesma conta (mesmo uid) com a senha nova e derruba os acessos antigos; a data igual à da criação faz o jogo pedir uma senha pessoal */
async function trocaSenha(uid,senha){await leJogadores();const v=jogadores.find(u=>u.localId===uid);if(!v)throw new Error('SUMIU');const u={passwordUpdatedAt:+v.createdAt,validSince:String(Math.floor(Date.now()/1000))};
 for(const k of['localId','email','emailVerified','displayName','disabled','createdAt','lastLoginAt','customAttributes'])if(v[k]!==undefined)u[k]=v[k];await grava(u,senha,true);return nomeDe(v)}
const ERROS={EXISTE:'Já existe um jogador com esse nome.',SENHA:'A senha foi gravada, mas o teste de entrada falhou. Tente entrar no jogo com ela antes de repetir.',SUMIU:'Esse jogador não existe mais.'};
/* os dois formulários funcionam igual: gera, grava, mostra o resultado e deixa copiar */
function formulario({form,campo,gera,botao,erro,pronto,copia,faz,feito}){let texto='';const b=$(botao),rotulo=b.textContent,caixa=$(pronto),c=$(copia),r2=c.textContent;
 $(gera).onclick=()=>{$(campo).value=sorteia(10,'abcdefghjkmnpqrstuvwxyz23456789')};
 $(form).onsubmit=async e=>{e.preventDefault();if(b.disabled)return;const senha=$(campo).value;b.disabled=true;b.textContent='Salvando...';$(erro).textContent='';caixa.hidden=true;
  try{const nome=await faz(senha);texto=`Inverno 84: ${new URL('./',location.href).href}\nUsuário: ${nome}\nSenha: ${senha}`;caixa.firstElementChild.textContent=`${feito(nome)}\nSenha: ${senha}`;c.textContent=r2;caixa.hidden=false;$(form).reset()}
  catch(x){if(!x.avisado)$(erro).textContent=ERROS[x.message]||porque(x)}
  finally{b.disabled=false;b.textContent=rotulo;if(acesso)leJogadores().catch(()=>{})}};
 c.onclick=()=>navigator.clipboard.writeText(texto).then(()=>c.textContent='Copiado',()=>c.textContent='Não foi possível copiar');
 return()=>{texto='';caixa.hidden=true;caixa.firstElementChild.textContent='';$(form).reset()}}
const limpa=[formulario({form:'novo',campo:'senha',gera:'gera',botao:'cria',erro:'erro',pronto:'pronto',copia:'copia',faz:async s=>{const n=$('nome').value.trim();await criaJogador(n,s);return n},feito:n=>`Jogador ${n} criado.`}),
 formulario({form:'troca',campo:'outra',gera:'gera2',botao:'salva',erro:'erro2',pronto:'pronto2',copia:'copia2',faz:s=>trocaSenha($('quem').value,s),feito:n=>`Senha de ${n} trocada.`})];
/* não funciona dentro de outra página */
if(top===self)verifica();else diz('Abra esta página diretamente.');
