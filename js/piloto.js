'use strict';
/* ---------- Piloto ----------
   Capacete, macacão, luvas e sapatilhas de quem tem conta. A escolha vale na hora, fica no aparelho e sobe para a conta.
   a, b, c: cores; st: desenho; f: formato do capacete; v: viseira. Os ids vão para o banco: não mudar. */
const ROUPAS={
 capacete:{nome:'Capacete',L:[
  {id:'neve',name:'Neve',f:'aberto',a:'#eef0ee',b:'#c8281f',c:'#1c3f86',st:'faixa'},
  {id:'brasa',name:'Brasa',f:'aberto',a:'#c8281f',b:'#f2e3c2',c:'#17181c',st:'banda'},
  {id:'mata',name:'Mata',f:'aberto',a:'#1f5a3c',b:'#e9c63a',c:'#f0f0ec',st:'duas'},
  {id:'largada',name:'Largada',f:'aberto',a:'#f0f0ec',b:'#17181c',c:'#17181c',st:'xadrez'},
  {id:'noturno',name:'Noturno',f:'fechado',a:'#1b1e25',b:'#ff4b38',c:'#f0f0ec',st:'faixa',v:'#8a6416'},
  {id:'oceano',name:'Oceano',f:'fechado',a:'#1d49b8',b:'#f0f0ec',c:'#37b7c9',st:'base',v:'#10161d'},
  {id:'sertao',name:'Sertão',f:'fechado',a:'#e08a2c',b:'#5a3420',c:'#f2e3c2',st:'banda',v:'#10161d'},
  {id:'prata',name:'Prata',f:'fechado',a:'#b9c0c8',b:'#22262e',c:'#ff4b38',st:'metade',v:'#1d3f6b'},
  {id:'couro',name:'Couro 60',f:'classico',a:'#6e4526',b:'#4a2d18',c:'#d8c7a0',st:'duas'},
  {id:'creme',name:'Creme 70',f:'classico',a:'#efe2c4',b:'#1f5a3c',c:'#c8281f',st:'faixa'}]},
 macacao:{nome:'Macacão',L:[
  {id:'oficial',name:'Oficial 84',a:'#eef0ee',b:'#c8281f',c:'#1c3f86',st:'peito'},
  {id:'brasa',name:'Brasa',a:'#c8281f',b:'#f0f0ec',c:'#17181c',st:'ombros'},
  {id:'marinho',name:'Marinho',a:'#172a55',b:'#37b7c9',c:'#f0f0ec',st:'lateral'},
  {id:'mata',name:'Mata',a:'#1f5a3c',b:'#e9c63a',c:'#f0f0ec',st:'peito'},
  {id:'asfalto',name:'Asfalto',a:'#22262e',b:'#ff4b38',c:'#b9c0c8',st:'lateral'},
  {id:'areia',name:'Areia',a:'#cfae7a',b:'#5a3420',c:'#efe2c4',st:'ombros'},
  {id:'retro',name:'Azul 70',a:'#7fb2d6',b:'#f0f0ec',c:'#d9622b',st:'listras'},
  {id:'arlequim',name:'Arlequim',a:'#f2c230',b:'#17181c',c:'#f0f0ec',st:'metade'},
  {id:'coral',name:'Coral',a:'#e8735a',b:'#efe2c4',c:'#1f5f66',st:'listras'},
  {id:'mecanico',name:'Mecânico',a:'#4b5563',b:'#4b5563',c:'#e08a2c',st:'liso'}]},
 luva:{nome:'Luvas',L:[
  {id:'preta',name:'Preta',a:'#1c1f25',b:'#1c1f25',c:'#b9c0c8'},{id:'vermelha',name:'Vermelha',a:'#c8281f',b:'#17181c',c:'#f0f0ec'},
  {id:'branca',name:'Branca',a:'#eef0ee',b:'#1c3f86',c:'#c8281f'},{id:'azul',name:'Azul',a:'#1d49b8',b:'#f0f0ec',c:'#37b7c9'},
  {id:'verde',name:'Verde',a:'#1f5a3c',b:'#e9c63a',c:'#f0f0ec'},{id:'amarela',name:'Amarela',a:'#f2c230',b:'#17181c',c:'#17181c'},
  {id:'couro',name:'Couro',a:'#7a4b28',b:'#4a2d18',c:'#d8c7a0'},{id:'laranja',name:'Laranja',a:'#e0702c',b:'#22262e',c:'#f0f0ec'}]},
 sapato:{nome:'Sapatilhas',L:[
  {id:'preta',name:'Preta',a:'#1c1f25',b:'#f0f0ec',c:'#b9c0c8'},{id:'vermelha',name:'Vermelha',a:'#c8281f',b:'#17181c',c:'#f0f0ec'},
  {id:'branca',name:'Branca',a:'#eef0ee',b:'#c8281f',c:'#1c3f86'},{id:'azul',name:'Azul',a:'#1d49b8',b:'#f0f0ec',c:'#37b7c9'},
  {id:'verde',name:'Verde',a:'#1f5a3c',b:'#efe2c4',c:'#e9c63a'},{id:'amarela',name:'Amarela',a:'#f2c230',b:'#17181c',c:'#17181c'},
  {id:'couro',name:'Couro',a:'#7a4b28',b:'#2c1b10',c:'#d8c7a0'},{id:'bota',name:'Bota de barro',a:'#5b4a36',b:'#22262e',c:'#e08a2c',cano:1}]}};
const PECAS=Object.keys(ROUPAS),roupa=(k,id)=>ROUPAS[k].L.find(e=>e.id===id)||ROUPAS[k].L[0];

/* ---------- Modelo ---------- */
/* empilha anéis [y,cx,cz,rx,rz]; cor(y,x,z,ang) devolve cor, [cor,material] ou null para deixar aberto. ang 0 é a frente */
const PANO=4;
function torno(q,A,cor,{n=20,e=.8,m=PANO,ys=[]}={}){const R=[...A];for(const y of ys){const i=R.findIndex(r=>r[0]>y);if(i>0&&R[i-1][0]<y-.001){const a=R[i-1],b=R[i],t=(y-a[0])/(b[0]-a[0]);R.splice(i,0,a.map((v,k)=>mix(v,b[k],t)))}}
 const pot=v=>Math.sign(v)*Math.abs(v)**e,P=(r,j)=>{const t=(j-.5)/n*6.28319;return[r[1]+r[3]*pot(Math.sin(t)),r[0],r[2]+r[4]*pot(Math.cos(t))]};
 for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=P(R[i],j),b=P(R[i],j+1),c=P(R[i+1],j+1),d=P(R[i+1],j),t=j/n*6.28319,k=cor((R[i][0]+R[i+1][0])/2,(a[0]+b[0])/2,(a[2]+b[2])/2,t>Math.PI?t-6.28319:t);if(k)q(a,b,c,d,...(Array.isArray(k)?k:[k,m]))}
 for(const r of[R[0],R.at(-1)])for(let j=0;j<n;j++){const o=[r[1],r[0],r[2]],k=cor(r[0],0,0,Math.PI);if(k)q(o,P(r,j),P(r,j+1),o,...(Array.isArray(k)?k:[k,m]))}}
/* desenho do macacão: s é o lado (0 no tronco), g o ângulo em volta da peça */
function pano(o,y,x,g,s){const{a,b,c,st}=o,fora=s?Math.abs(Math.abs(g)-1.571)<.5&&Math.sign(g)===s:Math.abs(Math.abs(g)-1.571)<.35;
 if(st==='peito'){if(y>1.14&&y<1.24)return b;if(y>1.24&&y<1.28)return c;if(s&&y<.84&&fora)return b}
 if(st==='ombros'){if(y>1.3)return b;if(y>1.27)return c;if(y<.3)return b}
 if(st==='lateral'&&fora)return b;
 if(st==='listras'){if(!s&&x>.045&&x<.1)return b;if(!s&&x>.1&&x<.15)return c;if(s>0&&y<.84&&Math.abs(g)<.35)return b}
 if(st==='metade')return(s?(y>.86?s>0:s<0):x>0)?a:b;
 return a}
const macacaoMesh=o=>mesh(q=>{const Y=[1.14,1.24,1.28,1.3,1.27];
 torno(q,[[.84,0,0,.165,.115],[.95,0,0,.16,.108],[1.1,0,.004,.174,.116],[1.28,0,.008,.2,.126],[1.39,0,.002,.195,.115],[1.45,0,-.004,.13,.085],[1.48,0,-.004,.075,.07]],(y,x,z,g)=>y>.945&&y<.99?o.c:y>1.45?o.b:pano(o,y,x,g,0),{n:28,ys:[...Y,.945,.99]});
 torno(q,[[1.44,0,0,.062,.062],[1.56,0,0,.058,.058]],()=>'#d9d6cc');
 /* suporte de pescoço, zíper, bolso e emblemas */
 torno(q,[[1.43,0,-.012,.115,.1],[1.5,0,-.03,.1,.088]],(y,x,z,g)=>Math.abs(g)<.7?null:'#1b1e25',{m:0});
 box(q,-.006,.006,1,1.42,.1,.128,'#15171b',PANO);
 for(const[x0,x1,y0,y1,c]of[[.045,.125,1.3,1.335,'#f0f0ec'],[-.125,-.045,1.3,1.335,o.c],[-.12,-.06,1.06,1.1,'#f0f0ec']])box(q,x0,x1,y0,y1,.1,.139,c,PANO);
 for(const s of[1,-1]){
  torno(q,[[.15,s*.108,-.012,.046,.056],[.24,s*.108,-.01,.07,.08],[.36,s*.106,-.006,.07,.08],[.5,s*.104,.008,.066,.074],[.56,s*.103,.008,.07,.078],[.74,s*.096,.002,.084,.096],[.89,s*.085,0,.088,.108]],(y,x,z,g)=>pano(o,y,x,g,s),{ys:[.3,.84]});
  /* braço com o cotovelo um pouco dobrado */
  torno(q,[[.9,s*.292,.075,.041,.045],[1,s*.294,.045,.049,.053],[1.12,s*.285,0,.053,.057],[1.3,s*.25,-.008,.06,.066],[1.38,s*.222,-.006,.066,.07],[1.43,s*.18,-.004,.05,.056]],(y,x,z,g)=>pano(o,y,x,g,s),{ys:Y});}});
const sapatoMesh=sap=>mesh(q=>{const cano=sap.cano?.34:.2;for(const s of[1,-1]){
  /* sapatilha: sola, peito do pé e cano */
  torno(q,[[0,s*.115,.045,.05,.142],[.028,s*.115,.045,.052,.146]],()=>sap.b);
  torno(q,[[.028,s*.115,.044,.049,.14],[.065,s*.115,.038,.049,.132],[.1,s*.113,.012,.05,.1],[.14,s*.11,-.01,.05,.066],[cano,s*.107,-.01,sap.cano?.083:.06,sap.cano?.093:.07]],(y,x,z,g)=>y>cano-.025||y<.07&&Math.abs(g)<.5?sap.c:y>.07&&y<.1&&Math.abs(g)>.6&&Math.abs(g)<2?sap.c:sap.a,{ys:[.07,cano-.025]});}});
const luvaMesh=l=>mesh(q=>{for(const s of[1,-1]){
  /* luva: punho, mão, dedos e polegar */
  torno(q,[[.855,s*.292,.085,.045,.05],[.925,s*.292,.068,.051,.056]],()=>l.b);
  torno(q,[[.7,s*.276,.118,.018,.03],[.73,s*.28,.114,.026,.041],[.79,s*.286,.102,.031,.048],[.86,s*.292,.085,.036,.042]],(y,x,z,g)=>y>.775&&y<.8||y>.8&&Math.sign(g)===s&&Math.abs(Math.abs(g)-1.571)<.5?l.c:l.a,{ys:[.775,.8]});
  torno(q,[[.75,s*.262,.158,.012,.014],[.79,s*.266,.152,.016,.018],[.83,s*.276,.132,.016,.02]],()=>l.a,{n:8})}});
const cabecaMesh=(o,vazio)=>mesh(q=>{const{f,a,b,c,st}=o,ab=f!=='fechado';
 const cor=(y,x,z,g)=>{const t=Math.abs(g),ax=Math.abs(x);
  if(ab?y<(f==='classico'?1.7:1.705)&&t<.98:y>1.615&&y<1.715&&t<1.3)return ab?null:[o.v,3];
  if(!ab&&y>1.6&&y<1.73&&t<1.5)return['#17181c',0];
  if(f==='classico'&&y<1.6)return[b,PANO];
  if(st==='faixa'){if(ax<.032)return b;if(ax<.05)return c}
  if(st==='duas'){if(ax>.022&&ax<.06)return b;if(ax>.075&&ax<.088)return c}
  if(st==='banda'){if(y>1.73&&y<1.765)return b;if(y>1.765&&y<1.785)return c}
  if(st==='base'){if(y<1.6)return b;if(y>1.73&&y<1.75)return c}
  if(st==='metade'){if(ax<.014)return c;if(x>0)return b}
  if(st==='xadrez'&&y>1.72&&y<1.8)return(Math.floor(g/.2244+.5)+(y>1.76?1:0))&1?b:a;
  return a};
 torno(q,[[1.5,0,.01,.1,.112],[1.535,0,.018,.121,.147],[1.58,0,.016,.134,.162],[1.64,0,.006,.14,.162],[1.72,0,0,.14,.156],[1.77,0,-.004,.127,.142],[1.81,0,-.006,.103,.116],[1.84,0,-.006,.066,.075],[1.853,0,-.006,.02,.022]],cor,{n:28,e:.94,m:f==='classico'?PANO:0,ys:[1.6,1.615,1.7,1.705,1.715,1.73,1.75,1.76,1.765,1.785,1.8]});
 if(!ab)return box(q,-.03,.03,1.55,1.575,.165,.18,'#17181c',0);
 if(vazio)return;
 /* rosto coberto pela balaclava e óculos */
 torno(q,[[1.49,0,0,.07,.075],[1.54,0,.012,.085,.105],[1.6,0,.014,.096,.118],[1.66,0,.01,.1,.118],[1.73,0,0,.1,.112]],()=>'#e4e0d5');
 box(q,-.012,.012,1.585,1.625,.11,.142,'#d6d1c4',PANO);
 if(f==='classico'){for(const s of[1,-1]){const X=(u,v)=>s>0?[u,v]:[-v,-u];box(q,...X(.014,.084),1.615,1.682,.09,.142,c,0);box(q,...X(.022,.076),1.623,1.674,.13,.147,'#1b242c',3)}box(q,-.02,.02,1.64,1.655,.11,.138,c,0);box(q,-.143,.143,1.635,1.66,-.1,.07,'#2c1b10',PANO)}
 else{box(q,-.088,.088,1.625,1.678,.08,.136,'#17181c',0);box(q,-.078,.078,1.632,1.671,.12,.141,'#2a3a48',3);
  /* pala e microfone */
  const p=(x,z,y)=>[x,y,z];for(const[y,k]of[[1.725,0],[1.712,0]])q(p(-.125,.085,y),p(.125,.085,y),p(.1,.235,y-.018),p(-.1,.235,y-.018),'#1b1e25',k);q(p(-.1,.235,1.707),p(.1,.235,1.707),p(.1,.235,1.694),p(-.1,.235,1.694),'#1b1e25',0);
  q([.128,1.575,.09],[.128,1.587,.09],[.03,1.562,.15],[.03,1.55,.15],'#17181c',0);box(q,.005,.04,1.543,1.568,.138,.16,'#17181c',0)}});

/* ---------- Escolha ---------- */
const PADRAO=()=>Object.fromEntries(PECAS.map(k=>[k,ROUPAS[k].L[0].id]));
let veste=PADRAO(),pendeVeste=false,peca='capacete',editando=false,salvaEm=0,estadoP='';const malhaP={};
const chaveP=()=>'piloto.'+conta.uid,limpaVeste=o=>Object.fromEntries(PECAS.map(k=>[k,roupa(k,o?.[k]).id]));
function carregaVeste(){const s=conta&&store.get(chaveP());veste=limpaVeste(s);pendeVeste=!!s?.pend;estadoP=''}
const guardaVeste=()=>store.set(chaveP(),{...veste,pend:pendeVeste});
const avisoP=t=>{estadoP=t;$('psalvo').textContent=t};
/* o que foi mudado aqui e ainda não subiu vale mais que o da conta */
async function enviaVeste(){clearTimeout(salvaEm);const c=conta;if(!c||!pendeVeste)return;const v={...veste};
 try{await banco(':commit',{writes:[{update:{name:`${NUVEM.raiz}/pilotos/${c.uid}`,fields:{nome:txt(c.nome),...Object.fromEntries(PECAS.map(k=>[k,txt(v[k])]))}}}]});if(conta!==c)return;if(PECAS.every(k=>veste[k]===v[k])){pendeVeste=false;guardaVeste();avisoP('Salvo na sua conta.')}}
 catch{if(conta===c)avisoP('Salvo neste aparelho. Sobe para a conta quando der.')}}
async function sincronizaVeste(){const c=conta;if(!c)return;if(pendeVeste)return enviaVeste();
 const d=await banco('/pilotos/'+c.uid,undefined,'GET').catch(()=>null);if(conta!==c||pendeVeste||!d?.fields)return;veste=limpaVeste(Object.fromEntries(PECAS.map(k=>[k,d.fields[k]?.stringValue])));guardaVeste();if(tela==='piloto'&&mode==='menu')telaPiloto()}
function vesteItem(i,foca=true){const L=ROUPAS[peca].L,e=L[i];if(!e)return;if(veste[peca]!==e.id){veste[peca]=e.id;pendeVeste=true;guardaVeste();avisoP('Salvando...');clearTimeout(salvaEm);salvaEm=setTimeout(enviaVeste,1200)}
 [...$('plista').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));const b=$('plista').children[i];if(foca)b.focus({preventScroll:true});b.scrollIntoView(centro())}
function telaPiloto(){$('piloto').classList.toggle('edita',editando);for(const k of['pabas','plista','ppronto','psalvo'])$(k).hidden=!editando;for(const k of['pnum','pedita','bsenha','bsair'])$(k).hidden=editando;$('ptit').textContent=editando?'Editar piloto':'Piloto';
 $('pabas').innerHTML=PECAS.map(k=>`<button data-peca="${k}" aria-pressed="${k===peca}">${ROUPAS[k].nome}</button>`).join('');
 $('plista').innerHTML=ROUPAS[peca].L.map((e,i)=>`<button data-i="${i}" aria-pressed="${e.id===veste[peca]}"><b>${e.name}</b><i>${[e.a,e.b,e.c].map(c=>`<u style="background:${c}"></u>`).join('')}</i></button>`).join('');$('psalvo').textContent=estadoP;
 if(TOQUE)$('plista').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})}
function mudaPeca(k){peca=k;telaPiloto();cam.ox=0;cam.solta=9;foco()}
const vizinhaPeca=v=>mudaPeca(PECAS[(PECAS.indexOf(peca)+v+PECAS.length)%PECAS.length]);
/* setas: um eixo troca a peça, o outro corre a lista e depois os botões da tela */
function comandoPiloto(c){const v=c==='cima'||c==='esq'?-1:1,h=c==='esq'||c==='dir';if(h!==TOQUE)return vizinhaPeca(v);
 const B=[...$('plista').children,$('ppronto')].filter(b=>b.offsetParent),n=$('plista').children.length;let i=B.indexOf(document.activeElement);if(i<0)i=ROUPAS[peca].L.findIndex(e=>e.id===veste[peca]);
 const j=clamp(i+v,0,B.length-1);j<n?vesteItem(j):B[j].focus()}
$('pabas').onclick=e=>{const b=e.target.closest('button');if(b)mudaPeca(b.dataset.peca)};
$('plista').onclick=e=>{const b=e.target.closest('button');if(b)vesteItem(+b.dataset.i)};

/* ---------- Cena ----------
   De pé, à frente do carro. A câmera chega perto da peça escolhida; arrastar gira em volta. */
/* a tela abre com os números; a roupa só muda depois de Editar */
function editaPiloto(v){editando=v;telaPiloto();if(!v)telaNumeros();cam.ox=cam.oy=0;cam.solta=9;foco()}
$('pedita').onclick=()=>editaPiloto(true);$('ppronto').onclick=()=>editaPiloto(false);
const noPiloto=()=>mode==='menu'&&tela==='piloto',camP={y:0,r:0};
const ALVO_P={capacete:[1.62,1.55],macacao:[.98,3.3],luva:[.95,1.75],sapato:[.3,1.75]};
function lugarP(){const s=Math.sin(C.a),k=Math.cos(C.a),x=C.x+s*3-k*.5,z=C.z+k*3+s*.5;return{x,z,y:T.gh(x,z)+.01,a:C.a+.12}}
function camPiloto(dt){const p=lugarP(),[y,r]=editando?ALVO_P[peca]:ALVO_P.macacao,q=camP.r?1-Math.exp(-dt*6):1;camP.y+=(y-camP.y)*q;camP.r+=(r-camP.r)*q;
 const R=camP.r*cam.zo*(innerWidth<innerHeight?1.5:1),an=p.a+.42+cam.ox+cam.px,el=clamp(.1+cam.oy+cam.py,-.12,.9),f=.82,x=p.x+Math.sin(an)*Math.cos(el)*R,z=p.z+Math.cos(an)*Math.cos(el)*R,cy=p.y+camP.y;
 cam.p=[x,Math.max(cy+Math.sin(el)*R,T.gh(x,z)+.15),z];
 /* no computador a lista fica à esquerda, então o piloto vai para a direita; no celular ela fica embaixo */
 const meia=Math.tan(f/2)*R,d=!TOQUE?.26:editando?.04:.2,sh=meia*innerWidth/innerHeight*d,rx=-(p.z-z),rz=p.x-x,n=Math.hypot(rx,rz);
 cam.t=[p.x-rx/n*sh,cy-(TOQUE&&editando?meia*.18:0),p.z-rz/n*sh];return f}
function drawPiloto(vp,P=pCar){const o=roupa('macacao',veste.macacao),l=roupa('luva',veste.luva),s=roupa('sapato',veste.sapato),h=roupa('capacete',veste.capacete),p=lugarP(),t=calm?0:relogio()/1000;
 const corpo=[malhaP['m'+o.id]??=macacaoMesh(o),malhaP['l'+l.id]??=luvaMesh(l),malhaP['s'+s.id]??=sapatoMesh(s)],cab=malhaP['c'+h.id]??=cabecaMesh(h);
 const poe=(m,M)=>{use(P,{uVP:vp,uM:M,uGhost:0,uSujo:0,uPool:T.pool(p.x,p.z),uSol:T.sol(p.x,p.z)});gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)};
 /* respira, balança de leve e olha em volta */
 const c={...p,p:0,r:Math.sin(t*.9)*.006},B=carM(c),e=1+Math.sin(t*1.7)*.0025;for(const i of[4,5,6])B[i]*=e;for(const m of corpo)poe(m,B);
 const g=Math.sin(t*.47)*Math.sin(t*.21)*.35,H=carM({...c,a:p.a+g});for(const i of[4,5,6])H[i]*=e;poe(cab,H)}
carregaVeste();
