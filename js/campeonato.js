'use strict';
/* ---------- Campeonato ao vivo ----------
   Duelo de 3 ou 5 trechos contra o mesmo adversário. Cada um escolhe um veículo, que vale do início ao fim,
   e quem convidou sorteia os trechos depois de conhecer os dois veículos, para a vantagem de terreno se dividir.
   Cada trecho vencido vale um ponto; com pontos iguais, decide a soma dos tempos. No fim, o pódio. */
const FORMATOS=[1,3,5];
let formato=FORMATOS.includes(store.get('formato'))?store.get('formato'):1;
/* o formato vai numa linha própria da oferta, para o convite já dizer o tipo de duelo */
const poeFormato=(sdp,n)=>sdp+`a=x-formato:${n}\r\n`,leFormato=sdp=>+(/^a=x-formato:([135])\r?$/m.exec(sdp)?.[1]||1),tiraFormato=sdp=>sdp.replace(/^a=x-formato:.*\r?\n/gm,'');
const nomeFormato=n=>n===1?'duelo de trecho único':`campeonato de ${n} trechos`;
const telaFormato=()=>{$('bformato').textContent=formato===1?'Formato: trecho único':`Formato: campeonato de ${formato}`};
$('bformato').onclick=()=>{formato=FORMATOS[(FORMATOS.indexOf(formato)+1)%FORMATOS.length];store.set('formato',formato);telaFormato()};telaFormato();

/* ---------- Sorteio ---------- */
/* quanto o veículo a rende a mais que o b no trecho, pelos tempos de referência: 0.01 é 1% */
const vantagem=(s,a,b)=>referencia(s,b)/referencia(s,a)-1,IGUAL=.004;
/* entre muitos sorteios, fica um dos mais equilibrados; o trecho mais parelho é o último */
function sorteiaTrechos(a,b,n){const L=STAGES.map(s=>({s,r:vantagem(s,a,b)})),J=[];
 for(let i=0;i<1500;i++){const l=embaralha(L).slice(0,n),A=l.filter(x=>x.r>IGUAL).length,B=l.filter(x=>x.r<-IGUAL).length,g=new Set(l.map(x=>x.s.grupo)).size;
  J.push({l,c:Math.abs(l.reduce((t,x)=>t+x.r,0))*100+Math.abs(A-B)*3+(a!==b&&!A&&!B?1:0)+(Math.min(n,GRUPOS.length)-g)*.35})}
 const k=J.sort((x,y)=>x.c-y.c)[Math.random()*12|0].l.sort((x,y)=>Math.abs(x.r)-Math.abs(y.r)),fim=k.shift(),sA=k.filter(x=>x.r>0),sB=k.filter(x=>x.r<=0),o=[];
 /* alterna quem tem a vantagem */
 let vez=Math.random()<.5;while(sA.length||sB.length){const q=vez?sA:sB;o.push((q.length?q:vez?sB:sA).pop());vez=!vez}
 return[...o,fim].map(x=>x.s.id)}

/* ---------- Partida ---------- */
const semTrecho=()=>!!vivo?.camp;
function comecaPartida(){const v=vivo;if(v.formato===1)return novaRodada();const m={k:'camp',n:v.formato,p:embaralha(TEAMS).slice(0,2).map(t=>t.id)};fala(m);comecaCamp(m)}
const campValido=m=>(m.n===3||m.n===5)&&m.p?.length===2&&m.p[0]!==m.p[1]&&m.p.every(i=>TEAMS.some(t=>t.id===i));
const zeraRodada=v=>Object.assign(v,{go:null,am:null,sp:[],S:[],eu:[],viu:false,fimMeu:null,fimRival:null,contou:false,quer:false,querRival:false});
function comecaCamp(m){const v=vivo,t=i=>TEAMS.find(t=>t.id===m.p[i]);zeraRodada(v);Object.assign(v,{camp:{n:m.n,l:[],i:-1,res:[]},pontos:[0,0],mapas:[],vetos:[],rd:novaRede(),pint:t(v.host?0:1),pintRival:t(v.host?1:0),carro:null,carroRival:null,v:null,fase:'carro',ate:relogio()+T_CARRO*1000});
 $('vsai').hidden=true;$('papel').innerHTML='';vendo=false;soLivres();setCar(M,v.pint);abre('carro')}
/* quem convidou sorteia assim que os dois veículos são conhecidos */
function sorteiaCamp(){const v=vivo;if(v.camp.l.length)return;const l=sorteiaTrechos(v.carro,v.carroRival,v.camp.n);fala({k:'trechos',l});recebeTrechos(l)}
const trechosValidos=l=>Array.isArray(l)&&l.length===vivo.camp.n&&new Set(l).size===l.length&&l.every(i=>STAGES.some(s=>s.id===i));
function recebeTrechos(l){const v=vivo;v.camp.l=v.mapas=l;abreTabela(0)}
function abreTabela(i){const v=vivo;zeraRodada(v);if(!v.rd||v.rd.fim)v.rd=novaRede();v.rodada++;v.camp.i=i;v.fase='tabela';cur=STAGES.findIndex(s=>s.id===v.camp.l[i]);$('vsai').hidden=true;vendo=false;v.ate=relogio()+(i?7:10)*1000;abre('camp');blip(i?660:880,.3)}
const acabouCamp=()=>{const v=vivo,c=v?.camp;return!!c&&(v.caiu||c.res.length>=c.n)};
const somaCamp=k=>vivo.camp.res.reduce((t,r)=>t+(r[k]||0),0);
/* 0: eu, 1: o outro, -1: tudo igual */
function vencedorCamp(){const v=vivo,[a,b]=v.pontos;if(v.caiu)return 0;if(a!==b)return a>b?0:1;const d=somaCamp('a')-somaCamp('b');return Math.abs(d)<.005?-1:d<0?0:1}
function fechaCamp(){const c=vivo.camp;if(c.contado)return;c.contado=true;if(vencedorCamp()===0)contaVitoria()}
/* chamado quando os dois tempos do trecho são conhecidos */
function contaCamp(a,b){const v=vivo;v.camp.res.push({id:T.st.id,a,b});v.ate=relogio()+12000}
function ticCamp(r){const v=vivo;
 if(v.fase==='tabela'){$('ctempo').textContent=r+' s';if(r<=0&&v.host&&!v.caiu){const em=relogio()+1500+Math.min(v.rtt,800);fala({k:'larga',em});marcaLargada(em)}}
 else if(v.fase==='fim'&&v.contou){telaRevanche();if(!$('vsai').hidden)return;
  if(acabouCamp()){if(r<=0)abrePodio()}else if(v.host&&(r<=0||v.quer&&v.querRival)){const i=v.camp.i+1;fala({k:'trecho',i});abreTabela(i)}}}
function segueCamp(){const v=vivo;if(!v.contou)return;if(acabouCamp())return abrePodio();if(v.quer)return;v.quer=true;fala({k:'segue'});telaRevanche()}
function botaoCamp(b){const v=vivo,s=v.contou?` (${Math.max(0,Math.ceil((v.ate-relogio())/1000))})`:'';b.disabled=!v.contou||v.quer&&!acabouCamp();b.textContent=(acabouCamp()?'Ver o pódio':v.quer?`Aguardando ${v.nome}`:'Próximo trecho')+s}

/* ---------- Telas ---------- */
const placarCamp=()=>{const v=vivo;return`${esc(conta?.nome||'Você')} <b>${v.pontos[0]} x ${v.pontos[1]}</b> ${esc(v.nome)}`};
function linhasCamp(){const v=vivo,c=v.camp;return c.l.map((id,i)=>{const s=STAGES.find(s=>s.id===id),r=c.res[i];
 const fim=!r?i===c.i&&!acabouCamp()?'Agora':'':r.b==null||r.a<r.b?'Você venceu':r.b<r.a?`${esc(v.nome)} venceu`:'Empate',tempos=r?`${fmt(r.a)} x ${r.b==null?'saiu':fmt(r.b)}`:s.piso;
 return`<li class="${r?r.b==null||r.a<r.b?'meu':r.b<r.a?'dele':'':i===c.i?'vez':''}"><i>${i+1}</i>${selosTrecho(s)}<b>${s.name}</b><span>${tempos}</span><em>${fim}</em></li>`}).join('')}
function telaCamp(){const v=vivo;if(!v?.camp||tela!=='camp')return;$('ctit').textContent=`Trecho ${v.camp.i+1} de ${v.camp.n}`;$('ctxt').innerHTML=(v.camp.i?placarCamp()+'. ':`${esc(M.name)} contra ${esc(v.carroRival.name)}. `)+'Largada em';$('ctempo').textContent=Math.max(0,Math.ceil((v.ate-relogio())/1000)||0)+' s';$('clista').innerHTML=linhasCamp()}
function telaPodio(){const v=vivo;if(!v?.camp||tela!=='podio')return;const w=vencedorCamp();$('pdfaixa').textContent=w<0?'Empate':'Campeão';$('pdnome').textContent=w<0?'Tudo igual':w?v.nome:conta?.nome||'Você';
 $('pdsub').innerHTML=placarCamp()+(v.caiu?`<br>${esc(v.nome)} saiu.`:v.pontos[0]===v.pontos[1]&&w>=0?`<br>Decidido pela soma dos tempos: ${fmt(somaCamp('a'))} x ${fmt(somaCamp('b'))}`:'');
 $('pdlista').innerHTML=linhasCamp();const b=$('pdrev');b.disabled=!!v.caiu||v.quer;b.textContent=v.quer&&!v.caiu?`Aguardando ${v.nome}`:v.querRival&&!v.caiu?'Aceitar revanche':'Revanche'}
$('pdrev').onclick=()=>{const v=vivo;if(!v||v.quer||v.caiu)return;v.quer=true;fala({k:'revanche'});telaPodio();revanche()};$('pdfim').onclick=()=>fechaVivo();

/* ---------- Pódio ---------- */
let podio=null;
const noPodio=()=>mode==='menu'&&tela==='podio'&&!!podio,naCena=()=>noBox()||noPodio();
function abrePodio(){const v=vivo;if(!v?.camp||v.fase==='podio')return;fechaCamp();v.fase='podio';v.quer=false;$('vsai').hidden=true;vendo=false;abre('podio');const w=vencedorCamp();
 if(!calm)confete();for(const[i,f]of(w===1?[523,494,440]:[523,659,784,1047]).entries())setTimeout(()=>blip(f,i===3?.9:.3,.18,'triangle'),250+i*130)}
const numeroQ=(q,n,x,y,z,c,k)=>{for(const[a,b,d,e]of n===1?[[-.04,.05,0,.34],[-.12,-.04,.24,.3],[-.13,.14,0,.06]]:[[-.13,.13,.28,.34],[.07,.13,.16,.34],[-.13,.13,.14,.2],[-.13,-.07,0,.2],[-.13,.13,0,.06]])box(q,x+a*k,x+b*k,y+d*k,y+e*k,z,z+.012,c,PANO)};
const DEGRAU=[[0,.62],[1.14,.34]];
const podioMesh=(a,b)=>mesh(q=>{for(const[i,[x,h]]of DEGRAU.entries()){box(q,x-.56,x+.56,-.25,h,-.5,.5,'#eef0ee',PANO);box(q,x-.58,x+.58,h-.05,h,-.52,.52,i?'#aeb6bf':'#e0b13c',PANO);numeroQ(q,i+1,x,i?.035:.11,.5,'#17191d',i?.68:1.15)}
 /* painel do fundo: as cores do campeão e a faixa quadriculada */
 for(const x of[-1.2,2.35])box(q,x-.05,x+.05,-.3,3.15,-1.18,-1.08,'#6d7782',PANO);box(q,-1.2,2.35,.45,3.05,-1.16,-1.12,'#131d2a',PANO);
 for(const[y0,y1,c]of[[1.15,1.35,a],[1.43,1.56,b],[1.64,1.7,'#eef0ee']])box(q,-1.17,2.32,y0,y1,-1.12,-1.1,c,PANO);
 for(let i=0;i<14;i++)for(let j=0;j<2;j++)box(q,-1.175+i*.25,-.925+i*.25,2.5+j*.25,2.75+j*.25,-1.12,-1.1,(i+j)%2?'#eef0ee':'#17191d',PANO)});
const tacaMesh=()=>mesh(q=>{const o='#e6b93e',e='#a87a1c';box(q,-.07,.07,-.2,-.13,-.07,.07,'#22262e',PANO);torno(q,[[-.13,0,0,.055,.055],[-.1,0,0,.02,.02],[-.03,0,0,.02,.02],[.02,0,0,.07,.07],[.1,0,0,.1,.1],[.2,0,0,.115,.115],[.2,0,0,.095,.095],[.12,0,0,.07,.07]],y=>y<-.05?e:o,{n:16,e:1});
 for(const s of[1,-1]){box(q,s>0?.1:-.16,s>0?.16:-.1,.15,.175,-.012,.012,o,PANO);box(q,s>0?.14:-.165,s>0?.165:-.14,.05,.17,-.012,.012,o,PANO);box(q,s>0?.08:-.16,s>0?.16:-.08,.04,.065,-.012,.012,o,PANO)}});
function gente(r,pele,cabelo){const o=roupa('macacao',r.macacao),l=roupa('luva',r.luva),s=roupa('sapato',r.sapato);return{c:guardaMalha(['p',o.id,l.id,s.id].join(),()=>corpoMesh(o,l,s)),r:guardaMalha('r'+o.id+pele,()=>rostoMesh(pele,cabelo,{a:o.a,b:o.b})),o}}
function montaPodio(){const v=vivo,w=vencedorCamp(),S=lugarPlano(),eu=gente(veste,'#d2a07a','#2b1c12'),ele=gente(limpaVeste(v.vesteRival),'#b57a52','#1d1612'),p=w===1?[ele,eu]:[eu,ele],c=p[0].o;
 podio={w,S,p,base:guardaMalha('podio'+c.id,()=>podioMesh(c.a==='#eef0ee'?c.b:c.a,c.c)),taca:guardaMalha('taca',tacaMesh),rival:v.v}}
/* o veículo do campeão fica do lado livre da tela; o do outro, atrás da ficha */
function carroPodio(meu){const campeao=meu===(podio.w!==1),l=campeao?3.7:-2.9,d=-.9,giro=campeao?-.5:.5,u=Math.sin(C.a),k=Math.cos(C.a),x=C.x+u*d+k*l,z=C.z+k*d-u*l,a=C.a+giro,s=Math.sin(a),c=Math.cos(a),h=(d,l)=>T.gh(x+s*d+c*l,z+c*d-s*l);
 return{...C,x,z,a,y:(h(1.3,0)+h(-1.3,0))/2,p:(h(1.3,0)-h(-1.3,0))/2.6,r:(h(0,.8)-h(0,-.8))/1.6,gp:undefined,gr:undefined,st:0}}
function drawPodio(vp,P=pCar){const t=calm?1:relogio()/1000,S=podio.S;if(podio.rival)drawCar(carroPodio(false),vp,0,podio.rival,P);
 const poe=(m,L)=>{use(P,{uM:mul(S,L)});gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)};use(P,{uVP:vp,uGhost:0,uSujo:0,uPool:T.pool(C.x,C.z),uSol:T.sol(C.x,C.z)});poe(podio.base,poeM(0,0,0));
 const resp=Math.sin(t*1.7)*.004,pes=[[.13,.1,.04],[-.13,.1,-.02]];
 /* campeão: ergue a taça, gira o corpo para mostrar e volta a segurar no peito */
 {const v=ciclo(t+1,7,.05,.8),B=poeM(DEGRAU[0][0],DEGRAU[0][1],0,Math.sin(t*.8)*.22),y=mix(1.16,1.86,v)+resp+Math.sin(t*5)*.02*v,z=mix(.3,.1,v);boneco(B,podio.p[0],{q:[Math.sin(t*1.6)*.02,.893,0],inc:-.05*v,cab:[Math.sin(t*.6)*.3,-.3*v],pes,maos:[1,-1].map(s=>[s*.1,y,z]),cotovelo:[[1,mix(-1,.1,v),-.1],[-1,mix(-1,.1,v),-.1]]},poe);poe(podio.taca,mul(B,poeM(0,y+.1,z+.02)))}
 /* segundo: aplaude olhando para o campeão e, de vez em quando, acena */
 {const B=poeM(DEGRAU[1][0],DEGRAU[1][1],0,-.12),a=ciclo(t,9,.68,.97),b=.035+Math.abs(Math.sin(t*7.5))*.075,ac=[-.42+Math.sin(t*7)*.1,1.72,.1];boneco(B,podio.p[1],{q:[0,.893,0],cab:[mix(-.65,.1,a),-.04],pes,maos:[[mix(b,.28,a),mix(1.2,.8,a)+resp,mix(.3,.08,a)],[-b,1.2,.3].map((x,i)=>mix(x,ac[i],a))]},poe)}}
function camPodio(){cam.ox=clamp(cam.ox,-.6,.6);cam.oy=clamp(cam.oy,-.08,.4);const f=.82,alto=innerWidth<innerHeight,R=8.1*clamp(cam.zo,.7,1.25)*(alto?1.5:1),an=C.a+.1+clamp(cam.ox+cam.px,-.6,.6)+(calm?0:Math.sin(relogio()/7000)*.1),el=clamp(.1+cam.oy+cam.py,.03,.5),cy=C.y+1.3;
 const x=C.x+Math.sin(an)*Math.cos(el)*R,z=C.z+Math.cos(an)*Math.cos(el)*R;cam.p=[x,Math.max(cy+Math.sin(el)*R,T.gh(x,z)+.5),z];const sh=Math.tan(f/2)*R*innerWidth/innerHeight*(alto?0:.3),rx=z-C.z,rz=C.x-x,n=Math.hypot(rx,rz);
 cam.t=[C.x-rx/n*sh,cy,C.z-rz/n*sh];return f}
