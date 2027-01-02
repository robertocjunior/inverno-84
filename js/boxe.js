'use strict';
/* ---------- Box ----------
   Última tela antes da largada: o carro na tenda ou na garagem, com os mecânicos e o piloto, e o placar ao lado.
   Os bonecos têm juntas. Cada pose diz onde ficam quadril, mãos e pés; cotovelos e joelhos saem por conta. */
const noBox=()=>mode==='menu'&&tela==='box';
const V3={s:(a,b)=>a.map((v,i)=>v+b[i]),d:(a,b)=>a.map((v,i)=>v-b[i]),k:(a,f)=>a.map(v=>v*f),p:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
const mat=(X,Y,Z,P)=>new Float32Array([...X,0,...Y,0,...Z,0,...P,1]);
const poeM=(x,y,z,a=0,p=0)=>{const s=Math.sin(a),c=Math.cos(a),u=Math.sin(p),v=Math.cos(p);return mat([c,0,-s],[s*u,v,c*u],[s*v,-u,c*v],[x,y,z])};
const giraZ=r=>{const s=Math.sin(r),c=Math.cos(r);return mat([c,s,0],[-s,c,0],[0,0,1],[0,0,0])};
const vai=(M,p)=>[0,1,2].map(i=>M[i]*p[0]+M[4+i]*p[1]+M[8+i]*p[2]+M[12+i]);
/* matriz rígida: ponto da cena visto de dentro da peça */
const volve=(M,p)=>{const d=[p[0]-M[12],p[1]-M[13],p[2]-M[14]];return[0,4,8].map(i=>M[i]*d[0]+M[i+1]*d[1]+M[i+2]*d[2])};
/* osso de A para B, com a frente virada para f */
const osso=(A,B,f)=>{const Y=norm(V3.d(A,B)),Z=norm(V3.d(f,V3.k(Y,V3.p(f,Y))));return mat(V3.x(Y,Z),Y,Z,A)};
function dobra(A,B,l,m,polo){const d=V3.d(B,A),D=Math.max(Math.hypot(...d),.01),u=V3.k(d,1/D),L=clamp(D,Math.abs(l-m)+.01,l+m-.002),a=(l*l-m*m+L*L)/(2*L),h=Math.sqrt(Math.max(l*l-a*a,0)),p=norm(V3.d(polo,V3.k(u,V3.p(polo,u))));return[V3.s(A,V3.s(V3.k(u,a),V3.k(p,h))),V3.s(A,V3.k(u,L))]}

/* ---------- Peças do boneco ---------- */
const bola=(r,y=0,k=1)=>[[y+r*.95,0,0,r*.3*k,r*.3],[y+r*.7,0,0,r*.72*k,r*.72],[y,0,0,r*k,r]];
function corpoMesh(o,l,s){const P=(y,g,x,d)=>pano(o,y,x,g,d),D={};
 D.tronco=mesh(q=>{torno(q,[[-.07,0,0,.14,.11],[0,0,0,.168,.122],[.07,0,0,.16,.108],[.2,0,.004,.174,.116],[.38,0,.008,.2,.126],[.49,0,.002,.195,.115],[.55,0,-.004,.13,.085],[.58,0,-.004,.07,.066]],(y,x,z,g)=>y>.045&&y<.09?o.c:y>.55?o.b:P(y+.9,g,x,0),{n:22,ys:[.045,.09,.24,.34,.38,.4,.37]});
  box(q,-.006,.006,.1,.52,.1,.128,'#15171b',PANO);box(q,.045,.125,.4,.435,.1,.139,'#f0f0ec',PANO)});
 D.coxa=mesh(q=>torno(q,[...bola(.1),[-.2,0,0,.085,.095],[-.38,0,.004,.068,.076],[-.44,0,.004,.05,.056]].reverse(),(y,x,z,g)=>P(.9+y,g,x,0),{n:14,ys:[]}));
 D.canela=mesh(q=>torno(q,[...bola(.07),[-.14,0,-.012,.071,.082],[-.28,0,-.006,.064,.074],[-.36,0,0,.05,.058]].reverse(),(y,x,z,g)=>P(.5+y,g,x,0),{n:14,ys:[-.2]}));
 D.pe=mesh(q=>{torno(q,[[-.1,0,.055,.05,.142],[-.072,0,.055,.052,.146]],()=>s.b,{n:14});torno(q,[[-.072,0,.054,.049,.14],[-.035,0,.048,.049,.132],[0,0,.022,.05,.1],[.04,0,0,.05,.066],[.1,0,0,.056,.064]],(y,x,z,g)=>y>.075?s.c:s.a,{n:14,ys:[.075]})});
 D.braco=mesh(q=>torno(q,[...bola(.072),[-.12,0,0,.058,.063],[-.28,0,0,.05,.054],[-.32,0,0,.036,.04]].reverse(),(y,x,z,g)=>P(1.39+y,g,x,0),{n:14,ys:[-.1,-.13]}));
 D.ante=mesh(q=>{torno(q,[...bola(.052),[-.1,0,0,.05,.054],[-.21,0,0,.042,.045]].reverse(),(y,x,z,g)=>P(1.1+y,g,x,0),{n:14});
  torno(q,[[-.44,0,.012,.016,.022],[-.41,0,.01,.026,.036],[-.34,0,.004,.031,.045],[-.27,0,0,.034,.04],[-.19,0,0,.046,.05]],(y,x,z,g)=>y>-.245?l.b:l.a,{n:12,ys:[-.245]});torno(q,[[-.36,.02,.05,.012,.014],[-.29,.012,.036,.015,.018]],()=>l.a,{n:8})});
 return D}
const rostoMesh=(pele,cabelo,b)=>mesh(q=>{torno(q,[[-.06,0,0,.056,.056],[.02,0,.002,.054,.058],[.05,0,.02,.058,.074],[.09,0,.014,.074,.092],[.15,0,.006,.082,.1],[.2,0,0,.08,.097],[.245,0,-.004,.062,.076],[.27,0,-.004,.02,.026]],(y,x,z,g)=>b&&y>.19?[b.a,PANO]:y>.085&&Math.abs(g)>1.75||y>.21?[cabelo,PANO]:[pele,PANO],{n:20,ys:[.085,.19,.21]});
 for(const s of[1,-1]){box(q,s>0?.02:-.045,s>0?.045:-.02,.142,.157,.085,.104,'#22262c',PANO);box(q,s>0?.018:-.05,s>0?.05:-.018,.166,.174,.085,.106,cabelo,PANO);box(q,s>0?.076:-.092,s>0?.092:-.076,.11,.16,-.02,.016,pele,PANO)}
 box(q,-.011,.011,.108,.145,.09,.122,pele,PANO);box(q,-.024,.024,.082,.089,.08,.1,'#8a4a3c',PANO);
 if(b){torno(q,[[.19,0,0,.088,.106],[.225,0,-.002,.084,.1],[.262,0,-.004,.06,.072],[.285,0,-.004,.014,.016]],()=>b.a,{n:18});q([-.07,.196,.08],[.07,.196,.08],[.056,.184,.19],[-.056,.184,.19],b.b,PANO);q([-.07,.19,.08],[.07,.19,.08],[.056,.178,.19],[-.056,.178,.19],b.b,PANO);box(q,-.022,.022,.21,.245,.08,.101,b.b,PANO)}});
/* só o capacete, vazio, para ficar ao lado do piloto */
const cascoMesh=h=>cabecaMesh(h,true);

/* desenha um boneco: B é onde ele está; p, a pose daquele instante */
function boneco(B,g,p,poe){const sE=[1,-1],q=p.q||[0,.9,0],tr=mul(poeM(...q),mul(giraZ(p.lat||0),poeM(0,0,0,p.tor||0,p.inc||0))),pr=p.frente||[0,0,1];poe(g.c.tronco,mul(B,tr));
 const cab=p.cab||[0,0];poe(g.r,mul(B,mul(tr,poeM(0,.575,-.002,cab[0],cab[1]-(p.inc||0)*.6))));
 for(const[i,s]of sE.entries()){const h=V3.s(q,[s*.088,0,0]),[k,a]=dobra(h,p.pes[i],.4,.4,p.joelho?.[i]||[s*.12,0,1]);poe(g.c.coxa,mul(B,osso(h,k,pr)));poe(g.c.canela,mul(B,osso(k,a,pr)));
  const pe=p.sola?.[i];poe(g.c.pe,mul(B,pe?mat(V3.x(pe[0],pe[1]),pe[0],pe[1],a):mat([1,0,0],[0,1,0],[0,0,1],a)));
  const o=vai(tr,[s*.2,.485,0]),[c,m]=dobra(o,p.maos[i],.28,.34,p.cotovelo?.[i]||[s*.7,-1,-.25]);poe(g.c.braco,mul(B,osso(o,c,[0,0,1])));poe(g.c.ante,mul(B,osso(c,m,p.palma||[0,.3,1])))}}

/* ---------- Cenário ---------- */
const COR_BOX={metal:'#8d98a5',escuro:'#232a33'};
const pneuQ=(q,x,y,z,r=.33)=>{torno(q,[[y,x,z,r*.9,r*.9],[y+.04,x,z,r,r],[y+.17,x,z,r,r],[y+.21,x,z,r*.9,r*.9]],()=>'#17191d',{n:18,e:1});torno(q,[[y+.2,x,z,r*.58,r*.58],[y+.216,x,z,r*.5,r*.5]],()=>'#b7bec6',{n:14,e:1,m:0})};
const tendaMesh=(a,b)=>mesh(q=>{const X=3.2,F=2.9,T0=-3.3,A=2.45,Z=3.4,ap=[0,Z,-.2],c=[[-X,T0],[X,T0],[X,F],[-X,F]];
 for(const[x,z]of c){box(q,x-.035,x+.035,-.6,A,z-.035,z+.035,'#d5dade',0);box(q,x-.14,x+.14,-.05,.06,z-.14,z+.14,'#3a4049',PANO)}
 for(let i=0;i<4;i++){const[p,r]=[c[i],c[(i+1)%4]],n=8,L=(u,y)=>[mix(p[0],r[0],u),y,mix(p[1],r[1],u)];for(let j=0;j<n;j++){const k=j%2?a:b;q(L(j/n,A),L((j+1)/n,A),ap,ap,k,PANO);q(L(j/n,A-.26),L((j+1)/n,A-.26),L((j+1)/n,A),L(j/n,A),j%2?b:a,PANO)}}
 for(const x of[-X,X])box(q,x-.02,x+.02,A-.05,A,T0,F,'#d5dade',0);for(const z of[T0,F])box(q,-X,X,A-.05,A,z-.02,z+.02,'#d5dade',0);
 /* lona baixa no fundo e varal de luz na frente */
 box(q,-X,X,.05,.95,T0-.01,T0+.01,a,PANO);box(q,-X,X,.42,.58,T0+.01,T0+.02,b,PANO);
 for(let i=0;i<9;i++){const x=-2.9+i*.725,y=2.16-Math.sin((i%4)/4*Math.PI)*.07;box(q,x-.03,x+.03,y-.045,y+.03,F-.13,F-.07,'#ffe2b0',2)}});
const garagemMesh=(a,b)=>mesh(q=>{const X=3.7,T0=-3.6,F=2.7,A=2.95,par='#c3c9cf',L=14;
 box(q,-X,X,-.5,.025,T0,F,'#70767d',PANO);for(const x of[-1.45,1.45])box(q,x-.04,x+.04,.02,.031,-2.8,F-.1,'#e9c63a',PANO);
 for(let i=0;i<L;i++){const x=mix(-X,X,i/L);box(q,x,x+2*X/L,0,A,T0-.08,T0,i%2?par:'#b9c0c7',PANO)}
 for(const s of[-1,1]){for(let i=0;i<10;i++){const z=mix(T0,F,i/10),x=s*X;box(q,Math.min(x,x+s*.08),Math.max(x,x+s*.08),0,A,z,z+(F-T0)/10,i%2?par:'#b9c0c7',PANO)}const x=s*(X-.01);box(q,Math.min(x,x-s*.01),Math.max(x,x-s*.01),1,1.28,T0,F,a,PANO)}
 box(q,-X,X,1,1.28,T0,T0+.01,a,PANO);box(q,-X,X,1.3,1.36,T0,T0+.01,b,PANO);
 box(q,-X-.1,X+.1,A,A+.14,T0-.1,F+.05,'#3a424d',PANO);box(q,-X-.1,X+.1,A-.1,A+.42,F,F+.12,a,PANO);box(q,-X-.1,X+.1,A+.1,A+.2,F+.12,F+.13,b,PANO);for(const s of[-1,1])box(q,s*X-.12,s*X+.12,0,A,F-.05,F+.12,'#3a424d',PANO);
 for(const x of[-1.9,1.9])for(const z of[-1.9,.9]){box(q,x-.09,x+.09,A-.09,A,z-.75,z+.75,'#dfe4e8',0);box(q,x-.05,x+.05,A-.12,A-.09,z-.7,z+.7,'#fff6e0',2)}
 /* painel de ferramentas e prateleira */
 box(q,-2.9,-.9,1.5,2.5,T0+.01,T0+.05,'#3d4650',PANO);for(let i=0;i<9;i++){const x=-2.75+i*.21,h=.3+(i*7%5)*.07;box(q,x,x+.045,2.35-h,2.35,T0+.05,T0+.08,i%3?'#aab3bc':'#c8281f',0)}
 box(q,.9,3,1.62,1.67,T0,T0+.4,'#4a525c',PANO);for(const[i,k]of['#c8281f','#e9c63a','#1d49b8','#3d4650','#c8281f'].entries())box(q,1+i*.38,1.24+i*.38,1.67,1.9+(i%2)*.08,T0+.08,T0+.3,k,PANO)});
/* o que fica no chão, nos dois cenários */
const trecosMesh=(a,b)=>mesh(q=>{const x=-2.45,z=-.35;
 box(q,x-.24,x+.24,.1,.86,z-.36,z+.36,a,0);for(let i=0;i<4;i++){const y=.16+i*.17;box(q,x-.2,x+.2,y,y+.14,z+.36,z+.375,b,0);box(q,x-.12,x+.12,y+.09,y+.11,z+.375,z+.395,'#c5ccd3',0);box(q,x+.24,x+.255,y,y+.14,z-.32,z+.32,b,0)}for(const i of[-1,1])for(const j of[-1,1])box(q,x+i*.18-.03,x+i*.18+.03,0,.1,z+j*.29-.03,z+j*.29+.03,'#17191d',PANO);
 box(q,x-.14,x+.1,.86,.9,z-.2,z+.05,'#aab3bc',0);box(q,x+.02,x+.07,.86,.89,z-.1,z+.28,'#c5ccd3',0);
 for(const[i,j,n]of[[-2.3,-2.5,3],[-1.55,-2.65,2],[2.45,-2.5,4]])for(let k=0;k<n;k++)pneuQ(q,i+(k%2)*.03,k*.215,j);
 /* galão e caixa térmica, onde o capacete descansa */
 box(q,1.55,1.85,0,.42,-2.75,-2.55,'#c8281f',PANO);box(q,1.62,1.78,.42,.47,-2.68,-2.62,'#17191d',PANO);
 box(q,2.5,2.98,.02,.34,1.35,1.75,'#1d5f9e',0);box(q,2.48,3,.34,.42,1.33,1.77,'#eef0ee',0)});
const cadeiraMesh=a=>mesh(q=>{for(const s of[-.27,.27]){for(const[z0,z1]of[[-.2,.22],[.22,-.2]])q([s-.014,0,z0],[s+.014,0,z0],[s+.014,.6,z1],[s-.014,.6,z1],'#b58a55',PANO),q([s,0,z0-.016],[s,0,z0+.016],[s,.6,z1+.016],[s,.6,z1-.016],'#b58a55',PANO);box(q,s-.035,s+.035,.6,.63,-.24,.26,'#b58a55',PANO);box(q,s-.016,s+.016,.6,1.02,-.24,-.205,'#b58a55',PANO)}
 box(q,-.26,.26,.41,.43,-.2,.22,a,PANO);box(q,-.27,.27,.74,.98,-.24,-.222,a,PANO)});
const COISAS={revista:()=>mesh(q=>{for(const s of[1,-1]){const a=[0,0,0],b=[s*.15,0,.035],c=[s*.15,.21,.035],d=[0,.21,0];q(a,b,c,d,s>0?'#c8281f':'#e9c63a',PANO);q(...[a,b,c,d].map(p=>[p[0],p[1],p[2]-.006]),'#f4f1e6',PANO);for(let i=0;i<4;i++)q([s*.03,.04+i*.04,-.002],[s*.13,.04+i*.04,.021],[s*.13,.055+i*.04,.021],[s*.03,.055+i*.04,-.002],'#8b8f95',PANO)}}),
 garrafa:()=>mesh(q=>torno(q,[[-.09,0,0,.032,.032],[.06,0,0,.034,.034],[.1,0,0,.014,.014],[.125,0,0,.015,.015]],y=>y>.1?['#1d49b8',0]:y>-.03&&y<.03?['#f0f0ec',0]:['#8fc7e6',0],{n:12,e:1,ys:[-.03,.03]})),
 celular:()=>mesh(q=>{box(q,-.036,.036,-.075,.075,-.005,.005,'#15181d',0);box(q,-.032,.032,-.065,.065,-.008,-.005,'#a9c8e6',2)}),
 pano:()=>mesh(q=>box(q,-.09,.09,-.01,.014,-.075,.075,'#e9c63a',PANO)),
 chave:()=>mesh(q=>{box(q,-.24,.24,-.013,.013,-.013,.013,'#c5ccd3',0);box(q,-.013,.013,-.24,.24,-.013,.013,'#c5ccd3',0);box(q,-.02,.02,-.02,.02,-.01,.09,'#8d98a5',0)}),
 prancheta:()=>mesh(q=>{box(q,-.12,.12,-.16,.16,-.008,0,'#7a4b28',PANO);box(q,-.105,.105,-.15,.13,-.014,-.008,'#f4f1e6',PANO);box(q,-.04,.04,.12,.16,-.02,-.008,'#c5ccd3',0)}),
 martelo:()=>mesh(q=>{box(q,-.012,.012,-.012,.012,-.04,.2,'#b58a55',PANO);box(q,-.02,.02,-.06,.05,.2,.245,'#aab3bc',0)}),
 ferramenta:()=>mesh(q=>{box(q,-.012,.012,-.006,.006,-.05,.15,'#c5ccd3',0);box(q,-.028,.028,-.008,.008,.15,.2,'#c5ccd3',0)}),
 manometro:()=>mesh(q=>{torno(q,[[-.015,0,0,.05,.05],[.015,0,0,.05,.05]],()=>'#c8281f',{n:12,e:1,m:0});torno(q,[[.014,0,0,.04,.04],[.018,0,0,.04,.04]],()=>'#f0f0ec',{n:12,e:1,m:0});box(q,-.004,.004,.018,.022,-.005,.032,'#15171b',0)}),
 cabo:()=>mesh(q=>box(q,-.009,.009,-1,0,-.009,.009,'#15171b',PANO)),
 galao:()=>mesh(q=>{box(q,-.13,.13,-.18,.16,-.075,.075,'#c8281f',PANO);box(q,-.1,.1,-.1,.1,-.08,.08,'#a81f18',PANO);box(q,-.07,.07,.19,.21,-.045,-.015,'#17191d',PANO);for(const x of[-.07,.05])box(q,x,x+.02,.15,.2,-.045,-.015,'#17191d',PANO);q([-.022,.15,.03],[.022,.15,.03],[.012,.29,.12],[-.012,.29,.12],'#e9c63a',PANO);q([-.022,.15,.065],[.022,.15,.065],[.012,.29,.145],[-.012,.29,.145],'#e9c63a',PANO);for(const s of[-1,1])q([s*.022,.15,.03],[s*.022,.15,.065],[s*.012,.29,.145],[s*.012,.29,.12],'#e9c63a',PANO)}),
 disco:()=>mesh(q=>{torno(q,[[-.02,0,0,.17,.17],[.02,0,0,.17,.17]],()=>'#aab3bc',{n:18,e:1,m:0});torno(q,[[.02,0,0,.07,.07],[.07,0,0,.06,.06]],()=>'#4a525c',{n:12,e:1,m:0})}),
 macaco:()=>mesh(q=>{box(q,-.13,.13,.05,.15,-1.1,.04,'#c8281f',0);box(q,-.17,.17,0,.07,-1.05,-.97,'#17191d',PANO);box(q,-.17,.17,0,.07,-.04,.04,'#17191d',PANO);box(q,-.05,.05,.15,.19,-1.06,-.5,'#8d98a5',0)}),
 alavanca:()=>mesh(q=>{box(q,-.017,.017,-.017,.017,0,.74,'#c5ccd3',0);box(q,-.024,.024,-.024,.024,.74,.92,'#17191d',PANO)}),
 cavalete:()=>mesh(q=>{for(const a of[[-.12,-.12],[.12,-.12],[.12,.12],[-.12,.12]])q([a[0]-.018,0,a[1]],[a[0]+.018,0,a[1]],[a[0]*.3+.018,.8,a[1]*.3],[a[0]*.3-.018,.8,a[1]*.3],'#e9c63a',0);box(q,-.05,.05,.78,1,-.05,.05,'#8d98a5',0)}),
 sanduiche:()=>mesh(q=>{box(q,-.055,.055,-.03,.03,-.04,.04,'#d9a662',PANO);box(q,-.058,.058,-.008,.008,-.043,.043,'#4f8a3c',PANO)}),
 esteira:()=>mesh(q=>{box(q,-.24,.24,-.35,.75,-.075,-.045,'#c8281f',PANO)})};

/* ---------- Montagem ---------- */
const ATOS=['lendo','agua','balanca','olha','celular','capacete','alonga','lanche'],pecasBox={};
/* serviços que não combinam com a forma do veículo */
const NAO_CABE={parabrisa:['x3','band','willys','t4','pajero','hilux'],farol:['x3']};
let cena=null,erg=0;const ultimoBox={};
/* sorteia sem repetir o da vez anterior */
function sorteiaBox(k,L){const F=L.length>1?L.filter(v=>v!==ultimoBox[k]):L;return ultimoBox[k]=F[Math.random()*F.length|0]}
const guardaMalha=(k,f)=>pecasBox[k]??=f();
/* ---------- Medidas do carro ----------
   Tiradas da própria malha: altura em cima e embaixo, largura e frente em cada ponto. Assim a mão encosta na lataria de qualquer veículo. */
const PASSO_M=.04,medidas={};
function medeCarro(){const m=medidas[M.id];if(m)return m;const V=car.pts;
 const mapa=(a,b,c,sg)=>{const G=new Map(),K=(i,j)=>i*1000+j;for(let t=0;t<V.length;t+=21){const A=[V[t+a],V[t+b],V[t+c]*sg],B=[V[t+7+a],V[t+7+b],V[t+7+c]*sg],D=[V[t+14+a],V[t+14+b],V[t+14+c]*sg],det=(B[1]-D[1])*(A[0]-D[0])+(D[0]-B[0])*(A[1]-D[1]);if(Math.abs(det)<1e-7)continue;
   const i0=Math.ceil(Math.min(A[0],B[0],D[0])/PASSO_M-.01),i1=Math.floor(Math.max(A[0],B[0],D[0])/PASSO_M+.01),j0=Math.ceil(Math.min(A[1],B[1],D[1])/PASSO_M-.01),j1=Math.floor(Math.max(A[1],B[1],D[1])/PASSO_M+.01);
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const x=i*PASSO_M,y=j*PASSO_M,u=((B[1]-D[1])*(x-D[0])+(D[0]-B[0])*(y-D[1]))/det,v=((D[1]-A[1])*(x-D[0])+(A[0]-D[0])*(y-D[1]))/det;if(u<-.02||v<-.02||u+v>1.02)continue;const h=u*A[2]+v*B[2]+(1-u-v)*D[2],k=K(i,j);if(!(G.get(k)>=h))G.set(k,h)}}
  return(x,y)=>{const fx=x/PASSO_M,fy=y/PASSO_M,i=Math.floor(fx),j=Math.floor(fy),H=[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].map(q=>G.get(K(...q))),z=H.filter(h=>h!=null);if(!z.length)return null;const m=Math.max(...z),[a,b,c,d]=H.map(h=>h??m);return sg*mix(mix(a,b,fx-i),mix(c,d,fx-i),fy-j)}};
 const cima=mapa(0,2,1,1),baixo=mapa(0,2,1,-1),lado=mapa(1,2,0,1),frente=mapa(0,1,2,1);let f=0,chao=9,rx=0;
 for(let x=0;x<=.52;x+=.04)for(let y=.2;y<1.1;y+=.04)f=Math.max(f,frente(x,y)??0);for(let x=0;x<=.44;x+=.04)for(let z=M.w[1]+.2;z<f;z+=.04)chao=Math.min(chao,baixo(x,z)??9);for(let i=0;i<wheel.pts.length;i+=7)rx=Math.max(rx,Math.abs(wheel.pts[i]));
 /* maior largura entre duas alturas */
 const larg=(z,a=.3,b=1.15)=>{let w=M.w[0];for(let y=a;y<=b;y+=.04)for(const d of[-.12,0,.12])w=Math.max(w,lado(y,z+d)??0);return w};
 /* borda de cima da lataria e altura livre debaixo da palma da mão */
 const borda=z=>{let x=1.15;while(x>.3&&cima(x,z)==null)x-=.02;return x},palma=(x,z)=>Math.max(...[[0,0],[.05,0],[-.05,0],[0,.05],[0,-.05]].map(d=>cima(x+d[0],z+d[1])??0))||.9;
 return medidas[M.id]={borda,palma,cima:(x,z)=>cima(x,z)??.9,baixo:(x,z)=>baixo(x,z)??.25,lado:(y,z)=>lado(y,z)??M.w[0],frente:(x,y)=>frente(x,y)??f,f,chao,rx:M.w[0]+rx,r:M.wr||.335,larg}}
/* com a frente no macaco, cada ponto do carro sobe conforme a distância do eixo de trás */
const sobeEm=z=>erg*(z-M.w[2])/(M.w[1]-M.w[2]),topo=(g,x,z)=>g.palma(x,z)+sobeEm(z);
function ergueCarro(eu){if(!noBox()||!cena)return eu;erg=cena.sobe(calm?1:relogio()/1000);const L=M.w[1]-M.w[2],i=erg/L;return{...eu,y:eu.y-erg*M.w[2]/L,p:eu.p+i,gp:eu.gp+i}}
/* lugar mais plano antes da largada, com o carro de frente para quem chega */
function lugarPlano(){let bom=40,pior=9;for(let s=30;s<=50;s+=2){const[x,z,a]=T.side(s,0),u=Math.sin(a),v=Math.cos(a),h=(d,l)=>T.gh(x+u*d+v*l,z+v*d-u*l),m=h(0,0),e=Math.max(...[[3,0],[-3,0],[0,2.5],[0,-2.5],[2.6,2.5],[2.6,-2.5],[-2.6,2.5],[-2.6,-2.5]].map(p=>Math.abs(h(...p)-m)));if(e<pior-.01){pior=e;bom=s}}
 clearFx();place(bom);C.a+=Math.PI;cam.g=cam.ox=cam.oy=0;
 const u=Math.sin(C.a),v=Math.cos(C.a),h=(d,l)=>T.gh(C.x+u*d+v*l,C.z+v*d-u*l);
 return mat(...(m=>[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]],[m[12],m[13],m[14]]])(carM({x:C.x,y:h(0,0)+.004,z:C.z,a:C.a,p:(h(2.6,0)-h(-2.6,0))/5.2,r:(h(0,2)-h(0,-2))/4})))}
function montaBox(){const chao=lugarPlano();
 const p=paint(M,E),t=doTrecho(T.st),gar_=t.includes('neve')||t.includes('asfalto'),cor=t.includes('deserto')||t.includes('praia')?['#d9c08c','#f2e8d0']:[p.b===p.a?p.c:p.b,'#eef0ee'];
 const P=['#c98f68','#8a5a3c','#e2b48f','#6b4430','#b57a52'],H=['#1d1612','#3b2618','#5a3a20','#15171b'],i0=Math.random()*5|0;
 const roupaM=n=>({a:n%2?'#39434f':'#2b333d',b:cor[0],c:'#e9c63a',st:['ombros','lateral','peito','liso'][n]}),luv={a:'#1c1f25',b:'#e0702c',c:'#1c1f25'},bota={a:'#2a2420',b:'#15171b',c:'#3b332c'};
 const o=roupa('macacao',veste.macacao),l=roupa('luva',veste.luva),s=roupa('sapato',veste.sapato),chapa=roupa('capacete',veste.capacete);
 const g=medeCarro(),n=Object.fromEntries(Object.entries(SERVICOS).map(([k,L])=>[k,sorteiaBox(k,Object.keys(L).filter(v=>!NAO_CABE[v]?.includes(M.id)))])),ato=sorteiaBox('piloto',ATOS);erg=0;
 const J=Object.entries(n).map(([k,v])=>SERVICOS[k][v](g)),alto=Math.max(...J.map(f=>f.alto||0)),move=J.find(f=>f.sobe);
 cena={ato,n,J,g,sem:J.some(f=>f.sem),apoio:alto>0&&!move,sobe:move?move.sobe:()=>alto,gar:gar_,S:chao,
  lugar:guardaMalha((gar_?'g':'t')+cor,()=>(gar_?garagemMesh:tendaMesh)(...cor)),trecos:guardaMalha('x'+cor,()=>trecosMesh(cor[0],COR_BOX.escuro)),cadeira:guardaMalha('c'+o.id,()=>cadeiraMesh(o.b===o.a?o.c:o.b)),casco:guardaMalha('h'+chapa.id,()=>cascoMesh(chapa)),
  piloto:{c:guardaMalha(['p',o.id,l.id,s.id].join(),()=>corpoMesh(o,l,s)),r:guardaMalha('r'+o.id,()=>rostoMesh('#d2a07a','#2b1c12',{a:o.a,b:o.b}))},
  mec:[0,1,2,3].map(n=>({c:guardaMalha(['m',n,cor].join(),()=>corpoMesh(roupaM(n),luv,bota)),r:guardaMalha(['f',n,i0,cor].join(),()=>rostoMesh(P[(n+i0)%5],H[(n+i0)%4],n===2?null:{a:cor[0],b:'#15171b'}))}))}}
const coisa=k=>guardaMalha('_'+k,COISAS[k]);
/* vai e volta suave: 0 parado, 1 no ponto alto, durante parte do ciclo */
const ciclo=(t,T,a,b)=>{const u=(t/T%1+1)%1;return sst(a,a+.1,u)*(1-sst(b-.1,b,u))};
const PES=[[.12,.1,.02],[-.12,.1,.02]];

/* inclinação do corpo para a mão chegar a um ponto na altura h, a d metros à frente */
function alcanca(h,d){let m=null,e=9;for(const y of[.89,.84,.78,.71])for(let i=0;i<=1.05;i+=.05){const k=Math.hypot(h-y-.485*Math.cos(i),d-.485*Math.sin(i),.08),x=Math.max(0,k-.53)*9+i*.3+(.89-y)*1.4;if(x<e){e=x;m={q:[0,y,0],inc:i}}}return m}
/* se a mão não chega, o quadril avança e o corpo inclina; se a perna estica demais, o quadril desce */
function chega(p){if(p.q[1]<.2)return p;const q=[...p.q],q0=p.q;let inc=p.inc||0;
 for(let n=0;n<10;n++){const tr=mul(poeM(...q),mul(giraZ(p.lat||0),poeM(0,0,0,p.tor||0,inc)));let pior=0;
  for(const[i,s]of[1,-1].entries()){const o=vai(tr,[s*.2,.485,0]),d=V3.d(p.maos[i],o),l=Math.hypot(...d),e=l-.6;if(e<=0)continue;pior=Math.max(pior,e);q[0]=clamp(q[0]+d[0]/l*e*.45,q0[0]-.14,q0[0]+.14);q[2]=clamp(q[2]+d[2]/l*e*.45,q0[2]-.05,q0[2]+.2);if(d[1]<.1)inc=Math.min(inc+e*.5,1.15)}
  for(const[i,s]of[1,-1].entries()){const e=Math.hypot(...V3.d(p.pes[i],V3.s(q,[s*.088,0,0])))-.79;if(e>0)q[1]-=e}
  if(!pior)break}
 return{...p,q,inc}}
const ajoelha=(maos,inc=.42,cab=[0,.2])=>({q:[0,.48,-.02],inc,cab,pes:[[.13,.1,.3],[-.12,.1,-.33]],joelho:[[.1,.6,1],[-.1,-.5,1]],sola:[null,[[0,.35,-.94],[0,-.94,-.35]]],maos});
const DEPE=[[.15,.1,.08],[-.15,.1,-.16]],SOLTA=s=>[s*.3,.76,.07];
/* cabo entre dois pontos, com barriga */
const fio=(B,a,b)=>{const m=V3.s(V3.k(V3.s(a,b),.5),[0,-.13,0]);return[[a,m],[m,b]].map(([p,q])=>{const d=V3.d(p,q),l=Math.hypot(...d),L=osso(p,q,[.3,.1,1]);for(const i of[4,5,6])L[i]*=l;return['cabo',mul(B,L)]})};

/* Mecânicos. Cada posto do box tem vários serviços, e um é sorteado a cada visita.
   O serviço mede o carro uma vez e devolve a função que, a cada instante, diz onde a pessoa está, a pose e o que segura. */
const apoia=(g,z)=>{z=Math.min(z,g.f-.16);const x=g.borda(z)-.1;return[x,topo(g,x,z)+.045,z]};
const SERVICOS={
 roda:{
  /* aperta as porcas */
  chave(g){const B=poeM(-(Math.max(g.rx,g.larg(M.w[1],g.r*1.6))+.54),0,M.w[1],Math.PI/2);
   return t=>{const u=(t*.55)%1,an=u<.45?mix(-.9,.7,sst(0,.45,u)):mix(.7,-.9,sst(.45,1,u)),k=.2,R=volve(B,[-(g.rx+.035),g.r+sobeEm(M.w[1]),M.w[1]]),m=f=>[R[0]+Math.cos(f)*k,R[1]+Math.sin(f)*k,R[2]-.02];
    return{B,p:ajoelha([m(an),m(an+Math.PI)],.42+Math.sin(an)*.03),o:[['chave',mul(B,mat([Math.cos(an),Math.sin(an),0],[-Math.sin(an),Math.cos(an),0],[0,0,1],R))]]}}},
  /* encaixa a roda no cubo, com a frente erguida */
  troca(g){const B=poeM(-(Math.max(g.rx,g.larg(M.w[1],g.r*1.6))+.66),0,M.w[1],Math.PI/2);
   return Object.assign(t=>{const v=sst(.05,.4,(t/8)%1)*(1-sst(.7,.98,(t/8)%1)),x=mix(-(g.rx+.27),-M.w[0],v),y=mix(g.r+.02,g.r+sobeEm(M.w[1]),sst(.3,.9,v)),b=Math.sin(t*2.3)*.05*(1-v),c=g.r-.015,P=s=>volve(B,[x-.07,y-.02+s*b*.5,M.w[1]+s*c]);
    return{B,p:ajoelha([P(-1),P(1)],mix(.25,.5,v)),o:[['@roda',poeM(x,y,M.w[1])],['disco',mat([0,1,0],[-1,0,0],[0,0,1],[-M.w[0]+.04,g.r+sobeEm(M.w[1]),M.w[1]])]]}},{sem:true,alto:.09})},
  /* calibra o pneu */
  calibra(g){const B=poeM(-(Math.max(g.rx,g.larg(M.w[1],g.r*1.6))+.55),0,M.w[1]-.06,Math.PI/2);
   return t=>{const v=volve(B,[-(g.rx+.02),g.r+sobeEm(M.w[1])-g.r*.38,M.w[1]+g.r*.3]),m=[v[0],v[1]+Math.sin(t*2.1)*.008,v[2]-.05],r=ciclo(t,6,.5,.9),p=[.17,.84+r*.05,.33];
    return{B,p:ajoelha(v[0]>0?[m,[-p[0],p[1],p[2]]]:[p,m],.36,[v[0]>0?-.25*r:.25*r,.25+r*.2]),o:[['manometro',mul(B,poeM(v[0]>0?-p[0]:p[0],p[1]+.06,p[2]+.05,0,-.9))],...fio(B,m,[v[0]>0?-p[0]:p[0],p[1]+.04,p[2]+.05])]}}}},
 capo:{
  /* passa pano no capô */
  pano(g){const z0=M.P.at(-1)[0],z=mix(z0,g.f,.42),w=Math.max(g.larg(z),g.rx-.04)+(M.gaiola?.14:0),x=g.borda(z)-.27,B=poeM(w+.24,0,z,-Math.PI/2),c=alcanca(g.cima(x,z)+.05,.51);
   return t=>{const a=t*2.6,p=[x+Math.cos(a)*.08,0,clamp(z+Math.sin(a)*.14+Math.sin(t*.4)*.07,z0+.06,g.f-.16)];p[1]=topo(g,p[0],p[2])+.045;const H=volve(B,p),q=apoia(g,z+.33);
    return{B,p:{...c,tor:Math.sin(a)*.04,cab:[.05,.22],pes:DEPE,maos:[volve(B,q),[H[0],H[1]+.015,H[2]]]},o:[['pano',mul(B,poeM(H[0],H[1]-.022,H[2],a*.12))]]}}},
  /* limpa o para-brisa, seguindo a inclinação do vidro */
  parabrisa(g){const A=M.P.at(-1)[0],Z=M.P.at(-2)[0],p0=u=>{const z=mix(A,Z,u),x=mix(.58,.46,u);return[x,g.cima(x,z),z]},zc=p0(.42),w=Math.max(g.larg(zc[2]+.1),g.rx),B=poeM(w+.24,0,zc[2]+.12+.34*clamp(1-(A-Z)/.7,0,1),-Math.PI/2-.12),c=alcanca(zc[1]+.05,w+.22-zc[0]);
   return t=>{const u=.42+Math.sin(t*1.9)*.2,p=p0(u),H=volve(B,[p[0]+Math.cos(t*1.9)*.05,topo(g,p[0],p[2])+.075,p[2]]),q=apoia(g,zc[2]+.42);
    return{B,p:{...c,tor:-.1+Math.sin(t*1.9)*.07,cab:[-.1,.08],pes:DEPE,cotovelo:[[.7,-1,-.25],[-.9,.5,-.1]],maos:[volve(B,q),H]},o:[['pano',mul(B,mul(poeM(H[0],H[1]-.02,H[2]),poeM(0,0,0,0,.25)))]]}}},
  /* desamassa o para-lama */
  martelo(g){const z=mix(M.P.at(-1)[0],g.f,.5),w=Math.max(g.larg(z),g.rx-.04)+(M.gaiola?.14:0),x=g.borda(z)-.15,B=poeM(w+.34,0,z,-Math.PI/2),c=alcanca(g.cima(x,z)+.1,.3);
   return t=>{const u=(t*1.15)%1,pausa=ciclo(t,9,.7,1),v=(u<.6?sst(0,.6,u):1-sst(.6,.72,u))*(1-pausa),H=volve(B,[x,topo(g,x,z)+.06,z]),p=.35-v*1.1,h=[H[0],H[1]+Math.sin(p)*.22+v*.05,H[2]-Math.cos(p)*.22],q=apoia(g,z+.24);
    return{B,p:{...c,cab:[pausa*.3,.28-pausa*.1],pes:DEPE,maos:[volve(B,q),h]},o:[['martelo',mul(B,poeM(...h,0,p))]]}}}},
 frente:{
  /* deitado na esteira; carro baixo sobe no cavalete para ele caber */
  deitado(g){const alto=clamp(.45-g.chao,0,.24)*1.05;return Object.assign(t=>{const d=Math.sin(t*.35)*.05,B=mat([1,0,0],[0,0,-1],[0,1,0],[-clamp(2*M.w[0]-g.rx-.46,.02,.16),.19,g.f+.02+d]),k=Math.max(0,Math.sin(t*1.3))*.05;
   return{B,p:{q:[0,0,0],pes:[[.14,-.52,-.09],[-.14,-.6+k,-.09+k*.4]],joelho:[[.2,0,1],[-.2,0,1]],frente:[0,0,1],sola:[[[0,0,1],[0,-1,0]],[[0,-.15,1],[0,-1,-.15]].map(norm)],maos:[[.12+Math.sin(t*3)*.03,.72,.1],[-.12,.74,.1]]},o:[['esteira',B]]}},{alto})},
  /* lustra o farol */
  farol(g){const x=.56,y=g.cima(x,g.f-.14)-.13,z=Math.max(...[-.06,0,.06].flatMap(a=>[-.06,0,.06].map(b=>g.frente(x+a,y+b)))),f=.35,B=poeM(x+Math.sin(f)*.6,0,z+Math.cos(f)*.6,f+Math.PI);
   return t=>{const a=t*3.1,k=sobeEm(z),H=volve(B,[x+Math.cos(a)*.05,y+k+Math.sin(a)*.05,z+.05]),q=volve(B,[x-.26,g.cima(x-.26,g.f-.16)+k+.045,g.f-.16]);
    return{B,p:ajoelha([H,[Math.min(q[0],-.1)*.9-.06,.6,.33]],.34+clamp(.75-y,0,.3)*.5,[0,.15]),o:[['pano',mul(B,mat([1,0,0],[0,0,-1],[0,1,0],[H[0],H[1],H[2]+.03]))]]}}},
  /* bombeia o macaco e a frente sobe */
  macaco(g){const f=.62,d=[Math.sin(f),Math.cos(f)],P=[.06,.16,g.f+.03],ap=[P[0]-d[0],P[2]-d[1]],L=.84,T=14,B=poeM(P[0]+d[0]*1.16,0,P[2]+d[1]*1.16,f+Math.PI),c=alcanca(.72,.42);
   return Object.assign(t=>{const u=(t%T)/T,v=sst(0,.04,u)*(1-sst(.62,.68,u)),e=.68-Math.cos(t*3.6)*.2*v,h=[P[0]+d[0]*L*Math.cos(e),P[1]+L*Math.sin(e),P[2]+d[1]*L*Math.cos(e)],H=volve(B,h);
    return{B,p:{...c,q:[0,c.q[1]-(.72-h[1])*.12,0],inc:c.inc+(.72-h[1])*.5,cab:[0,.15],pes:[[.16,.1,.14],[-.16,.1,-.1]],maos:[[H[0]+.05,H[1]+.02,H[2]-.01],[H[0]-.05,H[1]+.02,H[2]-.01]]},o:[['macaco',poeM(...[P[0],0,P[2]],f)],['alavanca',poeM(...P,f,-e)],['alavanca',mat([1.6,0,0],[0,0,1.6],[0,Math.max(.02,g.baixo(...ap)+sobeEm(ap[1])-.17)/.92,0],[ap[0],.17,ap[1]])]]}},{sobe:t=>{const u=(t%T)/T;return .015+.15*clamp(u/.62,0,1)*(1-sst(.8,.98,u))}})}},
 apoio:{
  /* confere a prancheta e olha o carro */
  prancheta(g){const B=poeM(-(g.larg(-1)+1.1),0,-1.5,1.05),b=[.03,1.13,.3];return t=>{const v=ciclo(t,7,.55,.95),e=Math.sin(t*9)*.014*(1-v);
   return{B,p:{q:[Math.sin(t*.5)*.02,.895,0],cab:[v*.35,.42*(1-v)],pes:PES,maos:[[.13,1.08,.27],[-.05+e-v*.06,1.17+e*.6-v*.05,.24-v*.02]]},o:[['prancheta',mul(B,poeM(...b,0,.95))]]}}},
  /* abastece pelo lado de trás */
  galao(g){const z=M.w[2]+.5,y=clamp(g.cima(g.larg(z)-.1,z)-.14,.72,1.12),w=g.larg(z),B=poeM(-(w+.48),0,z,Math.PI/2);
   return t=>{const p=.95+Math.sin(t*.8)*.05,F=volve(B,[-(g.lado(y,z)+.01),y+.03,z]),T=poeM(0,0,0,0,p),b=vai(T,[0,.29,.13]),c=V3.d(F,b),G=poeM(...c,0,p);
    return{B,p:{q:[0,.88,0],inc:.1,cab:[0,.3],pes:DEPE,maos:[vai(G,[.02,.2,-.03]),vai(G,[-.02,-.17,-.06])],cotovelo:[[1,.1,-.3],[-.8,-1,-.2]]},o:[['galao',mul(B,G)]]}}},
  /* procura a ferramenta certa no carrinho */
  carrinho(){const B=poeM(-1.84,0,-.35,-Math.PI/2);return t=>{const v=ciclo(t,8,.45,.95),m=[mix(-.1+Math.sin(t*2.6)*.09,-.04,v),mix(.96,1.22,v),mix(.5,.3,v)];
   return{B,p:{q:[0,.88,0],inc:mix(.38,.02,v),cab:[0,mix(.3,.25,v)],pes:DEPE,maos:[[.17,mix(.95,1.1,v),mix(.42,.26,v)],m]},o:v>.15?[['ferramenta',mul(B,poeM(m[0],m[1]+.03,m[2]+.03,v*t*.9%6.28,-1.1))]]:[]}}},
  /* limpa um pneu reserva */
  pneu(g){const B=poeM(-(g.larg(-1)+1),0,-1.35,.55);return t=>{const a=t*2.4,r=g.r,c=[0,r,.58],k=r*.62;
   return{B,p:ajoelha([[.06,r*1.94,.55],[Math.cos(a)*k*.6-.05,r+Math.sin(a)*k*.5+.04,.42]],.34,[0,.3]),o:[['@roda',mul(B,poeM(...c,Math.PI/2+Math.sin(t*.25)*.05))],['pano',mul(B,mat([1,0,0],[0,0,-1],[0,1,0],[Math.cos(a)*k*.6-.05,r+Math.sin(a)*k*.5+.04,.455]))]]}}}}};

/* piloto */
const SENTA=[1.95,0,1.5,-.62];
function piloto(ato,t){const resp=Math.sin(t*1.6)*.004,sent=(B,p,o=[])=>({B,cad:B,p:{q:[0,.53+resp,-.06],inc:-.1,pes:[[.15,.1,.42],[-.14,.1,.38]],joelho:[[.25,1,.6],[-.25,1,.6]],...p},o}),A=poeM(...SENTA);
 if(ato==='lendo'){const v=ciclo(t,8,.7,.95),y=.86+resp,B=A;return sent(B,{cab:[Math.sin(t*.4)*.12,.42],maos:[[.14,y+.05,.33],[mix(-.14,.1,v),y+.08+v*.05,.33-v*.05]]},[['revista',mul(B,poeM(0,y-.04,.37,0,.5))]])}
 if(ato==='agua'){const v=ciclo(t+3,7,.35,.85),m=[mix(-.17,-.025,v),mix(.72,1.17,v),mix(.28,.24,v)],B=A,g=mix(0,-1.9,sst(.5,1,v));return sent(B,{cab:[mix(Math.sin(t*.5)*.5,0,v),-.22*v],maos:[[.16,.66,.26],m],cotovelo:[[.7,-1,-.2],[-1,-.5+v*.3,0]]},[['garrafa',mul(B,poeM(m[0],m[1]+.03,m[2]+.03,0,g))]])}
 if(ato==='balanca'){const e=.2+Math.sin(t*1.5)*.13,pv=[0,0,-.2],B=mul(A,mul(poeM(...pv,0,-e),poeM(0,0,.2))),pes=[[.15,.1,.44],[-.13,.1,.5]].map(p=>volve(mul(poeM(...pv,0,-e),poeM(0,0,.2)),p));return sent(B,{cab:[Math.sin(t*.35)*.5,.12],pes,maos:[[.09,1.2,-.12],[-.09,1.2,-.12]],cotovelo:[[1,.25,.15],[-1,.25,.15]]})}
 if(ato==='celular'){const B=poeM(1.95,0,1.55,-.3+Math.sin(t*.2)*.1),y=1.17+resp,r=ciclo(t,9,.75,.97);return{B,cad:poeM(2.45,0,.45,-.9),p:{q:[.025+Math.sin(t*.45)*.02,.893,0],cab:[r*-.6,.42*(1-r)],pes:[[.13,.1,.04],[-.13,.1,-.04]],maos:[[.045,y-.05,.27],[-.05,y-.04+Math.max(0,Math.sin(t*5))*.012*(1-r),.265]]},o:[['celular',mul(B,poeM(0,y,.3,0,.7))]]}}
 if(ato==='capacete'){const a=t*2.2,y=.8+resp,g=Math.sin(t*.5)*.35;return sent(A,{cab:[0,.45],maos:[[.17,y-.02,.34],[-.09+Math.cos(a)*.06,y+.13+Math.sin(a)*.03,.3+Math.sin(a)*.05]]},[['@casco',mul(A,mul(poeM(0,y,.34,g),poeM(0,-1.67,0)))],['pano',mul(A,poeM(-.08+Math.cos(a)*.06,y+.165+Math.sin(a)*.015,.32+Math.sin(a)*.05,a*.1,.1))]])}
 if(ato==='lanche'){const v=ciclo(t,5,.3,.75),m=[mix(-.1,-.02,v),mix(.84,1.16,v),mix(.32,.25,v)];return sent(A,{cab:[mix(Math.sin(t*.4)*.4,0,v),.12+Math.sin(t*7)*.02*(1-v)],maos:[[.16,.66,.26],m]},[['sanduiche',mul(A,poeM(m[0]+.01,m[1]+.03,m[2]+.07,.2))]])}
 if(ato==='alonga'){const B=poeM(2.1,0,1.5,-.35),T=12,u=(t%T)/T,v=ciclo(t,T,.03,.62),l=Math.sin(sst(.1,.55,u)*6.283)*.24*v,G=p=>{const k=vai(giraZ(l),[p[0],p[1]-.893,p[2]]);return[k[0],k[1]+.893,k[2]]},L=s=>G([mix(s*.3,s*.05,v),mix(.76,1.93,v),mix(.07,.03,v)]),r=ciclo(t,T,.66,1);return{B,cad:poeM(2.45,0,.45,-.9),p:{q:[0,.893,0],lat:l,tor:Math.sin(t*2.2)*.3*r,cab:[-Math.sin(t*2.2)*.2*r,-.12*v],pes:[[.17,.1,.02],[-.17,.1,.02]],maos:[1,-1].map(s=>{const a=L(s),b=[s*.2,1.0,.16];return a.map((x,i)=>mix(x,b[i],r))}),cotovelo:[[1,mix(-1,.2,v),-.25],[-1,mix(-1,.2,v),-.25]]},o:[]}}
 const B=poeM(2.15,0,1.25,-1.75+Math.sin(t*.3)*.06);return{B,cad:poeM(2.5,0,.3,-.9),p:{q:[-.02+Math.sin(t*.5)*.02,.893,0],inc:-.03,cab:[Math.sin(t*.42)*.45,.08+Math.sin(t*.9)*.05],pes:[[.14,.1,.05],[-.13,.1,-.03]],maos:[[-.13,1.19+resp,.17],[.13,1.14+resp,.2]],cotovelo:[[1,-.8,.5],[-1,-.8,.5]]},o:[]}}

function drawBox(vp,P=pCar){if(!cena)return;const t=calm?1:relogio()/1000,S=cena.S,g=cena.g;
 const poe=(m,L)=>{use(P,{uM:mul(S,L)});gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)};use(P,{uVP:vp,uGhost:0,uSujo:0,uPool:T.pool(C.x,C.z),uSol:T.sol(C.x,C.z)});
 const I=poeM(0,0,0);poe(cena.lugar,I);poe(cena.trecos,I);if(cena.ato!=='capacete')poe(cena.casco,poeM(2.74,-1.09,1.55,-.55));
 if(cena.apoio)for(const s of[-1,1]){const x=s*.5,z=M.w[1]-.42,L=poeM(x,0,z);L[5]=g.baixo(x,z)+sobeEm(z);poe(coisa('cavalete'),L)}
 const um=(d,b,c)=>{boneco(d.B,b,c?chega(d.p):d.p,poe);for(const[k,L]of d.o)poe(k==='@roda'?wheel:k==='@casco'?cena.casco:coisa(k),L)};
 cena.J.forEach((f,i)=>um(f(f.sobe?t:t+i*3.7),cena.mec[i],true));const d=piloto(cena.ato,t);um(d,cena.piloto);poe(cena.cadeira,d.cad)}
/* de frente, um pouco de lado; arrastar move só até onde a parede deixa */
function camBox(){cam.ox=clamp(cam.ox,-.45,.75);cam.oy=clamp(cam.oy,-.1,.35);const f=.82,alto=innerWidth<innerHeight,R=7.7*clamp(cam.zo,.75,1.2)*(alto?1.5:1),an=C.a-.3+clamp(cam.ox+cam.px,-.45,.75)+(calm?0:Math.sin(relogio()/9000)*.06),el=clamp(.13+cam.oy+cam.py,.04,.5),cy=C.y+1.02;
 const x=C.x+Math.sin(an)*Math.cos(el)*R,z=C.z+Math.cos(an)*Math.cos(el)*R;cam.p=[x,Math.max(cy+Math.sin(el)*R,T.gh(x,z)+.5),z];const sh=Math.tan(f/2)*R*innerWidth/innerHeight*(alto?0:.27),rx=z-C.z,rz=C.x-x,n=Math.hypot(rx,rz);
 cam.t=[C.x-rx/n*sh,cy+.12,C.z-rz/n*sh];return f}
/* luz das lâmpadas: aparece mais quanto mais escuro estiver */
const luzBox=a=>{const k=cena?.gar?.3:.26,e=Math.max(a[0],a[1],a[2]);return a.map((v,i)=>v+[1,.93,.8][i]*Math.max(.05,k-e*.45))};

/* ---------- Tela ---------- */
function telaBox(){const s=STAGES[cur],el=$('bxrank'),b=store.get(recKey(s)),c=naCampanha()&&circuitoDe(s);
 $('bxtit').textContent=s.name;$('bxsub').textContent=[c?c.longo:s.sub,M.name,T.cl?.rotulo].filter(Boolean).join('. ');el.classList.toggle('sem',!conta&&!c);
 if(c){const eu=b&&{nome:conta.nome,carro:M,t:b.t},l=[...rivais(s,M),...(eu?[eu]:[])].sort((x,y)=>x.t-y.t);el.st=s;el.vez=(el.vez||0)+1;el.hidden=false;el.innerHTML=`<h4>Placar, nível ${NIVEIS[nivel][0].toLowerCase()}</h4>${tabelaRivais(l,eu)}`;
  $('bxnota').textContent=vencidos[s.id]!=null?'Você já venceu este trecho.':`Chegue em 1º e ganhe o ${premioDe(s).name}.`}
 else{$('bxnota').textContent=duelo?`Duelo contra ${duelo.nome}: ${fmt(duelo.t)}, ${duelo.m.name}.`:b?`Seu melhor com este veículo: ${fmt(b.t)}.`:'Você ainda não tem tempo com este veículo.';
  if(conta)mostraRank(el,s,TOQUE?5:8);else{el.vez=(el.vez||0)+1;el.hidden=false;el.innerHTML='<h4>Ranking</h4><p>Entre na sua conta para ver os tempos dos outros pilotos.</p>'}}}
$('bxvai').onclick=()=>{audio();start()};
