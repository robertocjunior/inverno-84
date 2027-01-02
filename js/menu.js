'use strict';
/* ---------- Telas ----------
   titulo > mapa > carro > pintura > corrida. gar liga o carro parado girando; fora dele o carro anda sozinho no trecho escolhido */
let tela='titulo',aba={},troca=0,era0='';
const PASSOS=[['mapa','Trecho'],['carro','Veículo'],['pintura','Pintura']],passo=()=>PASSOS.findIndex(p=>p[0]===tela);
const km=s=>(s.len/1000).toFixed(1).replace('.',',')+' km';
const melhor=s=>CARS.reduce((a,c)=>{const b=store.get(recKey(s,c));return b&&(!a||b.t<a.t)?{t:b.t,c}:a},null);
function show(m){mode=m;if(m==='pause')$('ptx').textContent=`${T.st.name}, ${M.name}${T.cl?'. '+T.cl.rotulo:''}`;document.body.classList.toggle('run',m==='run'||m==='count');for(const k of['titulo','opcoes','recordes','conta','piloto','duelos','novasenha','tutorial','creditos','convite','telemetria','veto','vespera','camp','podio','rota','premio','box'])$(k).hidden=m!=='menu'||tela!==k;$('sel').hidden=m!=='menu'||passo()<0;$('pause').hidden=m!=='pause';$('fim').hidden=m!=='end'||vendo;$('assiste').hidden=m!=='end'||!vendo;$('hud').hidden=!(m==='run'||m==='count')}
function passeio(){clearFx();place(PRE+20+Math.random()*T.st.len*.6);C.vx=Math.sin(C.a)*22;C.vz=Math.cos(C.a)*22;snapCam()}
/* a tela do piloto usa sempre um trecho de dia, para as cores aparecerem certas */
const DE_DIA=STAGES.find(s=>s.id==='fafe');
function abre(t){if(t==='mapa'&&campanha)t='rota';limpaPremio();fechaMedida('saiu');if(t==='conta'&&conta)t='piloto';else if(t==='piloto'&&!conta)t='conta';encerraAula();guardaNumeros();dano=null;const era=gar;if(t==='piloto'){editando=false;escolheCarroPiloto()}tela=t;const fluxo=t==='box'||PASSOS.some(p=>p[0]===t);if(t!=='carro'&&t!=='pintura'&&t!=='box')duelo=null;if(vivo||!fluxo)campeao=false;if(vivo||!fluxo&&t!=='rota')campanha=false;gar=t==='carro'||t==='pintura'||t==='piloto'||t==='box'||t==='podio';cala();clearTimeout(troca);if(t!=='piloto')load(cur);else if(T.st!==DE_DIA||T.cl)build(DE_DIA);if(t!==era0)camP.r=0;era0=t;
 if(t==='box'||t==='podio'){t==='box'?montaBox():montaPodio();abre.st=null}
 else if(gar){if(!era||mode!=='menu'||T.st!==abre.st){clearFx();place(PRE+24);cam.g=0}}else if(era||mode!=='menu'||T.st!==abre.st)passeio();abre.st=T.st;
 if(t==='mapa')aba.mapa=STAGES[cur].grupo;if(t==='carro')aba.carro=CLASSES.find(c=>c[1].includes(M))[0];
 show('menu');if(passo()>=0)desenha();if(t==='recordes')recordes();if(t==='opcoes'){opcoes();abreComandos()}if(t==='conta'||t==='titulo')telaConta();if(t==='titulo')perguntaTelemetria();if(t==='opcoes')$('btroca').hidden=!conta;if(t==='duelos'){telaDuelos(true);if(conta)abreOnline()}if(t==='veto')telaVeto();if(t==='camp')telaCamp();if(t==='podio')telaPodio();if(t==='box')telaBox();if(t==='rota')telaRota();if(t==='tutorial')telaTutorial();if(t==='piloto'){telaPiloto();telaNumeros();enviaNumeros()}$('trocada').hidden=$('motivo').hidden=true;if(t!=='conta')depois=null;$('rmapa').hidden=!conta||t!=='mapa';foco()}
function foco(){const s=[...document.querySelectorAll('.screen')].find(e=>!e.hidden);const v=q=>[...s?.querySelectorAll(q)||[]].find(e=>e.offsetParent);(v('#lista [aria-pressed=true],#plista [aria-pressed=true]')||v(TOQUE?'.go:not(:disabled),[data-foco]:not(input)':'.go:not(:disabled),[data-foco]')||v('button:not(:disabled)'))?.focus({preventScroll:tela==='recordes'});if(tela==='recordes')$('rolarec').scrollTop=0}
const volta=()=>vivo?perguntaSair():tela==='premio'?saiPremio():tela==='box'?abre('pintura'):noPiloto()&&editando?editaPiloto(false):campeao&&tela==='mapa'?abre('duelos'):tela==='novasenha'&&primeiraSenha?aposEntrar():abre(tela==='novasenha'?deOnde:tela==='tutorial'||tela==='creditos'?'opcoes':passo()>0?PASSOS[passo()-1][0]:'titulo'),avanca=()=>{audio();if(vivo)return confirmaCarro();if(campeao&&tela==='mapa')return desafiaCampeao();if(!livre(TELAS[tela].atual()))return conta?trancado(M):pedeConta();passo()<2?abre(PASSOS[passo()+1][0]):abre('box')};
/* cada passo: abas, itens da aba, item atual e como escolher */
const TELAS={
 mapa:{abas:GRUPOS,itens:()=>STAGES.filter(s=>s.grupo===aba.mapa),atual:()=>STAGES[cur],linha:s=>`${selosTrecho(s)}<b>${s.name}</b><span>${campeao?linhaCampeao(s):s.sub}</span>`,ok:'Escolher veículo',
  usa(s){cur=STAGES.indexOf(s);clearTimeout(troca);troca=setTimeout(()=>{load(cur);abre.st=T.st;passeio();infoMapa();rankMapa()},140)}},
 carro:{abas:CLASSES.map(c=>c[0]),itens:()=>CLASSES.find(c=>c[0]===aba.carro)[1],atual:()=>M,linha:c=>`<b>${c.name}</b>${semTrecho()?selosVeiculo(c):selosCarro(c,STAGES[cur])}`,ok:'Escolher pintura',usa:c=>setCar(c,E)},
 pintura:{abas:null,itens:()=>TEAMS,atual:()=>E,linha:e=>`<b>${e.name}</b><i>${(p=>[p.a,p.b,p.c])(paint(M,e)).map(c=>`<u style="background:${c}"></u>`).join('')}</i>`,ok:'Ir para o box',usa:e=>setCar(M,e)}};
function desenha(){const t=TELAS[tela],a=t.atual(),p=passo();
 $('passos').innerHTML=vivo?passosVivo():PASSOS.map(([k,n],i)=>`<li${i===p?' aria-current="step"':''}><button data-p="${k}"${i>p?' disabled':''}>${i+1}. ${n}${i<p?`<span>${i?M.name:STAGES[cur].name}</span>`:''}</button></li>`).join('');
 $('abas').hidden=!t.abas;$('abas').innerHTML=(t.abas||[]).map(n=>`<button data-aba="${n}" aria-pressed="${n===aba[tela]}">${n}</button>`).join('');
 $('lista').className=tela;$('lista').innerHTML=t.itens().map((e,i)=>`<button data-i="${i}" aria-pressed="${e===a}"${livre(e)?'':` class="trava" title="${conta?'Vença '+origem(e).name:'Precisa de conta'}"`}>${t.linha(e)}</button>`).join('');botaoOk();if(tela==='mapa'){infoMapa();rankMapa()}else infoCarro();if(TOQUE)$('lista').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})}
/* o ranking fica fora do #info para não recarregar a cada redesenho */
const rankMapa=()=>mostraRank($('rmapa'),STAGES[cur],5);
const botaoOk=()=>{const t=TELAS[tela];const tem=livre(t.atual());$('ok').disabled=!tem&&!!vivo;$('ok').textContent=!tem&&conta?vivo?'Falta ganhar':'Como ganhar':vivo?'Confirmar':campeao&&tela==='mapa'?'Desafiar campeão':livre(t.atual())?t.ok:'Entrar para liberar'};
function infoMapa(){const s=STAGES[cur],b=melhor(s),pronto=T?.st===s;let d='',vb='0 0 100 40',ini='',n='';
 if(pronto){const P=[];for(let i=PRE/DS|0;i<=T.fin/DS;i+=5)P.push([T.Z[i],T.X[i]]);const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,m=w*.03;
  vb=`${x0-m} ${y0-m} ${w+2*m} ${h+2*m}`;d='M'+P.map(p=>p.map(v=>v.toFixed(0)).join(' ')).join('L');const c=(p,k)=>`<circle class="${k}" cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}" r="${(w*.014).toFixed(0)}"/>`;ini=c(P[0],'ini')+c(P.at(-1),'fin');n=T.notes.filter(q=>q.g).length}
 $('info').innerHTML=`${campeao?fichaCampeao(s):''}<h3>${s.name}</h3><p>${s.txt}</p><div class="traco"><svg viewBox="${vb}" role="img" aria-label="Traçado de ${s.name}"><path d="${d}"/>${ini}</svg><span>${pronto&&T.cl?T.cl.rotulo:''}</span></div><dl><div><dt>Piso${selosTrecho(s)}</dt><dd>${s.piso}</dd></div><div><dt>Extensão</dt><dd>${km(s)}</dd></div><div><dt>Curvas</dt><dd>${n||'...'}</dd></div>${RECORDES?`<div><dt>Recorde</dt><dd>${b?fmt(b.t):'Sem tempo'}</dd></div>`:''}</dl>`}
const barras=c=>[['Velocidade',(c.vm-38)/13],['Arranque',(c.ac-8)/6.4],['Aderência',(c.gr-c.sl*.5-1.6)/1.8],['Agilidade',(c.tw-1.1)/1.1],['Fora de estrada',1.3-(c.of||1)*.95]];
function fichaTerreno(){const s=STAGES[cur],ok=!semTrecho()&&combina(M,s);return`<div class="terreno${ok?' ok':''}">${semTrecho()?selosVeiculo(M):selosCarro(M,s)}<span>${ok?'Rende mais neste trecho':'Bom em '+doCarro(M).map(t=>TERRENOS[t][0].toLowerCase()).join(', ')}</span></div>`}
function infoCarro(){const b=store.get(recKey(STAGES[cur]));
 $('info').innerHTML=`${duelo?`<p class="contra">Duelo contra <b>${esc(duelo.nome)}</b><br>${fmt(duelo.t)}, ${esc(duelo.m.name)}</p>`:''}<h3>${M.name}</h3><p>${M.sub}</p>${fichaTerreno()}<div id="stats">${barras(M).map(([n,v],i)=>{const a=clamp(v,.08,1),b=Math.max(a,clamp(barras({...M,...semTrecho()?{}:rende(M,STAGES[cur])})[i][1],.08,1));return`<div>${n}<i><u style="width:${a*100}%"></u>${b>a+.004?`<s style="width:${(b-a)*100}%"></s>`:''}</i></div>`}).join('')}</div><dl>${semTrecho()?`<div><dt>Campeonato</dt><dd>${vivo.camp.n} trechos</dd></div>`:`<div><dt>Trecho</dt><dd>${STAGES[cur].name}</dd></div>`}${!livre(M)&&conta?`<div><dt>Para ganhar</dt><dd>Vença ${origem(M).name}</dd></div>`:naCampanha()?`<div><dt>Tempo a bater</dt><dd>${fmt(rivais(STAGES[cur],M)[0].t)}</dd></div>`:RECORDES&&!semTrecho()?`<div><dt>Seu tempo com ele</dt><dd>${b?fmt(b.t):'Sem tempo'}</dd></div>`:''}</dl>`}
function escolhe(i){const t=TELAS[tela],e=t.itens()[i];if(!e)return;t.usa(e);for(const b of $('lista').children)b.setAttribute('aria-pressed',+b.dataset.i===i);const b=$('lista').children[i];b.focus({preventScroll:TOQUE});b.scrollIntoView(centro());botaoOk();tela==='mapa'?infoMapa():infoCarro()}
/* no celular a lista corre de lado: o escolhido vai para o meio */
const centro=()=>TOQUE?{block:'nearest',inline:'center',behavior:'smooth'}:{block:'nearest'};
const vizinhaAba=v=>{const A=TELAS[tela].abas;if(A)mudaAba(A[(A.indexOf(aba[tela])+v+A.length)%A.length])};
function mudaAba(n){const t=TELAS[tela];if(!t.abas)return;aba[tela]=n;const a=t.atual(),L=t.itens();if(!L.includes(a))t.usa(L.find(livre)||L[0]);desenha();foco()}
/* só com conta: o líder de cada trecho ao lado do seu tempo */
function recordes(busca=true){if(!conta)return abre('conta');const c=conta,nada='<span>Sem tempo</span>',topo=$('rolarec').scrollTop;$('rectxt').textContent=busca==='erro'?'Sem conexão com o ranking. Estes são os seus tempos.':'';$('rectxt').hidden=!$('rectxt').textContent;
 $('tabela').innerHTML=`<thead><tr><th>Trecho</th><th>Recorde</th><th>Piloto</th><th>Seu tempo</th></tr></thead>`+GRUPOS.map(g=>`<tbody><tr><th colspan="4">${g}</th></tr>${STAGES.filter(s=>s.grupo===g).map(s=>{const b=melhor(s),l=lideres[s.id]?.d;
  return`<tr${l?.uid===c.uid?' class="eu"':''}><td>${s.name}</td><td>${l?fmt(l.t):l===null?nada:busca==='erro'?'':'...'}</td><td>${l?`${esc(l.nome)}<small>${esc(CARS.find(m=>m.id===l.carro)?.name||'')}</small>`:''}</td><td>${b?fmt(b.t):nada}</td></tr>`}).join('')}</tbody>`).join('');$('rolarec').scrollTop=topo;
 if(busca===true)leLideres().then(()=>false,()=>'erro').then(r=>{if(conta===c&&mode==='menu'&&tela==='recordes')recordes(r)})}
function opcoes(){telaTelemetria();telaDif();$('voz').lastChild.textContent=nomeCopiloto();for(const[k,v]of[['snd',sound],['mus',musica],['vib',vibra],['bdebug',depura]]){$(k).setAttribute('aria-checked',v);$(k).lastChild.textContent=v?'Ligado':'Desligado'}}
function setSound(v){sound=v;store.set('som',v);if(AC)au.m.gain.value=v?.7:0;if(!v)cala();opcoes()}

/* setas, Enter e Esc; o controle usa os mesmos comandos */
function comando(c){if(c==='volta'&&vivo){perguntaSair();return true}const s=[...document.querySelectorAll('.screen')].find(e=>!e.hidden);if(!s)return false;
 if(c==='volta'){if(mode==='menu'){if(tela!=='titulo')volta()}else if(mode==='pause')togglePause();else abre('mapa');return true}
 if(c==='ok'){const a=document.activeElement;if(a?.tagName==='BUTTON'&&s.contains(a))a.click();else foco();return true}
 if(noPiloto()&&editando&&s.id==='piloto')return comandoPiloto(c),true;
 const v=c==='cima'||c==='esq'?-1:1,h=c==='esq'||c==='dir';
 if(mode==='menu'&&passo()>=0){const t=TELAS[tela],L=t.itens(),i=L.indexOf(t.atual());
  if(h!==TOQUE&&t.abas)vizinhaAba(v);else escolhe(clamp(i+(t.abas||h||TOQUE?v:v*2),0,L.length-1));return true}
 if(tela==='recordes'&&mode==='menu'&&!h){$('rolarec').scrollBy({top:v*120});return true}
 if(tela==='rota'&&mode==='menu'&&s.id==='rota')return h?andaCircuito(v):andaRota(v),true;
 if(tela==='veto'&&mode==='menu'&&s.id==='veto'&&vizinho(c))return true;
 const B=[...s.querySelectorAll('button,input')].filter(e=>e.offsetParent&&!e.disabled),i=B.indexOf(document.activeElement);B[(i+v+B.length)%B.length]?.focus();return true}
/* na grade de trechos, vai para o botão mais perto na direção pedida */
function vizinho(c){const a=document.activeElement?.getBoundingClientRect(),h=c==='esq'||c==='dir',v=c==='cima'||c==='esq'?-1:1;if(!a||document.activeElement.tagName!=='BUTTON')return false;let m=1e9,o=null;
 for(const b of $('veto').querySelectorAll('button:not(:disabled)')){const r=b.getBoundingClientRect(),dx=r.left-a.left,dy=r.top-a.top,f=(h?dx:dy)*v,l=Math.abs(h?dy:dx);if(f>4&&(!h||l<r.height/2)&&f+l*2<m){m=f+l*2;o=b}}o?.focus();return true}
function teclaMenu(e){const c={ArrowUp:'cima',ArrowDown:'baixo',ArrowLeft:'esq',ArrowRight:'dir',Escape:'volta'}[e.code];if(!c)return false;e.preventDefault();return e.repeat&&c==='volta'?true:comando(c)}
/* ---------- Botões ---------- */
/* a linha de ajuda do menu inicial acompanha o foco e o mouse; mudar de item e confirmar têm um toque curto */
const ajuda=e=>{const b=e.target.closest?.('#titulo [data-dica]');if(b)$('dica').textContent=b.dataset.dica};
addEventListener('focusin',ajuda);addEventListener('pointerover',ajuda);
const somMenu=(f,l)=>{if(sound)blip(f,l,.035,'triangle')};let focoEm=0;addEventListener('focusin',e=>{const n=performance.now();if(mode!=='run'&&mode!=='count'&&e.target.tagName==='BUTTON'&&n-focoEm>45)somMenu(1500,.035);focoEm=n});
addEventListener('click',e=>{if(mode!=='run'&&e.target.closest?.('button'))somMenu(760,.07)},true);
$('jogar').onclick=()=>{audio();campeao=campanha=false;abre('mapa')};$('bcampeao').onclick=abreCampeao;if(RECORDES)$('brec').onclick=()=>abre('recordes');else $('brec').remove();$('bconta').onclick=()=>abre('conta');$('bduelos').onclick=()=>abre('duelos');$('bopc').onclick=()=>abre('opcoes');
for(const t of['pointerdown','keydown'])addEventListener(t,()=>audio(),{once:true,capture:true});
$('ok').onclick=avanca;for(const b of document.querySelectorAll('[data-volta]'))b.onclick=()=>volta();
$('passos').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled&&b.dataset.p!==tela)abre(b.dataset.p)};
$('abas').onclick=e=>{const b=e.target.closest('button');if(b)mudaAba(b.dataset.aba)};
/* primeiro clique mostra, clicar de novo no escolhido avança */
$('lista').onclick=e=>{const b=e.target.closest('button');if(!b)return;audio();b.getAttribute('aria-pressed')==='true'?avanca():escolhe(+b.dataset.i)};
$('snd').onclick=()=>{setSound(!sound);audio()};$('mus').onclick=()=>{musica=!musica;store.set('musica',musica);audio();opcoes()};$('vib').onclick=()=>{vibra=!vibra;store.set('vibra',vibra);if(vibra)controle()?.vibrationActuator?.playEffect?.('dual-rumble',{duration:250,strongMagnitude:.7,weakMagnitude:.7});opcoes()};$('voz').onclick=()=>{audio();trocaCopiloto();opcoes()};
$('cont').onclick=togglePause;$('pz').onclick=togglePause;
for(const b of document.querySelectorAll('[data-a]'))b.onclick=()=>{const a=b.dataset.a;if(a==='re')aula?iniciaAula(aula.i):start();else if(a==='next'){duelo=null;if(naCampanha())return abreCircuitos();const L=STAGES.filter(s=>conta?s.grupo===STAGES[cur].grupo:livre(s));cur=STAGES.indexOf(L[(L.indexOf(STAGES[cur])+1)%L.length]);if(campeao)abreCampeao();else start()}else abre(a)};
carregaCircuitos();soLivres();telaConta();abre('titulo');sincroniza().catch(()=>{});requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)});
window.jogo={C,cam,STAGES,CARS,TEAMS,get T(){return T},get M(){return M},get tela(){return tela},get mode(){return mode},get time(){return time},get fps(){return[qH,slow/fc]},auto(v){auto=v},ir(s){place(s);snapCam()},abre,
 correr(s,c){cur=STAGES.findIndex(e=>e.id===s);setCar(CARS.find(e=>e.id===c)||M,E);start()},sim(sec){for(let i=0;i<sec*60&&(mode==='run'||mode==='count');i++)step(1/60)}};
