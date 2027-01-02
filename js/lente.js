'use strict';
/* ---------- Clima em alta resolução ----------
   O cenário é pixelado; chuva, neve, areia e água na lente são desenhadas na resolução da tela, por cima dele. */
const TOM=`vec3 tom(vec3 x){x*=1.12;return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
`;
/* partículas: cada uma é um traço entre onde está e onde estava, com a espessura real */
const pPart=prog(`layout(location=0)in vec4 iP;uniform mat4 uVP;uniform vec3 uVel;uniform vec2 uWind,uPxs,uTan;uniform float uCai,uObt,uRaio,uAbr,uBal,uEsc,uRaj;out vec2 vQ;out float vL,vA,vZ;out vec3 vF;
void main(){float sz=iP.w;vec3 B=vec3(40.,22.,40.)*uEsc,v=vec3(uWind.x,-uCai*(1.+sz*.727),uWind.y);
 vec3 p=iP.xyz*B+v*uT+vec3(sin(uT*.9+iP.y*40.),0.,cos(uT*.7+iP.x*40.))*uBal;p=mod(p-uCam+B*.5,B)-B*.5+uCam;vec3 q=p-(v-uVel)*uObt;
 vec4 A=uVP*vec4(p,1.),E=uVP*vec4(q,1.);float l=length(p-uCam);
 if(A.w<.5||E.w<.5||uAbr>0.&&length(p.xz-uCarP.xz)<uAbr){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 a=A.xy/A.w*.5*uPxs,b=E.xy/E.w*.5*uPxs,d=a-b;float c=length(d);d=c>.01?d/c:vec2(0.,1.);
 float de=smoothstep(4.5,1.2,l)*uRaj,r0=uRaio*(1.+1.8*de)*(.55+.9*sz)*.5*uPxs.y/uTan.y/A.w,r=max(r0,.75);vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
 vec2 o=(k.y>0.?a:b)+d*k.y*r+vec2(-d.y,d.x)*k.x*r;vQ=vec2(k.x*r,k.y>0.?c+r:-r)/r;vL=c/r;vZ=A.w;
 vA=smoothstep(20.*uEsc,9.*uEsc,l)*smoothstep(.5,2.,l)*(1.-.62*de)*(uEsc>1.5?smoothstep(6.,13.,l):1.)*mix(1.,.55+.9*smoothstep(.32,.68,textureLod(uNoise,(p.xz-v.xz*uT*.6)*.009,0.).r),uRaj)*min(r0/r*1.3+.42,1.)*(.5+.5*sz);
 vec2 t=p.xz-uCarP.xz;vF=head(p,normalize(uLamp-p))*.8+vec3(1.3,.1,.05)*uBrake*.5*exp(-dot(t,t)*.12);
 gl_Position=vec4(o/uPxs*2.,0.,1.);}`,
TELA+TOM+`in vec2 vQ;in float vL,vA,vZ;in vec3 vF;out vec4 o;uniform vec2 uPxs;uniform vec3 uTom;uniform float uAl,uMac;
void main(){if(zt(gl_FragCoord.xy/uPxs)<vZ)discard;float y=clamp(vQ.y,0.,vL),d=length(vec2(vQ.x,vQ.y-y)),f=vL>1.5?mix(1.,mix(.12,1.,y/vL),uMac):1.;
 o=vec4(tom((uAmb*1.35+uFog*.85+uSunC*.2)*uTom+vF),smoothstep(1.,.15,d)*f*vA*uAl);}`);
/* respingos no chão e na lataria: coroa de gotinhas e um anel baixo */
const pResp=prog(`layout(location=0)in vec2 aC;layout(location=1)in vec4 iP;layout(location=2)in vec2 iL;uniform mat4 uVP;uniform vec3 uR;out vec2 vC;out float vZ,vL;out vec3 vF;flat out float vE;
void main(){vC=vec2(aC.x*2.-1.,aC.y);vE=iL.y;vL=iP.w;vec3 p=iP.xyz+uR*vC.x*iL.x+vec3(0.,1.,0.)*(aC.y*1.1-.12)*iL.x;gl_Position=uVP*vec4(p,1.);vZ=gl_Position.w;
 vec2 t=p.xz-uCarP.xz;vF=head(p,normalize(uLamp-p))*.8+vec3(1.3,.1,.05)*uBrake*.6*exp(-dot(t,t)*.12);}`,
TELA+TOM+`in vec2 vC;in float vZ,vL;in vec3 vF;flat in float vE;out vec4 o;uniform vec2 uPxs;
void main(){if(zt(gl_FragCoord.xy/uPxs)<vZ-.25)discard;float f=vL,m=0.;vec2 q=vec2(vC.x,vC.y*1.1-.12);
 for(int i=0;i<6;i++){float h=fract(sin(vE*91.7+float(i)*12.9)*437.5),x=(float(i)-2.5)/2.5*(.35+.3*h)*f*1.5,y=f*(1.-f)*4.*(.28+.5*h);m=max(m,smoothstep(.085,.02,length(q-vec2(x,y)))*(.6+.4*h));}
 float r=length(q*vec2(1.,3.6));m=max(m,smoothstep(.16,.0,abs(r-f*.95))*.5);
 o=vec4(tom(uAmb*1.5+uFog+uSunC*.25+vF),m*(1.-f*f)*.8*smoothstep(26.,10.,vZ));}`);
/* gotas da lente: normal em rg, espessura em b, cobertura em a. Tipo 0 gota, 1 coroa do impacto, 2 rastro */
const pGota=prog(`layout(location=0)in vec2 aC;layout(location=1)in vec4 iP;layout(location=2)in vec3 iL;uniform float uAsp;out vec2 vC;flat out vec3 vL;flat out float vS;
void main(){vL=iL;vS=iP.w;vec2 c=aC*2.-1.,p;if(iL.x<.5){p=vec2(c.x*1.25,c.y>0.?1.25+iP.w*1.7:-1.25);}else if(iL.x<1.5)p=c*4.;else p=vec2(c.x*1.3,c.y>0.?1.+iP.w:-1.);vC=p;gl_Position=vec4((iP.xy+p*iP.z)*vec2(2./uAsp,2.)-1.,0.,1.);}`,
`in vec2 vC;flat in vec3 vL;flat in float vS;out vec4 o;
void main(){vec2 p=vC;if(vL.x>1.5){float y=p.y-clamp(p.y,0.,vS);o=vec4(1.,0.,0.,smoothstep(1.15,.45,length(vec2(p.x,y)))*.9);return;}
 if(vL.x<.5){if(p.y>0.){float k=p.y/(1.+vS*1.7);p.x*=1.+vS*k*1.1;p.y=k;}float a=atan(p.y,p.x),l=length(p)*(1.+.09*sin(a*2.+vL.z)+.06*sin(a*3.+vL.z*2.3));if(l>1.)discard;
  o=vec4(p*(.3+.7*l*l)*.5+.5,sqrt(1.-l*l),smoothstep(1.,.88,l)*vL.y);return;}
 float f=vL.y,a=atan(p.y,p.x),l=length(p);vec2 dz=p/max(l,.01);float z1=texture(uNoise,dz*.06+vL.z*.37).r,z2=texture(uNoise,dz*.17+vL.z*.71).g,R=mix(.6,2.5,sqrt(f))*(.62+.8*z1),w=mix(.6,.13,f)*(.5+z2),m=smoothstep(w,w*.2,abs(l-R))*smoothstep(f*.8+.06,f*.8+.3,z2+.12);
 float n=13.,s=floor((a+vL.z)/6.2832*n),h=fract(sin(s*12.9+vL.z*7.)*437.5),an=(s+.5)/n*6.2832-vL.z;vec2 g=vec2(cos(an),sin(an))*mix(.6,2.5,sqrt(f))*(.75+.75*h);float gd=length((p-g)*mat2(cos(an),-sin(an),sin(an),cos(an))*vec2(1.-.55*(1.-f),1.))/(.07+.2*h*h);m=max(m,smoothstep(1.,.6,gd));
 m*=(1.-f*f)*.85;if(m<.02)discard;o=vec4(normalize(p)*sign(l-R)*.35+.5,.5,m);}`);
/* a lente por cima de tudo */
const pLen=prog(FS,TOM+`in vec2 vU;out vec4 o;uniform sampler2D uSrc,uGot,uRas;uniform vec2 uRes,uPxs,uGr;uniform vec4 uLen;
float h1(vec2 p){p=fract(p*vec2(.1031,.1173)+.07);p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x*17.3);}
float ru(vec2 p){return texture(uNoise,p).r;}
/* barro: respingos miúdos nas bordas */
float barro(vec2 u,float asp){vec2 q=vec2(u.x/asp,u.y)-.5;float bo=smoothstep(.55,1.05,length(q*vec2(1.75,1.85))),m=0.;if(bo<=0.)return 0.;
 for(int i=0;i<2;i++){float e=i==0?15.:34.;vec2 v=u*e+float(i)*5.3,ce=floor(v);float a=h1(ce+float(i)*11.),ch=uLen.w*bo*(i==0?.16:.2),t=smoothstep(a,a+.05,ch);if(t<=0.)continue;
  vec2 d=fract(v)-.35-.3*vec2(h1(ce+1.),h1(ce+4.));float R=(.12+.2*h1(ce+7.))*(.6+.4*t),l=length(d)/R;m=max(m,smoothstep(1.,.7,l+(ru(d*.5+a*7.)-.5)*1.3));}
 return m;}
void main(){float asp=uPxs.x/uPxs.y;vec2 P=(floor(vU*uGr)+.5)/uGr,q=P-.5,u=vec2(P.x*asp,P.y),L=u,S=vU;float lx=min(u.x,asp-u.x),ly=min(u.y,1.-u.y);
 vec4 g=uLen.x>.004?texture(uGot,P):vec4(0.);vec2 n=(g.rg/max(g.a,.001)-.5)*2.;float cob=step(.4,g.a);n=floor(n*5.+.5)/5.;float ras=uLen.x>.004?texture(uRas,P).r:0.;
 if(cob>.01)S=clamp(P-n*vec2(.08/asp,.08),.002,.998);
 /* geada em pixel art: degraus pontilhados e cristais desenhados em poucos tons */
 float ge=0.,gr=0.;vec2 gg=uGr/1.5,pf=floor(vU*gg),uf=(pf+.5)/gg;uf.x*=asp;
 if(uLen.y>.01){float cx=1.-min(uf.x,asp-uf.x)/(asp*.5),cy=1.-min(uf.y,1.-uf.y)*2.,dd=pow(pow(cx,3.2)+pow(cy,3.2),.3125);ivec2 bp=ivec2(pf)&3;float by=(float(((bp.x^bp.y)&1)*8+(bp.y&1)*4+(((bp.x>>1)^(bp.y>>1))&1)*2+((bp.y>>1)&1))+.5)/16.;
  /* agulhas: cada semente na borda abre seis braços com ramos */
  float cr=0.;for(int i=0;i<2;i++){float e=i==0?5.:9.;vec2 v=uf*e+float(i)*7.3,ce=floor(v);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 t=ce+vec2(x,y),w=v-t-.25-.5*vec2(h1(t),h1(t+5.));float l=length(w),a=atan(w.y,w.x)+h1(t+9.)*6.28,s6=abs(mod(a,1.0472)-.5236),al=l*cos(s6),la=l*sin(s6),L0=.35+.45*h1(t+3.);
    if(h1(t+13.)<.55&&al<L0){float br=abs(la-fract(al*7.)*.14*(1.-al/L0));cr=max(cr,max(step(la,.5*e/gg.y),step(br,.45*e/gg.y)*step(la,.13*(1.-al/L0)+.01)*.7)*(1.-.35*al/L0));}}}
  float f=smoothstep(1.06-.46*uLen.y,1.4-.2*uLen.y,dd+(ru(uf*1.3)-.5)*.22);ge=floor(f*5.+by)/5.;gr=cr*step(.3+.3*by,f);}
 vec3 c=texture(uSrc,S).rgb,lu=tom(uAmb*1.05+uSunC*.16+uFog*.42);
 if(ge>0.||gr>0.){vec2 g3=gg/3.;vec3 b=texture(uSrc,(floor(vU*g3)+.5)/g3).rgb;c=mix(c,b,step(.3,ge)*.7);
  c=mix(c,lu*mix(vec3(.58,.8,1.1),vec3(.95,1.06,1.2),ge),ge*.62);c=mix(c,min(lu*vec3(1.15,1.28,1.4)+.06,1.),floor(gr*3.+.5)/3.*.6);}
 /* areia: película amarela nas laterais, com grãos */
 if(uLen.z>.01){float d=min(lx,ly*2.6+.1),n=ru(u*.8+.3)*.5+ru(u*3.1)*.5,f=smoothstep(-.12,.24,uLen.z*(.02+.24*n)-d),gz=h1(floor(L*uRes*2.));
  float k=f*(.12+.5*n)+step(1.-f*.12-.0008*uLen.z,gz)*.3;c=mix(c,vec3(.92,.63,.27)*lu*(.72+.4*gz),min(k,.9));}
 /* barro; onde uma gota escorreu, limpa a maior parte e arrasta um resto para baixo */
 if(uLen.w>.01){float bo=smoothstep(.55,1.05,length(q*vec2(1.75,1.85))),m=barro(u,asp)*(1.-.92*ras),bor=0.;
  if(ras>.02){for(int i=1;i<9;i++){float y=float(i)*.011;bor=max(bor,barro(u+vec2((ru(vec2(u.x*9.,y*3.))-.5)*.006,y),asp)*(1.-float(i)*.1));}bor*=ras*(.45+.75*ru(vec2(u.x*14.,u.y*.9)));}
  vec3 cb=tom(mix(uPuf,uTrk,.4)*(uAmb*1.05+uSunC*.16+uFog*.42)*.8);
  c=mix(c,cb*1.15,bo*uLen.w*smoothstep(.3,.8,ru(u*.7+.6))*.2*(1.-.9*ras));c=mix(c,cb,max(m*.74,bor*.42));}
 /* corpo da gota: borda escura, brilho em cima e luz recolhida embaixo */
 if(cob>.01){float b=length(n),k=min(cob*1.2,1.);c*=1.-.3*smoothstep(.5,.95,b)*k;c+=lu*.42*step(length(n-vec2(-.38,.46)),.27)*k;c+=lu*.09*smoothstep(.25,.95,-n.y)*k;}
 o=vec4(c,1.);}`);

/* ---------- Gotas na lente: simulação ----------
   Coordenadas com altura 1 e largura igual à proporção da tela. */
const GMAX=520,gD=new Float32Array(GMAX*7),gB=buf(gD.byteLength,gl.DYNAMIC_DRAW),gV=vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,quad);attr(0,2,2,0);gl.bindBuffer(gl.ARRAY_BUFFER,gB);attr(1,4,7,0,1);attr(2,3,7,4,1)});
let gotas=[],coroas=[],rastros=[],gFila=0,gApaga=0,gLimpa=true;
const novaGota=(x,y,r,o)=>{if(gotas.length<GMAX-70)gotas.push({x,y,r,v:0,al:0,pausa:Math.random()*.5,anda:0,idade:0,vida:2+Math.random()*4,e:Math.random()*6.28,...o})};
function impacto(x,y,r){const R=Math.random;coroas.push({x,y,r,t:0,e:R()*6.28});novaGota(x,y,r);for(let i=R()*4|0;i--;){const a=R()*6.283,d=r*(1.7+R()*3);novaGota(x+Math.cos(a)*d,y+Math.sin(a)*d,r*(.1+R()*.24),{idade:-.05-R()*.08})}}
function passoGotas(dt){const R=Math.random,asp=W/Hh||1.78,sp=Math.hypot(C.vx,C.vz),chove=lente.agua*((T.cl||T.st).chuva?1:0),perto=camM===2?1.35:1;
 gFila+=dt*chove*perto*(16+sp*.25);if(C.ag>.3&&sp>4)gFila+=dt*16;
 while(gFila>1){gFila--;const x=R()*asp,y=.08+R()*.95,m=Math.hypot(x/asp-.5,y-.5);if(m<.24&&R()<.55)continue;impacto(x,y,.0034+.0115*R()**1.8)}
 for(const c of coroas)c.t+=dt/.32;coroas=coroas.filter(c=>c.t<1);
 for(const g of gotas){g.idade+=dt;if(g.idade<0)continue;
  if(g.r<.0062){if(g.idade>g.vida)g.r-=dt*.003;continue}
  /* gota pesada: para, solta e desce; o vento empurra para fora */
  g.pausa-=dt;if(g.pausa<0){g.solta=!g.solta;g.pausa=g.solta?.35+R()*1.3:.08+R()*.5*(1-sst(.0075,.012,g.r))}
  const alvo=g.solta?(g.r-.0046)*(52+sp*.7):.004;g.v+=(alvo-g.v)*(1-Math.exp(-dt*6));const dy=g.v*dt,y0=g.y;g.y-=dy;g.x+=(Math.sin(g.y*31+g.e)*.22+Math.sin(g.y*83+g.e*2)*.12)*dy+(g.x-asp/2)*sp*.0011*dt;
  g.al+=(clamp(g.v*3.2,0,1)-g.al)*(1-Math.exp(-dt*7));g.anda+=dy;rastros.push([g.x,g.y,g.r*.95,dy/(g.r*.95)]);
  if(g.anda>g.r*(1.1+g.e*.25)){g.anda=0;novaGota(g.x+(R()-.5)*g.r*.5,g.y+g.r*(1+g.al),g.r*(.14+R()*.24),{vida:1+R()*2.5});g.r*=.987}
  for(const b of gotas)if(b!==g&&b.r<g.r&&b.r>0&&b.idade>.12&&Math.abs(b.x-g.x)<g.r*.85+b.r&&b.y<g.y+g.r*.5&&b.y>g.y-g.r-b.r){g.r=Math.min(.0155,Math.cbrt(g.r**3+b.r**3*.9));b.r=0}}
 gotas=gotas.filter(g=>g.r>.0009&&g.y>-.06)}
const limpaGotas=()=>{gotas=[];coroas=[];rastros=[];gFila=0;gLimpa=true};
function pintaGotas(){const asp=W/Hh;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const poe=(L)=>{const n=Math.min(L.length,GMAX);if(!n)return;for(let i=0;i<n;i++)gD.set(L[i],i*7);gl.bindBuffer(gl.ARRAY_BUFFER,gB);gl.bufferSubData(gl.ARRAY_BUFFER,0,gD,0,n*7);use(pGota,{uAsp:asp});gl.bindVertexArray(gV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)};
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ras.b);gl.viewport(0,0,FB.ras.w,FB.ras.h);gl.clearColor(0,0,0,0);if(gLimpa){gl.clear(gl.COLOR_BUFFER_BIT);gLimpa=false}
 /* o rastro some aos poucos, com barro novo por cima */
 if(gApaga>.5){gApaga=0;gl.blendFunc(gl.ZERO,gl.CONSTANT_ALPHA);gl.blendColor(0,0,0,.965);poe([[asp/2,-1,4,4,2,0,0]]);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
 poe(rastros.slice(-GMAX).map(r=>[...r,2,0,0]));rastros=[];
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.got.b);gl.viewport(0,0,FB.got.w,FB.got.h);gl.clear(gl.COLOR_BUFFER_BIT);
 poe([...gotas.filter(g=>g.idade>0).sort((a,b)=>a.r-b.r).map(g=>[g.x,g.y,g.r,g.al,0,1,g.e]),...coroas.map(c=>[c.x,c.y,c.r,0,1,c.t,c.e])]);gl.disable(gl.BLEND)}

/* ---------- Respingos no cenário ---------- */
const RN=150,resp=Array.from({length:RN},()=>({t:1,d:1})),rD=new Float32Array(RN*6),rB=buf(rD.byteLength,gl.DYNAMIC_DRAW),rV=vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,quad);attr(0,2,2,0);gl.bindBuffer(gl.ARRAY_BUFFER,rB);attr(1,4,6,0,1);attr(2,2,6,4,1)});let respT=0;
function passoResp(t){const R=Math.random,dt=clamp(t-respT,0,.1);respT=t;const a0=Math.atan2(cam.t[0]-cam.p[0],cam.t[2]-cam.p[2]),K=carM(C),g=camM===2&&mode==='run'||noBox()?null:medeCarro();
 for(const p of resp){p.t+=dt/p.d;if(p.t<1)continue;p.t=R()*.15;p.d=.2+R()*.16;p.e=R()*9;p.carro=false;
  if(g&&R()<.2){const x=(R()-.5)*1.5,z=mix(M.S[0][0]+.1,g.f-.15,R()),y=g.cima(x,z);p.carro=[x,y,z];p.s=.05+R()*.05}
  else{const d=2.2+R()**1.6*19,a=a0+(R()-.5)*1.9;p.x=cam.p[0]+Math.sin(a)*d;p.z=cam.p[2]+Math.cos(a)*d;p.y=T.gh(p.x,p.z);p.s=.07+R()*.09}}
 resp.forEach((p,i)=>{let{x,y,z}=p;if(p.carro){const[a,b,c]=p.carro;x=K[0]*a+K[4]*b+K[8]*c+K[12];y=K[1]*a+K[5]*b+K[9]*c+K[13];z=K[2]*a+K[6]*b+K[10]*c+K[14]}rD.set([x,y,z,p.t,p.s,p.e],i*6)})}
/* partículas do tempo atual, direto na imagem em alta resolução */
const AR={chuva:{uWind:[-3.4,-1.2],uCai:15,uObt:.019,uRaio:.0052,uBal:.1,uAl:.75,uMac:1,uTom:[1.45,1.5,1.58],uEsc:.6,uRaj:1,n:7000},neve:{uWind:[-1.6,-1],uCai:1.9,uObt:.006,uRaio:.017,uBal:.6,uAl:1,uMac:.3,uTom:[1.2,1.2,1.2],n:4200},
 nevasca:{uWind:[-11,-3],uCai:2.4,uObt:.009,uRaio:.016,uBal:.5,uAl:.95,uMac:.4,uTom:[1.2,1.2,1.2],n:7000},areia:{uWind:[-19,-6],uCai:.5,uObt:.011,uRaio:.007,uBal:.3,uAl:.75,uMac:.7,uTom:[1.35,1.,.52],n:6500}};
function climaHD(st,G,t){const k=st.chuva?'chuva':st.vaga?null:AR[st.tempo]?st.tempo:st.snow>0?'neve':null;if(!k)return;const{n,...o0}=AR[k],o={uEsc:1,uRaj:0,...o0},mv=mode==='menu'||mode==='end'?.35:1,px=[cv.width,cv.height];
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.hd.b);gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);tex(8,FB.s.d);
 use(pPart,{...G,...o,uVel:[C.vx*mv,0,C.vz*mv],uPxs:px,uAbr:naCena()?5.2:0});gl.bindVertexArray(snowV.q);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,Math.floor(n*clamp(st.snow,.2,1)));
 /* chuva ao longe: a mesma queda numa caixa maior, em fios mais apagados */
 if(k==='chuva'){use(pPart,{uEsc:1.7,uAl:.6,uRaio:.012,uObt:.03,uTom:[1.45,1.5,1.58]});gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,7000)}
 if(k==='chuva'){passoResp(t);gl.bindBuffer(gl.ARRAY_BUFFER,rB);gl.bufferSubData(gl.ARRAY_BUFFER,0,rD);use(pResp,{...G,uPxs:px});gl.bindVertexArray(rV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,RN)}
 gl.disable(gl.BLEND)}
