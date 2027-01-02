'use strict';
/* ---------- Conta e ranking ----------
   Firebase pela API REST, sem SDK. A chave abaixo só identifica o projeto: quem protege os dados são o login
   e as regras em firebase/firestore.rules. Sem conta ou sem internet, o jogo funciona igual, só sem ranking. */
const NUVEM={chave:'AIzaSyAQrou5646QcY2GxeR8WvliSs8yr49kago',dominio:'@inverno84.game',
 login:'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword',troca:'https://identitytoolkit.googleapis.com/v1/accounts:update',dados:'https://identitytoolkit.googleapis.com/v1/accounts:lookup',renova:'https://securetoken.googleapis.com/v1/token',
 raiz:'projects/inverno-84/databases/(default)/documents',banco:'https://firestore.googleapis.com/v1/'};
/* conta: {uid,nome,rt}; a senha nunca é guardada */
let conta=store.get('conta'),passe=null,renovando=null,nuvem={},tracos={},ranks={},lideres={},chefe=false;
/* sem conta, um trecho e um veículo de cada categoria; com conta, todos os trechos, e os outros veículos se ganham nos circuitos */
const LIVRES={trechos:['fafe','rovaniemi','uyuni','jalapao','cacau'],carros:['lince','quattro','p206','t4','willys']};
const livre=e=>!e||depura||(STAGES.includes(e)?!!conta||LIVRES.trechos.includes(e.id):!CARS.includes(e)||LIVRES.carros.includes(e.id)||!!conta&&ganhou(e));
/* visitante começa por algo que pode usar */
function soLivres(){if(!livre(STAGES[cur]))cur=STAGES.findIndex(s=>livre(s)&&s.grupo===STAGES[cur].grupo);if(!livre(M))setCar(CLASSES.find(c=>c[1].includes(M))[1].find(livre)||CARS[0],E)}
let depois=null;
function pedeConta(){depois=tela;abre('conta');$('motivo').hidden=false}
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
async function pede(url,corpo,cab={},metodo='POST'){const r=await fetch(url,{method:metodo,headers:{'Content-Type':'application/json',...cab},body:corpo&&(typeof corpo==='string'?corpo:JSON.stringify(corpo)),signal:AbortSignal.timeout(12000)});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error((j.error||j[0]?.error)?.message||'HTTP '+r.status),{http:r.status});return j}
async function entra(nome,senha){nome=nome.trim().toLowerCase();if(nome.endsWith(NUVEM.dominio))nome=nome.slice(0,-NUVEM.dominio.length);
 const r=await pede(NUVEM.login+'?key='+NUVEM.chave,{email:nome+NUVEM.dominio,password:senha,returnSecureToken:true});
 conta={uid:r.localId,nome,rt:r.refreshToken};passe={id:r.idToken,ate:Date.now()+r.expiresIn*1000};store.set('conta',conta);carregaVeste();carregaNumeros();carregaCircuitos();carregaTelemetria();zeraConta();const c=conta;await sincroniza().catch(()=>{});if(conta!==c)throw Object.assign(new Error('PUNIDO'),{dito:textoPunicao||'Não foi possível entrar. Tente de novo.'})}
const zeraConta=()=>{chefe=false;noBanco={};campanha=false;prova=null;nuvem={};lideres={};tracos={};ranks={};duelos=[];duelosEm=0};
function sai(){desligaDebug();clearTimeout(salvaEm);guardaNumeros();conta=passe=duelo=null;carregaVeste();carregaNumeros();carregaCircuitos();carregaTelemetria();zeraConta();store.set('conta',null)}
/* o passe vale uma hora; renova sozinho e sai da conta se ela foi desativada ou a senha mudou */
async function token(){if(passe&&passe.ate>Date.now()+60000)return passe.id;const c=conta;
 return renovando??=pede(NUVEM.renova+'?key='+NUVEM.chave,'grant_type=refresh_token&refresh_token='+encodeURIComponent(c.rt),{'Content-Type':'application/x-www-form-urlencoded'})
  .then(r=>{if(conta===c){passe={id:r.id_token,ate:Date.now()+r.expires_in*1000};c.rt=r.refresh_token;store.set('conta',c)}return r.id_token},e=>{if(e.http===400&&conta===c){sai();telaConta();if(noPiloto())abre('conta')}throw e}).finally(()=>renovando=null)}
const banco=async(cam,corpo,metodo)=>pede(NUVEM.banco+NUVEM.raiz+cam,corpo,{Authorization:'Bearer '+await token()},metodo);
const tempo=d=>({uid:d.name.split('/').pop(),nome:d.fields.nome.stringValue,carro:d.fields.carro.stringValue,t:+(d.fields.t.doubleValue??d.fields.t.integerValue),sp:(d.fields.sp.arrayValue.values||[]).map(v=>+(v.doubleValue??v.integerValue))});
const num=v=>({doubleValue:+v.toFixed(3)}),txt=v=>({stringValue:v}),mil=v=>+v.toFixed(3);
const noTrecho=(s,tipo,uid)=>`${NUVEM.raiz}/trechos/${s.id}/${tipo}/${uid}`;
/* junta os tempos desta máquina com os da conta, nos dois sentidos */
/* a marca só mostra o botão; o painel em admin.html exige a conta Google dona do projeto */
async function leChefe(){const c=conta,ok=await banco('/admins/'+c.uid,undefined,'GET').then(()=>true,()=>false);if(conta===c){chefe=ok;telaConta();aplicaDebug()}}
/* ---------- Suspensão e banimento ----------
   As regras do banco é que bloqueiam; aqui o jogo só explica, sai da conta e apaga os tempos anulados pelo administrador. */
let textoPunicao='';
async function lePunicao(){const c=conta,f=await banco('/moderacao/'+c.uid,undefined,'GET').then(r=>r.fields,()=>null);if(conta!==c||!f)return null;
 for(const[id,v]of Object.entries(f.anulados?.mapValue?.fields||{})){const s=STAGES.find(s=>s.id===id),t=+(v.doubleValue??v.integerValue);if(s)for(const m of CARS){const b=store.get(recKey(s,m));if(b&&mil(b.t)<=t+.0005)store.set(recKey(s,m),null)}}
 const tipo=f.tipo.stringValue,ate=tipo==='suspenso'?Date.parse(f.ate.timestampValue):Infinity;return tipo&&ate>Date.now()+desvio?{tipo,ate,motivo:f.motivo.stringValue}:null}
function expulsa(p){textoPunicao=(p.tipo==='banido'?'Esta conta foi banida.':`Esta conta está suspensa até ${new Date(p.ate).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}.`)+(p.motivo?` Motivo: ${p.motivo}`:'');const naTela=mode==='menu'&&tela==='conta';sai();telaConta();if(!naTela){soLivres();abre('titulo');pop(esc(textoPunicao),[['Entendi','go',()=>pop()]])}}
async function sincroniza(){if(!conta)return;const eu=conta,p=await lePunicao();if(conta!==eu)return;if(p)return expulsa(p);leChefe();sincronizaVeste().catch(()=>{});sincronizaTelemetria().catch(()=>{});sincronizaNumeros().catch(()=>{});const cir=sincronizaCircuitos().catch(()=>{});const c=conta,r=await banco(':batchGet',{documents:STAGES.flatMap(s=>['tempos','fantasmas'].map(t=>noTrecho(s,t,c.uid))),mask:{fieldPaths:['nome','carro','t','sp']}});if(conta!==c)return;
 for(const x of r)if(x.found){const p=x.found.name.split('/'),id=p.at(-3);if(p.at(-2)==='fantasmas'){tracos[id]=+x.found.fields.t.doubleValue;continue}
  const d=tempo(x.found),s=STAGES.find(s=>s.id===id),m=CARS.find(m=>m.id===d.carro);nuvem[id]=d.t;
  if(s&&m&&!(mil(store.get(recKey(s,m))?.t??1e9)<=d.t))store.set(recKey(s,m),{t:d.t,sp:d.sp})}
 for(const s of STAGES){const b=melhor(s);if(b)await envia(s,b.c).catch(()=>{})}
 await cir;await escoa();await leDuelos().catch(()=>{});telaConta();if(noPiloto())telaNumeros()}
/* o tempo e o trajeto sobem juntos; se só falta o trajeto, sobe só ele */
async function envia(s,m){if(depura)return;const c=conta,b=store.get(recKey(s,m));if(!c||!b)return;const t=mil(b.t),n=nuvem[s.id]??1e9,g=b.g&&(typeof b.g==='string'?b.g:gravaTrajeto(b.g)),W=[];
 if(t<n)W.push({update:{name:noTrecho(s,'tempos',c.uid),fields:{nome:txt(c.nome),carro:txt(m.id),t:num(t),sp:{arrayValue:{values:b.sp.map(num)}}}}});
 const traco=g&&g.length<=200000&&t<=n&&tracos[s.id]!==t;
 if(traco)W.push({update:{name:noTrecho(s,'fantasmas',c.uid),fields:{nome:txt(c.nome),carro:txt(m.id),pintura:txt(b.e||TEAMS[0].id),t:num(t),g:txt(g)}}});
 if(!W.length)return;await banco(':commit',{writes:W});if(conta!==c)return;if(t<n){nuvem[s.id]=t;delete ranks[s.id];delete lideres[s.id]}if(traco)tracos[s.id]=t}
/* só o primeiro de cada trecho, guardado por cinco minutos */
const leLideres=()=>Promise.all(STAGES.filter(s=>!(Date.now()-lideres[s.id]?.em<300000)).map(async s=>{const c=conta,r=await banco(`/trechos/${s.id}:runQuery`,{structuredQuery:{from:[{collectionId:'tempos'}],orderBy:[{field:{fieldPath:'t'}}],limit:1}});if(conta!==c)return;const x=r.find(x=>x.document);lideres[s.id]={d:x?tempo(x.document):null,em:Date.now()}}));
/* dez melhores do trecho, guardados por um minuto */
async function ranking(s){const k=ranks[s.id];if(k&&Date.now()-k.em<60000)return k.l;
 const r=await banco(`/trechos/${s.id}:runQuery`,{structuredQuery:{from:[{collectionId:'tempos'}],orderBy:[{field:{fieldPath:'t'}}],limit:10}});
 const l=r.filter(x=>x.document).map(x=>tempo(x.document));ranks[s.id]={l,em:Date.now()};return l}
const tabelaRank=(l,n)=>!l.length?'<p>Ninguém correu aqui ainda.</p>':`<ol>${l.slice(0,n).map((d,i)=>`<li${d.uid===conta?.uid?' class="eu"':''}><b>${i+1}</b><span>${esc(d.nome)}<small>${esc(CARS.find(c=>c.id===d.carro)?.name||'')}</small></span><em>${fmt(d.t)}</em>${d.uid===conta?.uid?'':`<button data-rival="${i}">Desafiar</button>`}</li>`).join('')}</ol>`;
/* preenche um espaço .rank; ignora a resposta se a tela já mudou de trecho */
async function mostraRank(el,s,n,antes){if(!el)return;el.st=s;el.hidden=!conta;if(!conta)return;const v=el.vez=(el.vez||0)+1,ok=()=>el.isConnected&&el.vez===v;
 const k=ranks[s.id];el.innerHTML='<h4>Ranking</h4>'+(k&&!antes?tabelaRank(k.l,n):'<p>Carregando...</p>');
 try{if(antes)await antes.catch(()=>{});const l=await ranking(s);if(ok())el.innerHTML='<h4>Ranking</h4>'+tabelaRank(l,n)}catch{if(ok())el.innerHTML='<h4>Ranking</h4><p>Sem conexão com o ranking.</p>'}}

/* ---------- Tela ---------- */
function telaConta(){$('bconta').lastChild.textContent=conta?conta.nome:'';$('bconta').firstChild.textContent=conta?'Piloto':'Entrar';$('bconta').dataset.dica=conta?'Capacete, macacão, luvas, sapatilhas e senha.':'Entre para liberar os trechos, ganhar veículos e aparecer no ranking.';$('fconta').hidden=!!conta;$('btroca').hidden=!conta;$('quem').textContent=conta?conta.nome:'';$('bduelos').hidden=$('bcirc').hidden=!conta;$('badm').hidden=$('bdebug').hidden=!chefe||TOQUE;telaTelemetria();if(RECORDES)$('brec').hidden=!conta;const P=conta?pendentes():[];$('bduelos').lastChild.textContent=P.length||'';$('aviso').hidden=!P.length;if(P.length){const d=P[0];$('aviso').innerHTML=`<span><b>${esc(d.deNome)}</b> bateu seu tempo em ${esc(nomeTrecho(d.trecho))}</span><button class="alt">Revanche</button>`;$('aviso').lastChild.onclick=e=>desafia(d.trecho,d.de,d.deNome,e.target)}}
const ERROS={rede:'Sem conexão. Verifique a internet e tente de novo.',INVALID_LOGIN_CREDENTIALS:'Usuário ou senha incorretos.',INVALID_PASSWORD:'Usuário ou senha incorretos.',EMAIL_NOT_FOUND:'Usuário ou senha incorretos.',INVALID_EMAIL:'Usuário ou senha incorretos.',USER_DISABLED:'Esta conta está desativada.',TOO_MANY_ATTEMPTS_TRY_LATER:'Muitas tentativas. Espere alguns minutos e tente de novo.'};
$('fconta').onsubmit=async e=>{e.preventDefault();const b=$('bentra');if(b.disabled)return;b.disabled=true;b.textContent='Entrando...';$('erro').textContent='';if(textoPunicao){textoPunicao='';pop()}
 try{await entra($('usuario').value,$('senha').value);$('senha').value='';const nova=await senhaInicial();if(mode==='menu')soLivres();telaConta();if(mode==='menu'&&tela==='conta'){const t=depois;nova?pedeSenha(true):abre(t==='mapa'||t==='carro'?t:'titulo')}}
 catch(x){$('erro').textContent=x.dito||ERROS[x.message.split(' ')[0]]||(x.http?'Não foi possível entrar. Tente de novo.':ERROS.rede);$('senha').select()}
 finally{b.disabled=false;b.textContent='Entrar'}};
/* a senha ainda é a que o dono criou se nunca mudou desde a criação da conta */
const senhaInicial=async()=>{try{const u=(await pede(NUVEM.dados+'?key='+NUVEM.chave,{idToken:await token()})).users[0];return Math.abs(u.passwordUpdatedAt-u.createdAt)<5000}catch{return false}};
/* no primeiro acesso a pessoa acabou de entrar, então a senha atual não é pedida */
let deOnde='titulo',primeiraSenha=false;
function pedeSenha(primeira){primeiraSenha=primeira;deOnde=primeira||tela!=='opcoes'&&tela!=='piloto'?'titulo':tela;const f=$('fsenha');f.reset();$('nsuser').value=conta.nome;campoAtual(!primeira);$('nstxt').textContent=primeira?'Este é o seu primeiro acesso. Crie uma senha só sua.':'Os outros computadores em que você entrou vão pedir a senha nova.';$('nsvolta').textContent=primeira?'Agora não':'Voltar';$('nserro').textContent='';abre('novasenha');(primeira?$('nova'):$('atual')).focus()}
function campoAtual(v){$('latual').hidden=!v;$('atual').required=v}
async function trocaSenha(atual,nova){const c=conta;if(atual!==null){const r=await pede(NUVEM.login+'?key='+NUVEM.chave,{email:c.nome+NUVEM.dominio,password:atual,returnSecureToken:true});passe={id:r.idToken,ate:Date.now()+r.expiresIn*1000}}
 const r=await pede(NUVEM.troca+'?key='+NUVEM.chave,{idToken:await token(),password:nova,returnSecureToken:true});if(conta!==c)return;if(r.idToken)passe={id:r.idToken,ate:Date.now()+r.expiresIn*1000};if(r.refreshToken){c.rt=r.refreshToken;store.set('conta',c)}}
$('fsenha').onsubmit=async e=>{e.preventDefault();const b=$('bsalva'),er=$('nserro'),pedeAtual=!$('latual').hidden,a=$('atual').value,n=$('nova').value;if(b.disabled)return;er.textContent='';
 if(n.length<6)er.textContent='A senha nova precisa ter pelo menos 6 caracteres.';else if(n!==$('repete').value)er.textContent='As duas senhas novas são diferentes.';else if(pedeAtual&&a===n)er.textContent='A senha nova é igual à atual.';if(er.textContent)return;
 b.disabled=true;b.textContent='Salvando...';
 try{await trocaSenha(pedeAtual?a:null,n);$('fsenha').reset();telaConta();if(mode==='menu'&&tela==='novasenha'){if(primeiraSenha){primeiraSenha=false;return aposEntrar()}abre('piloto');$('trocada').hidden=false}}
 catch(x){const k=x.message.split(' ')[0];if(/TOO_OLD|TOKEN_EXPIRED|INVALID_ID_TOKEN/.test(k)){campoAtual(true);er.textContent='Por segurança, digite também a senha atual.'}else er.textContent=/INVALID_LOGIN|INVALID_PASSWORD/.test(k)?'Senha atual incorreta.':k==='WEAK_PASSWORD'?'Senha fraca. Use pelo menos 6 caracteres.':ERROS[k]||(x.http?'Não foi possível trocar a senha. Tente de novo.':ERROS.rede)}
 finally{b.disabled=false;b.textContent='Salvar senha'}};
$('bsenha').onclick=$('btroca').onclick=()=>conta&&pedeSenha(false);
$('badm').onclick=()=>{location.href='admin.html'};
$('bsair').onclick=async()=>{await Promise.race([enviaVeste(),new Promise(r=>setTimeout(r,2500))]);sai();soLivres();telaConta();abre('titulo')};
