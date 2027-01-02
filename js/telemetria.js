'use strict';
/* ---------- Telemetria ----------
   Desempenho das corridas e qualidade da conexão dos duelos. Só sai do aparelho se a pessoa permitir, e o banco também
   confere a permissão (preferencias/{uid}). Desativar apaga o que já foi enviado. Debug, tutorial e piloto automático não contam.
   O que é enviado está descrito em dados.html: ao mudar um campo aqui, atualize a página.
   telem: undefined = ainda não se sabe, null = nunca respondeu, true ou false = resposta. */
const VAGAS=20;let telem,telemAdiou=false,medida=null,ultimoFps=null,cargaMs=0,pulaQuadro=false,aparelho0=null;
const chaveT=()=>'telemetria.'+conta.uid,podeMedir=()=>!!conta&&telem===true&&!testada&&!depura&&!auto&&!aula;
function carregaTelemetria(){const s=conta&&store.get(chaveT());telem=s?s.v:undefined;medida=null;telemAdiou=false}
async function sincronizaTelemetria(){const c=conta;if(!c)return;if(store.get(chaveT())?.pend)return enviaEscolha();let v=null;
 try{v=(await banco('/preferencias/'+c.uid,undefined,'GET')).fields.telemetria.booleanValue}catch(x){if(x.http!==404)return}
 if(conta!==c||store.get(chaveT())?.pend)return;telem=v;if(v!==null)store.set(chaveT(),{v});if(v!==true)medida=null;telaTelemetria();perguntaTelemetria()}
/* a pergunta aparece uma vez, no menu; sair sem responder deixa para a próxima visita */
function perguntaTelemetria(){const pode=()=>conta&&telem===null&&!telemAdiou&&mode==='menu'&&tela==='titulo'&&!vivo&&!conectando&&!depura;if(pode())setTimeout(()=>{if(pode()){telemAdiou=true;abre('telemetria')}},0)}
function escolheTelemetria(v){if(!conta)return;telem=v;if(!v)medida=null;store.set(chaveT(),{v,pend:true});telaTelemetria();enviaEscolha()}
async function enviaEscolha(){const c=conta,k=chaveT(),v=store.get(k)?.v,R=NUVEM.raiz;if(typeof v!=='boolean')return;
 const W=[{update:{name:`${R}/preferencias/${c.uid}`,fields:{telemetria:{booleanValue:v}}},updateTransforms:[{fieldPath:'em',setToServerValue:'REQUEST_TIME'}]}];
 if(!v)for(const t of'cd')for(let i=0;i<VAGAS;i++)W.push({delete:`${R}/telemetria/${c.uid}_${t}${i}`});
 try{await banco(':commit',{writes:W});if(store.get(k)?.v===v)store.set(k,{v})}catch{}}
function telaTelemetria(){const b=$('btelem');b.hidden=$('bdados').hidden=!conta||telem===undefined;b.setAttribute('aria-checked',telem===true);b.lastChild.textContent=telem?'Ligado':'Desligado'}
$('btelem').onclick=()=>escolheTelemetria(telem!==true);$('tsim').onclick=()=>{escolheTelemetria(true);abre('titulo')};$('tnao').onclick=()=>{escolheTelemetria(false);abre('titulo')};
$('bdados').onclick=()=>open('dados.html','_blank','noopener');

/* ---------- Aparelho ---------- */
function navegador(u=navigator.userAgent){const n=[['Edge',/Edg\w*\/(\d+)/],['Opera',/OPR\/(\d+)/],['Samsung Internet',/SamsungBrowser\/(\d+)/],['Firefox',/(?:Firefox|FxiOS)\/(\d+)/],['Chrome',/(?:Chrome|CriOS)\/(\d+)/],['Safari',/Version\/(\d+).*Safari/]].find(x=>x[1].test(u));
 const s=/Android (\d+)/.test(u)?'Android '+RegExp.$1:/iPhone|iPad/.test(u)?'iOS':/Windows/.test(u)?'Windows':/CrOS/.test(u)?'ChromeOS':/Mac OS/.test(u)?'macOS':/Linux/.test(u)?'Linux':'outro';return[n?n[0]+' '+u.match(n[1])[1]:'outro',s]}
function aparelho(){if(aparelho0)return aparelho0;let g='';try{const x=gl.getExtension('WEBGL_debug_renderer_info');g=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch{}const[nav,so]=navegador();
 return aparelho0={gpu:g.slice(0,140),nucleos:navigator.hardwareConcurrency||0,mem:navigator.deviceMemory||0,nav,so,toque:TOQUE?1:0,hdr:HDR?1:0}}
const r1=v=>Math.round(v*10)/10;

/* ---------- Quadros da corrida ---------- */
document.addEventListener('visibilitychange',()=>{pulaQuadro=true});
function iniciaMedida(){fechaMedida('recomeçou');ultimoFps=null;if(podeMedir())medida={n:0,soma:0,h:new Uint32Array(1001),sn:0,st:0,min:1e9,max:0,quedas:[],ajustes:[],q:[qH,fx],q0:[qH,fx],erros:erros.length}}
function quadroMedida(raw){const m=medida;if(!m||mode!=='run')return;if(auto||depura){medida=null;return}if(pulaQuadro||document.hidden||raw<=0||raw>3){pulaQuadro=false;m.sn=m.st=0;return}
 const ms=raw*1000,media=m.n>30?m.soma/m.n:0,s=Math.round(C.s-PRE);m.n++;m.soma+=ms;m.h[Math.min(1000,Math.round(ms))]++;m.sn++;m.st+=raw;
 if(m.st>=1){const f=m.sn/m.st;m.min=Math.min(m.min,f);m.max=Math.max(m.max,f);m.sn=m.st=0}
 if(qH!==m.q[0]||fx!==m.q[1]){m.q=[qH,fx];if(m.ajustes.length<8)m.ajustes.push([s,qH,fx])}
 /* queda: um quadro bem mais lento que o normal; os vizinhos entram na mesma */
 if(media&&ms>45&&ms>media*2){const u=m.quedas.at(-1);if(u&&time-u.t<1){u.n++;u.ms=Math.max(u.ms,Math.round(ms));u.t=time}
  else{let perto=0;for(const e of T.spr)if(Math.abs(e.z-C.z)<120)perto++;m.quedas.push({s,ms:Math.round(ms),n:1,t:time,itens:perto,po:puf.reduce((a,p)=>a+(p.l>0),0),gotas:gotas.length});if(m.quedas.length>60){m.quedas.sort((a,b)=>b.ms-a.ms);m.quedas.length=30;m.quedas.sort((a,b)=>a.t-b.t)}}}}
function fechaMedida(fim){const m=medida;medida=null;if(!m||m.soma<15000)return;let resta=Math.max(1,Math.round(m.n*.01)),q=resta,t=0;for(let i=1000;i>=0&&resta>0;i--){const k=Math.min(resta,m.h[i]);t+=k*i;resta-=k}
 const fps={med:r1(m.n/m.soma*1000),min:r1(m.min),max:r1(m.max),p1:r1(1000*q/Math.max(t,1))};ultimoFps=fps;
 manda('c',{trecho:T.st.id,nome:T.st.name,len:T.st.len,hora:T.cl?.hora||'',tempo:T.cl?.tempo||'',carro:M.id,fim,seg:Math.round(m.soma/1000),vivo:vivo?1:0,fps,carga:Math.round(cargaMs),nQuedas:m.quedas.length,
  quedas:m.quedas.sort((a,b)=>b.ms-a.ms).slice(0,10).map(({t,...e})=>e),tela:[cv.width,cv.height,r1(devicePixelRatio||1)],q0:m.q0,q:m.q,ajustes:m.ajustes,erros:erros.slice(m.erros).slice(-3)})}
/* vinte vagas por tipo: a mais nova ocupa o lugar da mais velha */
function manda(tipo,d){const c=conta;if(!c||telem!==true||depura)return;const k='telem.'+tipo+c.uid,n=((store.get(k)??Math.random()*VAGAS|0)+1)%VAGAS;store.set(k,n);
 const s=JSON.stringify({v:VERSAO.replace(/\D/g,''),...d,ap:aparelho()});if(s.length>11000)return;
 return banco(':commit',{writes:[{update:{name:`${NUVEM.raiz}/telemetria/${c.uid}_${tipo}${n}`,fields:{uid:txt(c.uid),nome:txt(c.nome),tipo:txt(tipo),d:txt(s)}},updateTransforms:[{fieldPath:'em',setToServerValue:'REQUEST_TIME'}]}]}).catch(()=>{})}

/* ---------- Duelo ao vivo ----------
   l.tl acompanha a tentativa de conexão; v.rd, a rede de cada corrida. Endereços nunca são guardados, só o tipo de caminho. */
function abreTl(l,papel,rival){l.tl={papel,rival,t0:relogio(),etapa:'preparo'}}
const etapaTl=(l,e)=>{if(e==='conectando')l.tl.t0=relogio();l.tl.etapa=e};
/* a mesma sala nos dois lados: sai da oferta, que ambos têm */
const salaDe=l=>{const d=l.tl.papel==='convidou'?l.pc.localDescription:l.pc.remoteDescription;return(d?.sdp.match(/a=ice-ufrag:(\S+)/)||[])[1]||''};
/* dois servidores viram portas diferentes do mesmo endereço quando o roteador troca a porta a cada destino, o que impede a conexão direta */
function roteador(sdp=''){const P={};let n=0;for(const x of sdp.matchAll(/a=candidate:\S+ \d+ udp \d+ (\S+) (\d+) typ srflx/gi)){n++;(P[x[1]]??=new Set).add(x[2])}return!n?'não identificado':Object.values(P).some(s=>s.size>1)?'troca portas':'comum'}
async function caminho(pc){try{const S=await pc.getStats(),L=[...S.values()],p=L.find(x=>x.type==='candidate-pair'&&x.state==='succeeded'&&(x.nominated||x.selected));if(!p)return'';const a=S.get(p.localCandidateId)?.candidateType,b=S.get(p.remoteCandidateId)?.candidateType;return a==='host'&&b==='host'?'mesma rede':'internet'}catch{return''}}
const baseTl=l=>({sala:salaDe(l),papel:l.tl.papel,rival:l.tl.rival,rot:roteador(l.pc.localDescription?.sdp)});
function falhouTl(l,res){if(!l.tl||l.tl.fim)return;l.tl.fim=true;manda('d',{...baseTl(l),res,etapa:l.tl.etapa,ms:Math.round(relogio()-l.tl.t0)})}
function ligouTl(l){if(!l.tl)return;l.tl.fim=true;l.tl.ms=Math.round(relogio()-l.tl.t0);caminho(l.pc).then(c=>l.tl.cam=c)}
const novaRede=()=>({env:0,rec:0,ult:0,vao:0,pn:0,ps:0,pm:0,pj:0,pa:null,perda:null});
function pingRede(v,r){const d=v.rd;if(!d)return;d.pn++;d.ps+=r;d.pm=Math.max(d.pm,r);if(d.pa!=null)d.pj+=Math.abs(r-d.pa);d.pa=r}
function posRede(v){const d=v.rd,n=relogio();if(!d)return;d.rec++;if(v.fase==='corre'&&mode==='run'&&v.fimRival==null){if(d.ult)d.vao=Math.max(d.vao,n-d.ult);d.ult=n}}
function fimRede(v,n){const d=v.rd;if(d&&Number.isFinite(n)&&n>0)d.perda=clamp(1-d.rec/n,0,1)}
function fechaRede(v,res){const d=v.rd,l=v.l;if(!d||d.fim||!l.tl)return;d.fim=true;const correu=v.go!=null&&v.fase!=='veto'&&v.fase!=='carro';
 manda('d',{...baseTl(l),res,etapa:v.fase,ms:l.tl.ms||0,cam:l.tl.cam||'',rodada:v.rodada,trecho:correu?T.st.id:'',nome:correu?T.st.name:'',ping:d.pn?[Math.round(d.ps/d.pn),Math.round(d.pm),Math.round(d.pj/Math.max(1,d.pn-1))]:null,perda:d.perda==null?null:r1(d.perda*100),vao:Math.round(d.vao),larg:v.rtt<1e8?Math.round(v.rtt/2):null,queda:v.caiu?{como:v.comoCaiu,s:d.s??null}:null,fps:ultimoFps})}
carregaTelemetria();
