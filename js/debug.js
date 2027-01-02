'use strict';
/* ---------- Modo debug ----------
   Liga em Opções ou pelo painel de administração (./?debug=1), só para quem tem a marca de administrador. A escolha fica no aparelho.
   Enquanto está ligado, nenhum tempo, fantasma, número ou desbloqueio é gravado. */
const DBG={painel:true,info:true,camera:true,emenda:false,hora:'',tempo:''};let hm=null,dbgEl=null,dbgT=0,fimT=0,erros=[],quadros=[],diario=[],conta0={},hitA=0,batT=-9,foraA=false,pocaA=false,camT=15;
const diz84=t=>{diario.unshift(`${fmt(time)} ${t}`);diario.length=Math.min(diario.length,7)},soma84=k=>{conta0[k]=(conta0[k]||0)+1};

/* ---------- Piloto que erra como gente ---------- */
const novoHumano=()=>({mao:9+Math.random()*6,calma:.9+Math.random()*.16,st:0,faixa:0,quer:0,tF:0,nota:null,f:1,hb:0,solta:0,trava:0,tT:25+Math.random()*30,preso:0,re:0,lado:1,tent:0,poca:null,faz:'Largando'});
function humano(dt){const h=hm??=novoHumano(),R=Math.random,v=Math.max(C.vf,0),sp=Math.hypot(C.vx,C.vz);
 /* preso: dá ré virando; depois de três tentativas, volta à pista */
 if(h.re>0){h.re-=dt;h.faz='Dando ré';return{st:h.lado,th:0,br:1,hb:0}}
 h.preso=sp<1.6?h.preso+dt:0;if(sp>12)h.tent=0;
 if(h.preso>1.3||Math.abs(C.d)>34){h.preso=0;if(++h.tent>3||Math.abs(C.d)>34){h.tent=0;diz84('Voltou à pista');soma84('resgates');recover();h.faz='Voltou à pista'}else{h.re=.9+R()*.9;h.lado=R()<.5?-1:1;diz84('Ficou preso, deu ré');soma84('rés')}return{st:0,th:0,br:0,hb:0}}
 /* posição na pista muda sozinha; poça à frente quase sempre atrai */
 if((h.tF-=dt)<0){h.tF=.8+R()*2.8;h.quer=(R()-.5)*(R()<.14?7:4)}
 const P=(T.pocas||[]).find(p=>p.s>C.s+4&&p.s<C.s+55&&Math.abs(p.d)<5.5);if(P&&P!==h.poca){h.poca=P;if(R()<.75){h.quer=P.d;h.tF=(P.s-C.s)/Math.max(v,6)+.3;h.faz='Mirando a poça'}}
 h.faixa+=(h.quer-h.faixa)*(1-Math.exp(-dt*1.3));
 /* cada curva tem um plano: certo, freada tarde, freada cedo ou freio de mão */
 const N=T.notes.find(q=>q.s>C.s-8&&q.s<C.s+95);
 if(N&&N!==h.nota){h.nota=N;h.hb=0;const t=R();
  if(N.lama){h.f=1;h.faz='Entrando no atoleiro'}
  else if(N.jump){h.f=t<.25?.8:1.1;h.faz=t<.25?'Aliviou antes do salto':'Salto de pé embaixo'}
  else if(t<.16){h.f=1.22+R()*.4;h.faz='Vai frear tarde';diz84(`Freou tarde na ${N.dir>0?'esquerda':'direita'} ${N.g}`);soma84('erros')}
  else if(t<.28){h.f=.72;h.faz='Freou cedo demais'}
  else{h.f=h.calma+(R()-.5)*.16;h.faz='Curva normal'}
  if(!N.jump&&!N.lama&&N.g<=3&&R()<.45){h.hb=.3+R()*.35;h.faz+=', freio de mão'}}
 const ls=C.s+7+v*(.6+.08*Math.sin(time*.7)),[x,z]=T.side(ls,h.faixa);let e=Math.atan2(x-C.x,z-C.z)-C.a;e=Math.atan2(Math.sin(e),Math.cos(e));
 if(Math.abs(e)>2.2&&sp<5){h.re=1.4;h.lado=Math.sign(e)||1;return{st:h.lado,th:0,br:1,hb:0}}
 let mv=rende().vm;for(let d=0;d<v*2.6+10;d+=4){const k=Math.abs(T.K[clamp((C.s+d)/DS|0,0,T.n-1)]);if(k>.003)mv=Math.min(mv,h.f*Math.sqrt(12*Math.min(T.st.gr,1.2)/k+18*Math.max(0,d-6)))}
 /* distração: por um instante a mão não corrige */
 if((h.tT-=dt)<0){h.tT=18+R()*40;h.trava=.35+R()*.5;diz84('Distração');soma84('distrações')}
 if(h.trava>0){h.trava-=dt;h.faz='Distraído'}else h.st+=(clamp(-e*(2.3+R()*.8),-1,1)-h.st)*(1-Math.exp(-dt*h.mao));
 if(h.solta>0)h.solta-=dt;else if(R()<dt*.25)h.solta=.15+R()*.45;
 let hb=0;if(h.hb>0&&N===h.nota&&C.s>N.s-3&&v>9){h.hb-=dt;hb=1}
 return{st:clamp(h.st+Math.sin(time*5.3)*.03,-1,1),th:v<mv-1&&!hb&&h.solta<=0?(R()<.9?1:.5):0,br:v>mv+2?1:0,hb}}

/* ---------- Painel e informações ---------- */
const op=(v,t,s)=>`<option value="${v}"${s?' selected':''}>${esc(t)}</option>`,f2=(v,d=2)=>(+v).toFixed(d).replace('.',',');
function montaDebug(){const G=[...new Set(STAGES.map(s=>s.grupo))];dbgEl=document.createElement('div');dbgEl.id='dbg';dbgEl.innerHTML=`<form id="dbgp"><h2 id="dbgm" title="Arraste para mover">Debug</h2>
 <label>Pista<select id="dbgs">${G.map(g=>`<optgroup label="${g}">${STAGES.map((s,i)=>s.grupo===g?op(i,s.name,i===cur):'').join('')}</optgroup>`).join('')}</select></label>
 <label>Veículo<select id="dbgc">${CARS.map((c,i)=>op(i,c.name,c===M)).join('')}</select></label>
 <label>Hora<select id="dbgh">${op('','Sortear')}${Object.entries(HORAS).map(([k,v])=>op(k,v[0])).join('')}</select></label><label>Tempo<select id="dbgt"></select></label>
 <label class="lig"><input type="checkbox" id="dbga" checked>Piloto automático</label><label class="lig"><input type="checkbox" id="dbgv" checked>Variar a câmera</label><label class="lig"><input type="checkbox" id="dbge">Emendar corridas sorteadas</label>
 <button class="go" id="dbgi">Correr</button><p>F2 piloto, F4 informações, F10 mostra ou esconde este menu, F9 copiar relatório. Nada é gravado.</p></form><pre id="dbgx" aria-hidden="true"></pre>`;document.body.append(dbgEl);
 const tempos=()=>{const s=STAGES[$('dbgs').value],a=$('dbgt').value,L=Object.keys(PESOS[regiao(s)]);$('dbgt').innerHTML=op('','Sortear')+L.map(k=>op(k,TEMPOS[k],k===a)).join('')};tempos();$('dbgs').onchange=tempos;
 $('dbga').onchange=e=>piloto84(e.target.checked);$('dbgv').onchange=e=>{DBG.camera=e.target.checked};$('dbge').onchange=e=>{DBG.emenda=e.target.checked};
 $('dbgp').onsubmit=e=>{e.preventDefault();DBG.hora=$('dbgh').value;DBG.tempo=$('dbgt').value;corre84(+$('dbgs').value,CARS[$('dbgc').value]);mostra84(false)};
 for(const k of['keydown','keyup'])dbgEl.addEventListener(k,e=>{if(!/^F\d/.test(e.code))e.stopPropagation()})}
function corre84(i,c){duelo=null;prova=null;cur=i;setCar(c,E);if(T?.cl)T.cl.gasto=true;auto=$('dbga').checked;hm=null;conta0={};diario=[];fimT=0;batT=-9;start()}
/* arrasta pelo título; a posição fica no aparelho e nunca sai da tela */
function poe84(x,y){const p=$('dbgp');p.style.left=clamp(x,0,Math.max(0,innerWidth-p.offsetWidth))+'px';p.style.top=clamp(y,0,Math.max(0,innerHeight-p.offsetHeight))+'px'}
function arrasta84(){const h=$('dbgm'),p=$('dbgp');let g=null;
 h.onpointerdown=e=>{if(e.button)return;e.preventDefault();const r=p.getBoundingClientRect();g=[e.clientX-r.left,e.clientY-r.top];h.setPointerCapture(e.pointerId)};
 h.onpointermove=e=>{if(g)poe84(e.clientX-g[0],e.clientY-g[1])};
 h.onpointerup=h.onpointercancel=()=>{if(!g)return;g=null;store.set('debug.pos',[p.offsetLeft,p.offsetTop])};
 for(const k of['pointerdown','mousedown','touchstart','wheel'])p.addEventListener(k,e=>e.stopPropagation(),{passive:true});
 addEventListener('resize',()=>{if(DBG.painel)poe84(p.offsetLeft,p.offsetTop)})}
const mostra84=v=>{DBG.painel=v;$('dbgp').hidden=!v;if(v){const q=store.get('debug.pos');poe84(...(Array.isArray(q)&&q.length===2&&q.every(Number.isFinite)?q:[innerWidth-$('dbgp').offsetWidth-16,90]))}if(v)$('dbgs').focus();else document.activeElement?.blur()};
function piloto84(v){auto=v;hm=null;$('dbga').checked=v;msg(v?'Piloto automático':'Você no volante',1.2);diz84(v?'Piloto automático assumiu':'Jogador assumiu')}
const medeQ=()=>{const a=[...quadros].sort((x,y)=>x-y),m=a.reduce((x,y)=>x+y,0)/(a.length||1);return{fps:1000/(m||1),pior:a[Math.floor(a.length*.99)]||0,med:m}};
function relatorio84(){const q=medeQ(),n=T.notes.find(n=>n.s>C.s-4),i=Math.round(C.s/DS),k=Math.abs(T.K[clamp(i,0,T.n-1)]),cl=T.cl;
 return[['Quadro',`${f2(q.fps,0)} fps, média ${f2(q.med,1)} ms, pior ${f2(q.pior,1)} ms`],['Imagem',`${W}×${Hh} em ${cv.width}×${cv.height}, efeitos ${fx}`],
 ['Pista',`${T.st.id}, ${T.st.piso}, semente ${T.st.seed}, ${T.spr.length} itens`],['Posição',`${f2(C.s-PRE,0)} de ${T.st.len} m, lado ${f2(C.d,1)} m${Math.abs(C.d)>5.8?' (fora)':''}`],['x y z',`${f2(C.x,1)} ${f2(C.y,1)} ${f2(C.z,1)}`],
 ['Curva',k>.002?`raio ${f2(1/k,0)} m`:'reta'],['Próxima',!n?'nenhuma':`${n.lama?'atoleiro':n.jump?'salto':(n.dir>0?'esquerda ':'direita ')+n.g+(n.long?' longa':'')} em ${f2(n.s-C.s,0)} m`],
 ['Clima',cl?cl.rotulo:'padrão'],['Lente',`água ${f2(lente.agua)} gelo ${f2(lente.gelo)} areia ${f2(lente.areia)} barro ${f2(lente.barro)}, ${gotas.length} gotas`],
 ['Veículo',`${M.name}, ${f2(Math.abs(C.vf)*3.6,0)} km/h, marcha ${C.vf<-.5?'R':C.gear}, giro ${f2(C.rpm)}`],['Deslize',`${f2(C.vl,1)} m/s, giro do corpo ${f2(C.w)}`],['Solo',`${C.air<.16?'no chão':'no ar '+f2(C.air,1)+' m'}, água ${f2(C.ag||0)}, aderência ${f2(rende().gr)}`],
 ['Comandos',`volante ${f2(C.st)} gás ${f2(C.th)} freio ${C.br?1:0}`],['Piloto',auto?'automático: '+(hm?.faz||'esperando'):'jogador'],['Contagem',Object.entries(conta0).map(([a,b])=>a+' '+b).join(', ')||'nada ainda'],['Erros de código',erros.length?erros.length+': '+erros.at(-1):'nenhum']]}
function quadroDebug(dt,raw){quadros.push(raw*1000);if(quadros.length>240)quadros.shift();
 if(mode==='run'){if(C.hit>.12&&C.hit>hitA+.05&&time-batT>1){batT=time;soma84('batidas');diz84(`Bateu, força ${f2(C.hit)}`)}const fo=Math.abs(C.d)>7;if(fo&&!foraA){soma84('saídas');diz84('Saiu da pista')}foraA=fo;const po=C.ag>.4;if(po&&!pocaA){soma84('poças');diz84('Passou na água')}pocaA=po;
  if(auto&&DBG.camera&&(camT-=dt)<0){camT=10+Math.random()*18;camM=(camM+1+(Math.random()*2|0))%3;snapCam()}}
 hitA=C.hit;
 if(mode==='end'&&DBG.emenda&&auto&&(fimT+=dt)>4){let c;do c=CARS[Math.random()*CARS.length|0];while(c===M);corre84(Math.random()*STAGES.length|0,c)}
 if((dbgT-=dt)>0)return;dbgT=.12;const x=$('dbgx');x.hidden=!DBG.info||DBG.painel;if(!x.hidden)x.textContent=relatorio84().map(([a,b])=>a.padEnd(16)+b).join('\n')+(diario.length?'\n\n'+diario.join('\n'):'')}
/* só no computador */
function ligaDebug(){if(depura||TOQUE)return;depura=true;duelo=null;if(chegou||envio){chegou=envio=null;pop()}if(!dbgEl){montaDebug();arrasta84();preparaDebug()}dbgEl.hidden=false;document.body.classList.add('debug');mostra84(true);opcoes()}
function desligaDebug(){if(!depura)return;depura=auto=false;hm=null;dbgEl.hidden=true;document.body.classList.remove('debug');if(T?.cl)T.cl.gasto=true;if(mode==='menu')soLivres();opcoes()}
function preparaDebug(){const sorteio=sorteiaClima;sorteiaClima=(s,k)=>{const c=sorteio(s,k);if(!depura||!DBG.hora&&!DBG.tempo)return c;const P=PESOS[regiao(s)];return Object.assign(montaClima(s,DBG.hora||c.hora,P[DBG.tempo]?DBG.tempo:c.tempo),{chave:k??null})};
 addEventListener('keydown',e=>{if(!depura)return;const f={F2:()=>piloto84(!auto),F4:()=>{DBG.info=!DBG.info},F10:()=>mostra84(!DBG.painel),F9:()=>navigator.clipboard?.writeText([...relatorio84().map(l=>l.join(': ')),'',...diario].join('\n')).then(()=>msg('Relatório copiado',1.2),()=>msg('Não foi possível copiar',1.2))}[e.code];if(f){e.preventDefault();if(!e.repeat)f()}},true)}
/* liga sozinho se a escolha estava salva; no meio de uma corrida, espera voltar ao menu */
function aplicaDebug(){if(TOQUE||!chefe||depura||!store.get('debug'))return;if(mode==='menu'&&!vivo&&!conectando)ligaDebug();else setTimeout(aplicaDebug,2000)}
$('bdebug').onclick=()=>{if(!chefe||TOQUE)return;store.set('debug',!depura);if(depura)desligaDebug();else{ligaDebug();mostra84(false);$('bdebug').focus()}};
addEventListener('error',e=>{erros.push(String(e.message).slice(0,120));if(erros.length>50)erros.shift()});addEventListener('unhandledrejection',e=>{erros.push(String(e.reason?.message||e.reason).slice(0,120))});
if(/[?&]debug=1\b/.test(location.search)){const t0=Date.now(),v=setInterval(()=>{if(chefe){clearInterval(v);store.set('debug',true);aplicaDebug()}else if(Date.now()-t0>15000||!conta){clearInterval(v);const p=document.createElement('p');p.id='dbgn';p.setAttribute('role','alert');p.textContent='O modo debug é só para administradores.';document.body.append(p);setTimeout(()=>p.remove(),6000)}},250)}
