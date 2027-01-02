'use strict';
/* ---------- Administração ----------
   Nada aqui é secreto. A marca em admins/{uid} só mostra o painel; quem autoriza de verdade é o Google: as chamadas abaixo
   só funcionam com a conta dona do projeto. A autorização fica nesta variável, some ao fechar a aba e vence em uma hora. */
const PROJETO='inverno-84',CHAVE='AIzaSyAQrou5646QcY2GxeR8WvliSs8yr49kago',DOMINIO='@inverno84.game',
 CLIENTE='1056042609734-qou97qbr66fs9sncovb3u2f13g7efp82.apps.googleusercontent.com', /* ID do cliente OAuth (Web); é público */
 ESCOPOS='https://www.googleapis.com/auth/firebase',
 CONTAS='https://identitytoolkit.googleapis.com/v1/';
const $=id=>document.getElementById(id),num=v=>v.toLocaleString('pt-BR'),diz=t=>{$('estado').textContent=t};
let acesso=null,jogadores=[];
async function pede(url,{corpo,passe,metodo}={}){const r=await fetch(url,{method:metodo||(corpo?'POST':'GET'),headers:{...(corpo?{'Content-Type':'application/json'}:{}),...(passe?{Authorization:'Bearer '+passe}:{})},body:corpo&&JSON.stringify(corpo),credentials:'omit',signal:AbortSignal.timeout(20000)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(new Error(j.error?.message||'HTTP '+r.status),{http:r.status});return j}
const nuvem=(url,corpo)=>{if(!acesso||acesso.ate<Date.now()){fecha('A autorização venceu. Confirme de novo.');return Promise.reject(Object.assign(new Error('VENCEU'),{avisado:true}))}return pede(url,{corpo,passe:acesso.t}).catch(e=>{if(e.http===401){fecha('A autorização venceu. Confirme de novo.');e.avisado=true}throw e})};
function fecha(t){acesso=null;jogadores=[];$('painel').hidden=true;for(const f of limpa)f();$('quem').replaceChildren();$('lista').replaceChildren();$('porta').hidden=false;diz(t||'')}
const porque=e=>e.http===403?'Esta conta Google não tem acesso ao projeto.':e.http?'O Google recusou o pedido: '+e.message:'Sem conexão. Tente de novo.';

/* ---------- Entrada ---------- */
async function verifica(){let c=null;try{c=JSON.parse(localStorage.getItem('inverno84.conta'))}catch{}
 if(!c?.rt)return diz('Entre na sua conta pelo jogo antes de abrir esta página.');
 try{const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+CHAVE,{method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:c.rt}),credentials:'omit'});if(!r.ok)return diz('Entre de novo na sua conta pelo jogo.');
  const t=await r.json();await pede(`https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/admins/${encodeURIComponent(t.user_id)}`,{passe:t.id_token})}
 catch(e){return diz(e.http===403||e.http===404?'Esta página é só para administradores.':'Sem conexão. Recarregue a página.')}
 $('testes').hidden=false;
 if(!CLIENTE)return diz('Falta configurar o acesso do Google (CLIENTE em js/admin.js).');diz('');$('porta').hidden=false}
$('bgoogle').onclick=()=>{if(!window.google?.accounts?.oauth2)return diz('O acesso do Google ainda não carregou. Espere um instante e tente de novo.');
 window.google.accounts.oauth2.initTokenClient({client_id:CLIENTE,scope:ESCOPOS,error_callback:()=>diz('A janela do Google foi fechada.'),callback:r=>{if(r.error||!window.google.accounts.oauth2.hasGrantedAllScopes(r,...ESCOPOS.split(' ')))return diz('Autorização incompleta. Aceite a permissão na janela do Google.');
  acesso={t:r.access_token,ate:Date.now()+(r.expires_in-60)*1000};abrePainel()}}).requestAccessToken()};
async function abrePainel(){diz('Carregando...');try{await leJogadores();$('porta').hidden=true;$('painel').hidden=false;diz('')}catch(e){if(!e.avisado)fecha(porque(e))}}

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
