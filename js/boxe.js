'use strict';
/* ---------- Box ----------
   Última tela antes da largada: o carro na tenda ou na garagem, com os mecânicos e o piloto, e o placar ao lado.
   Os bonecos têm juntas. Cada pose diz onde ficam quadril, mãos e pés; cotovelos e joelhos saem por conta. */
const noBox=()=>mode==='menu'&&tela==='box';
const V3={s:(a,b)=>a.map((v,i)=>v+b[i]),d:(a,b)=>a.map((v,i)=>v-b[i]),k:(a,f)=>a.map(v=>v*f),p:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
const mat=(X,Y,Z,P)=>new Float32Array([...X,0,...Y,0,...Z,0,...P,1]);
const poeM=(x,y,z,a=0,p=0)=>{const s=Math.sin(a),c=Math.cos(a),u=Math.sin(p),v=Math.cos(p);return mat([c,0,-s],[s*u,v,c*u],[s*v,-u,c*v],[x,y,z])};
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
function boneco(B,g,p,poe){const sE=[1,-1],q=p.q||[0,.9,0],tr=mul(poeM(...q),poeM(0,0,0,p.tor||0,p.inc||0)),pr=p.frente||[0,0,1];poe(g.c.tronco,mul(B,tr));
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
 esteira:()=>mesh(q=>{box(q,-.24,.24,-.35,.75,-.075,-.045,'#c8281f',PANO)})};

/* ---------- Montagem ---------- */
const ATOS=['lendo','agua','balanca','olha','celular'],pecasBox={};
let cena=null,atoAntes='';
const guardaMalha=(k,f)=>pecasBox[k]??=f();
const topoCarro=z=>corte(M.S,z)[3],ladoCarro=()=>Math.max(...M.S.map(s=>Math.max(s[4],s[5])),M.w[0]+.08);
/* lugar mais plano antes da largada, com o carro de frente para quem chega */
function montaBox(){let bom=40,pior=9;for(let s=30;s<=50;s+=2){const[x,z,a]=T.side(s,0),u=Math.sin(a),v=Math.cos(a),h=(d,l)=>T.gh(x+u*d+v*l,z+v*d-u*l),m=h(0,0),e=Math.max(...[[3,0],[-3,0],[0,2.5],[0,-2.5],[2.6,2.5],[2.6,-2.5],[-2.6,2.5],[-2.6,-2.5]].map(p=>Math.abs(h(...p)-m)));if(e<pior-.01){pior=e;bom=s}}
 clearFx();place(bom);C.a+=Math.PI;cam.g=cam.ox=cam.oy=0;
 const atos=ATOS.filter(a=>a!==atoAntes),ato=atos[Math.random()*atos.length|0];atoAntes=ato;const u=Math.sin(C.a),v=Math.cos(C.a),h=(d,l)=>T.gh(C.x+u*d+v*l,C.z+v*d-u*l);
 const p=paint(M,E),t=doTrecho(T.st),gar_=t.includes('neve')||t.includes('asfalto'),cor=t.includes('deserto')||t.includes('praia')?['#d9c08c','#f2e8d0']:[p.b===p.a?p.c:p.b,'#eef0ee'];
 const P=['#c98f68','#8a5a3c','#e2b48f','#6b4430','#b57a52'],H=['#1d1612','#3b2618','#5a3a20','#15171b'],i0=Math.random()*5|0;
 const roupaM=n=>({a:n%2?'#39434f':'#2b333d',b:cor[0],c:'#e9c63a',st:['ombros','lateral','peito','liso'][n]}),luv={a:'#1c1f25',b:'#e0702c',c:'#1c1f25'},bota={a:'#2a2420',b:'#15171b',c:'#3b332c'};
 const o=roupa('macacao',veste.macacao),l=roupa('luva',veste.luva),s=roupa('sapato',veste.sapato),chapa=roupa('capacete',veste.capacete);
 cena={ato,gar:gar_,S:mat(...(m=>[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]],[m[12],m[13],m[14]]])(carM({x:C.x,y:h(0,0)+.004,z:C.z,a:C.a,p:(h(2.6,0)-h(-2.6,0))/5.2,r:(h(0,2)-h(0,-2))/4}))),
  lugar:guardaMalha((gar_?'g':'t')+cor,()=>(gar_?garagemMesh:tendaMesh)(...cor)),trecos:guardaMalha('x'+cor,()=>trecosMesh(cor[0],COR_BOX.escuro)),cadeira:guardaMalha('c'+o.id,()=>cadeiraMesh(o.b===o.a?o.c:o.b)),casco:guardaMalha('h'+chapa.id,()=>cascoMesh(chapa)),
  piloto:{c:guardaMalha(['p',o.id,l.id,s.id].join(),()=>corpoMesh(o,l,s)),r:guardaMalha('r'+o.id,()=>rostoMesh('#d2a07a','#2b1c12',{a:o.a,b:o.b}))},
  mec:[0,1,2,3].map(n=>({c:guardaMalha(['m',n,cor].join(),()=>corpoMesh(roupaM(n),luv,bota)),r:guardaMalha(['f',n,i0,cor].join(),()=>rostoMesh(P[(n+i0)%5],H[(n+i0)%4],n===2?null:{a:cor[0],b:'#15171b'}))}))}}
const coisa=k=>guardaMalha('_'+k,COISAS[k]);
/* vai e volta suave: 0 parado, 1 no ponto alto, durante parte do ciclo */
const ciclo=(t,T,a,b)=>{const u=(t/T%1+1)%1;return sst(a,a+.1,u)*(1-sst(b-.1,b,u))};
const PES=[[.12,.1,.02],[-.12,.1,.02]];

/* mecânicos: cada um devolve onde está, a pose e o que segura, em coordenadas da cena */
const SERVICO=[
 /* aperta as porcas da roda da frente */
 (t,w)=>{const B=poeM(-(w+.66),0,M.w[1],Math.PI/2),r=M.wr||.335,u=(t*.55)%1,an=u<.45?mix(-.9,.7,sst(0,.45,u)):mix(.7,-.9,sst(.45,1,u)),k=.2,R=volve(B,[-(w+.09),r,M.w[1]]);
  const m=f=>[R[0]+Math.cos(f)*k,R[1]+Math.sin(f)*k,R[2]-.02];return{B,p:{q:[0,.48,-.02],inc:.42+Math.sin(an)*.03,cab:[0,.2],pes:[[.13,.1,.3],[-.12,.1,-.33]],joelho:[[.1,.6,1],[-.1,-.5,1]],sola:[null,[[0,.35,-.94],[0,-.94,-.35]]],maos:[m(an),m(an+Math.PI)]},
   o:[['chave',mul(B,mat([Math.cos(an),Math.sin(an),0],[-Math.sin(an),Math.cos(an),0],[0,0,1],R))]]}},
 /* passa pano no capô */
 (t,w)=>{const z=Math.min(M.w[1]-.35,.95),a=t*2.6,p=[w-.28+Math.cos(a)*.1,0,z+Math.sin(a)*.2+Math.sin(t*.4)*.12];p[1]=topoCarro(p[2])+.045;const B=poeM(w+.42,0,z-.05,-Math.PI/2),H=volve(B,p),e=clamp(1.25-topoCarro(z),.1,.62);
  return{B,p:{q:[0,.87,-.1],inc:e,tor:-.12+Math.sin(a)*.04,cab:[.1,.25],pes:[[.14,.1,.1],[-.14,.1,-.2]],maos:[[.24,volve(B,[w-.06,topoCarro(z-.25)+.04,z])[1]-.02,.34],[H[0],H[1]+.02,H[2]]]},o:[['pano',mul(B,poeM(H[0],H[1]-.018,H[2],a*.15))]]}},
 /* deitado na esteira, debaixo do carro */
 (t,w)=>{const d=Math.sin(t*.35)*.06,B=mat([1,0,0],[0,0,-1],[0,1,0],[-.22,.2,M.S.at(-1)[0]+.06+d]),k=Math.max(0,Math.sin(t*1.3))*.05;
  return{B,p:{q:[0,0,0],cab:[0,0],pes:[[.14,-.52,-.1],[-.14,-.6+k,-.1+k*.4]],joelho:[[.2,0,1],[-.2,0,1]],frente:[0,0,1],sola:[[[0,0,1],[0,-1,0]],[[0,-.15,1],[0,-1,-.15]].map(norm)],maos:[[.12+Math.sin(t*3)*.03,.55,.2],[-.12,.6,.2]]},o:[['esteira',B]]}},
 /* confere a prancheta e olha o carro */
 (t,w)=>{const v=ciclo(t,7,.55,.95),B=poeM(-(w+1.15),0,-1.55,1.05),b=[.03,1.13,.3],e=Math.sin(t*9)*.014*(1-v);return{B,p:{q:[Math.sin(t*.5)*.02,.895,0],cab:[v*.35,.42*(1-v)],pes:PES,maos:[[.13,1.08,.27],[-.05+e-v*.06,1.17+e*.6-v*.05,.24-v*.02]]},o:[['prancheta',mul(B,poeM(...b,0,.95))]]}}];

/* piloto */
const SENTA=[1.95,0,1.5,-.62];
function piloto(ato,t){const resp=Math.sin(t*1.6)*.004,sent=(B,p,o=[])=>({B,cad:B,p:{q:[0,.53+resp,-.06],inc:-.1,pes:[[.15,.1,.42],[-.14,.1,.38]],joelho:[[.25,1,.6],[-.25,1,.6]],...p},o}),A=poeM(...SENTA);
 if(ato==='lendo'){const v=ciclo(t,8,.7,.95),y=.86+resp,B=A;return sent(B,{cab:[Math.sin(t*.4)*.12,.42],maos:[[.14,y+.05,.33],[mix(-.14,.1,v),y+.08+v*.05,.33-v*.05]]},[['revista',mul(B,poeM(0,y-.04,.37,0,.5))]])}
 if(ato==='agua'){const v=ciclo(t+3,7,.35,.85),m=[mix(-.17,-.025,v),mix(.72,1.17,v),mix(.28,.24,v)],B=A,g=mix(0,-1.9,sst(.5,1,v));return sent(B,{cab:[mix(Math.sin(t*.5)*.5,0,v),-.22*v],maos:[[.16,.66,.26],m],cotovelo:[[.7,-1,-.2],[-1,-.5+v*.3,0]]},[['garrafa',mul(B,poeM(m[0],m[1]+.03,m[2]+.03,0,g))]])}
 if(ato==='balanca'){const e=.2+Math.sin(t*1.5)*.13,pv=[0,0,-.2],B=mul(A,mul(poeM(...pv,0,-e),poeM(0,0,.2))),pes=[[.15,.1,.44],[-.13,.1,.5]].map(p=>volve(mul(poeM(...pv,0,-e),poeM(0,0,.2)),p));return sent(B,{cab:[Math.sin(t*.35)*.5,.12],pes,maos:[[.09,1.2,-.12],[-.09,1.2,-.12]],cotovelo:[[1,.25,.15],[-1,.25,.15]]})}
 if(ato==='celular'){const B=poeM(1.95,0,1.55,-.3+Math.sin(t*.2)*.1),y=1.17+resp,r=ciclo(t,9,.75,.97);return{B,cad:poeM(2.45,0,.45,-.9),p:{q:[.025+Math.sin(t*.45)*.02,.893,0],cab:[r*-.6,.42*(1-r)],pes:[[.13,.1,.04],[-.13,.1,-.04]],maos:[[.045,y-.05,.27],[-.05,y-.04+Math.max(0,Math.sin(t*5))*.012*(1-r),.265]]},o:[['celular',mul(B,poeM(0,y,.3,0,.7))]]}}
 const B=poeM(2.15,0,1.25,-1.75+Math.sin(t*.3)*.06);return{B,cad:poeM(2.5,0,.3,-.9),p:{q:[-.02+Math.sin(t*.5)*.02,.893,0],inc:-.03,cab:[Math.sin(t*.42)*.45,.08+Math.sin(t*.9)*.05],pes:[[.14,.1,.05],[-.13,.1,-.03]],maos:[[-.13,1.19+resp,.17],[.13,1.14+resp,.2]],cotovelo:[[1,-.8,.5],[-1,-.8,.5]]},o:[]}}

function drawBox(vp,P=pCar){if(!cena)return;const t=calm?1:relogio()/1000,S=cena.S,sol=T.sol(C.x,C.z),w=ladoCarro();
 const poe=(m,L)=>{use(P,{uM:mul(S,L)});gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)};use(P,{uVP:vp,uGhost:0,uSujo:0,uPool:T.pool(C.x,C.z),uSol:sol});
 const I=poeM(0,0,0);poe(cena.lugar,I);poe(cena.trecos,I);poe(cena.casco,poeM(2.74,-1.09,1.55,-.55));
 const um=(d,g)=>{boneco(d.B,g,d.p,poe);for(const[k,L]of d.o)poe(coisa(k),L)};
 SERVICO.forEach((f,i)=>um(f(t+i*3.7,w),cena.mec[i]));const d=piloto(cena.ato,t);um(d,cena.piloto);poe(cena.cadeira,d.cad)}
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
