'use strict';
/* ---------- Conta e ranking ----------
   Firebase pela API REST, sem SDK. A chave abaixo só identifica o projeto: quem protege os dados são o login
   e as regras em firebase/firestore.rules. Sem conta ou sem internet, o jogo funciona igual, só sem ranking. */
const NUVEM={chave:'AIzaSyAQrou5646QcY2GxeR8WvliSs8yr49kago',dominio:'@inverno84.game',
 login:'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword',renova:'https://securetoken.googleapis.com/v1/token',
 raiz:'projects/inverno-84/databases/(default)/documents',banco:'https://firestore.googleapis.com/v1/'};
/* conta: {uid,nome,rt}; a senha nunca é guardada */
let conta=store.get('conta'),passe=null,renovando=null,nuvem={},ranks={};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
async function pede(url,corpo,cab={},metodo='POST'){const r=await fetch(url,{method:metodo,headers:{'Content-Type':'application/json',...cab},body:corpo&&(typeof corpo==='string'?corpo:JSON.stringify(corpo)),signal:AbortSignal.timeout(12000)});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error((j.error||j[0]?.error)?.message||'HTTP '+r.status),{http:r.status});return j}
async function entra(nome,senha){nome=nome.trim().toLowerCase();if(nome.endsWith(NUVEM.dominio))nome=nome.slice(0,-NUVEM.dominio.length);
 const r=await pede(NUVEM.login+'?key='+NUVEM.chave,{email:nome+NUVEM.dominio,password:senha,returnSecureToken:true});
 conta={uid:r.localId,nome,rt:r.refreshToken};passe={id:r.idToken,ate:Date.now()+r.expiresIn*1000};store.set('conta',conta);nuvem={};ranks={};await sincroniza().catch(()=>{})}
function sai(){conta=passe=null;nuvem={};ranks={};store.set('conta',null)}
/* o passe vale uma hora; renova sozinho e sai da conta se ela foi desativada ou a senha mudou */
async function token(){if(passe&&passe.ate>Date.now()+60000)return passe.id;const c=conta;
 return renovando??=pede(NUVEM.renova+'?key='+NUVEM.chave,'grant_type=refresh_token&refresh_token='+encodeURIComponent(c.rt),{'Content-Type':'application/x-www-form-urlencoded'})
  .then(r=>{if(conta===c){passe={id:r.id_token,ate:Date.now()+r.expires_in*1000};c.rt=r.refresh_token;store.set('conta',c)}return r.id_token},e=>{if(e.http===400&&conta===c){sai();telaConta()}throw e}).finally(()=>renovando=null)}
const banco=async(cam,corpo,metodo)=>pede(NUVEM.banco+NUVEM.raiz+cam,corpo,{Authorization:'Bearer '+await token()},metodo);
const tempo=d=>({uid:d.name.split('/').pop(),nome:d.fields.nome.stringValue,carro:d.fields.carro.stringValue,t:+(d.fields.t.doubleValue??d.fields.t.integerValue),sp:(d.fields.sp.arrayValue.values||[]).map(v=>+(v.doubleValue??v.integerValue))});
/* junta os tempos desta máquina com os da conta, nos dois sentidos */
async function sincroniza(){if(!conta)return;const c=conta,r=await banco(':batchGet',{documents:STAGES.map(s=>`${NUVEM.raiz}/trechos/${s.id}/tempos/${c.uid}`)});if(conta!==c)return;
 for(const x of r)if(x.found){const d=tempo(x.found),id=x.found.name.split('/').at(-3),s=STAGES.find(s=>s.id===id),m=CARS.find(m=>m.id===d.carro);nuvem[id]=d.t;
  if(s&&m&&!(store.get(recKey(s,m))?.t<=d.t))store.set(recKey(s,m),{t:d.t,sp:d.sp})}
 for(const s of STAGES){const b=melhor(s);if(b)await envia(s,b.c).catch(()=>{})}}
async function envia(s,m){const c=conta,b=store.get(recKey(s,m));if(!c||!b||b.t>=(nuvem[s.id]??1e9))return;const n=v=>({doubleValue:+v.toFixed(3)});if(+b.t.toFixed(3)>=(nuvem[s.id]??1e9))return;
 await banco(`/trechos/${s.id}/tempos/${c.uid}`,{fields:{nome:{stringValue:c.nome},carro:{stringValue:m.id},t:n(b.t),sp:{arrayValue:{values:b.sp.map(n)}}}},'PATCH');if(conta===c){nuvem[s.id]=b.t;delete ranks[s.id]}}
/* dez melhores do trecho, guardados por um minuto */
async function ranking(s){const k=ranks[s.id];if(k&&Date.now()-k.em<60000)return k.l;
 const r=await banco(`/trechos/${s.id}:runQuery`,{structuredQuery:{from:[{collectionId:'tempos'}],orderBy:[{field:{fieldPath:'t'}}],limit:10}});
 const l=r.filter(x=>x.document).map(x=>tempo(x.document));ranks[s.id]={l,em:Date.now()};return l}
const tabelaRank=(l,n)=>!l.length?'<p>Ninguém correu aqui ainda.</p>':`<ol>${l.slice(0,n).map((d,i)=>`<li${d.uid===conta?.uid?' class="eu"':''}><b>${i+1}</b><span>${esc(d.nome)}<small>${esc(CARS.find(c=>c.id===d.carro)?.name||'')}</small></span><em>${fmt(d.t)}</em></li>`).join('')}</ol>`;
/* preenche um espaço .rank; ignora a resposta se a tela já mudou de trecho */
async function mostraRank(el,s,n,antes){if(!el)return;el.hidden=!conta;if(!conta)return;const v=el.vez=(el.vez||0)+1,ok=()=>el.isConnected&&el.vez===v;
 const k=ranks[s.id];el.innerHTML='<h4>Ranking</h4>'+(k&&!antes?tabelaRank(k.l,n):'<p>Carregando...</p>');
 try{if(antes)await antes.catch(()=>{});const l=await ranking(s);if(ok())el.innerHTML='<h4>Ranking</h4>'+tabelaRank(l,n)}catch{if(ok())el.innerHTML='<h4>Ranking</h4><p>Sem conexão com o ranking.</p>'}}

/* ---------- Tela ---------- */
function telaConta(){$('bconta').lastChild.textContent=conta?conta.nome:'';$('bconta').firstChild.textContent=conta?'Conta':'Entrar';$('fconta').hidden=!!conta;$('dentro').hidden=!conta;$('quem').textContent=conta?conta.nome:''}
const ERROS={INVALID_LOGIN_CREDENTIALS:'Usuário ou senha incorretos.',INVALID_PASSWORD:'Usuário ou senha incorretos.',EMAIL_NOT_FOUND:'Usuário ou senha incorretos.',INVALID_EMAIL:'Usuário ou senha incorretos.',USER_DISABLED:'Esta conta está desativada.',TOO_MANY_ATTEMPTS_TRY_LATER:'Muitas tentativas. Espere alguns minutos e tente de novo.'};
$('fconta').onsubmit=async e=>{e.preventDefault();const b=$('bentra');if(b.disabled)return;b.disabled=true;b.textContent='Entrando...';$('erro').textContent='';
 try{await entra($('usuario').value,$('senha').value);$('senha').value='';telaConta();if(mode==='menu'&&tela==='conta')abre('titulo')}
 catch(x){$('erro').textContent=ERROS[x.message.split(' ')[0]]||(x.http?'Não foi possível entrar. Tente de novo.':'Sem conexão. Verifique a internet e tente de novo.');$('senha').select()}
 finally{b.disabled=false;b.textContent='Entrar'}};
$('bsair').onclick=()=>{sai();telaConta();foco()};
