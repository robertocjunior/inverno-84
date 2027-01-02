'use strict';
/* ---------- GL ---------- */
const COMMON=`#version 300 es
precision highp float;
uniform vec3 uCam,uSun,uSunC,uAmb,uFog,uSunF,uZen,uLamp,uLampD,uCarP;
uniform float uDens,uBase,uT,uHead,uBrake,uCarA,uAur,uDisc,uEst,uMnt,uTrp,uEsp,uBri,uFaixa,uArv,uNuv,uMir;
uniform vec3 uG1,uG2,uR1,uR2,uRt,uPuf,uTrk;
uniform sampler2D uNoise;
uniform highp sampler2D uCS;uniform vec3 uLX,uLY;
/* sombra do carro, com a forma dele */
float somb(vec3 p,float b){vec3 r=p-uCarP;vec2 u=vec2(dot(r,uLX),dot(r,uLY))/4.*.5+.5;if(abs(u.x-.5)>.49||abs(u.y-.5)>.49)return 1.;float z=.5-(dot(r,uSun)+b)/60.,s=0.;
 for(int i=0;i<9;i++)s+=step(z,textureLod(uCS,u+vec2(i%3-1,i/3-1)*.0035,0.).r);return s/9.;}
vec3 fogc(vec3 d){float s=max(dot(d,uSun),0.);return uFog+uSunF*(pow(s,5.)*.55+pow(s,30.)*.7);}
vec3 fog(vec3 c,vec3 p){vec3 v=p-uCam;float l=length(v);float f=1.-exp(-l*uDens*(.55+.8*exp(-max(p.y-uBase,-6.)*.09)));return mix(c,fogc(v/l),f);}
vec3 head(vec3 p,vec3 n){vec3 v=p-uLamp;float l=length(v);v/=max(l,.01);float c=dot(v,uLampD);
 float a=smoothstep(.83,.985,c);return vec3(1.,.83,.6)*uHead*a*(max(dot(n,-v),0.)*.8+.22)/(1.+l*l*.0022);}
`;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,COMMON+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const L={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const u=gl.getActiveUniform(p,i);L[u.name]=[gl.getUniformLocation(p,u.name),u.type]}
 gl.useProgram(p);for(const[n,u]of Object.entries({uNoise:0,uAtlas:1,uEmis:2,uLM:3,uSrc:4,uB1:5,uB2:6,uRay:7,uDep:8,uGi:9,uCS:10,uGot:11,uRas:12}))if(L[n])gl.uniform1i(L[n][0],u);
 return{p,L}}
function use(P,o){gl.useProgram(P.p);for(const k in o){const u=P.L[k];if(!u)continue;const v=o[k];
 if(u[1]===gl.FLOAT)gl.uniform1f(u[0],v);else if(u[1]===gl.FLOAT_VEC2)gl.uniform2fv(u[0],v);else if(u[1]===gl.FLOAT_VEC3)gl.uniform3fv(u[0],v);else if(u[1]===gl.FLOAT_VEC4)gl.uniform4fv(u[0],v);else if(u[1]===gl.FLOAT_MAT4)gl.uniformMatrix4fv(u[0],false,v)}}
/* sombra das nuvens que passam */
const NUV=`float nuv(vec2 p){if(uNuv<.5)return 1.;vec2 q=p*.0032+vec2(uT*.0035,uT*.0016);return 1.-.58*smoothstep(.5,.66,texture(uNoise,q).b*.7+texture(uNoise,q*3.1).g*.3);}
`;
const FS=`out vec2 vU;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vU=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

const pTer=prog(`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;uniform mat4 uVP;out vec3 vP,vN;out float vD,vO;
void main(){vP=aP;vN=vec3(aN.x,1.,aN.y);vD=aN.z;vO=aN.w;gl_Position=uVP*vec4(aP,1.);}`,
NUV+`in vec3 vP,vN;in float vD,vO;out vec4 o;uniform sampler2D uLM;uniform vec2 uLMZ;uniform float uNiv,uSal;
void main(){
 vec4 lm=abs(vO)<63.?texture(uLM,vec2(vO/128.+.5,(vP.z-uLMZ.x)/uLMZ.y)):vec4(0.);
 vec4 a=texture(uNoise,vP.xz*.017),b=texture(uNoise,vP.xz*.09),c=texture(uNoise,vP.xz*.47);
 float ad=abs(vD)+(b.r-.5)*1.7*(1.-.8*uFaixa);
 float road=1.-smoothstep(4.7,5.9,ad);
 float w=vD+(a.g-.5)*2.6;
 float rut=exp(-pow((abs(w)-.85)/.3,2.))+.7*exp(-pow((abs(w-1.7)-.85)/.26,2.))+.5*exp(-pow((abs(w+2.1)-.8)/.22,2.));
 rut*=road*(.45+b.g*.9);
 vec3 al=mix(mix(uG1,uG2,smoothstep(.32,.68,a.b*.55+b.g*.45)),mix(uR1,uR2,b.r),road);
 al=mix(al,uRt,clamp(rut*1.05,0.,.88));
 al*=mix(.62+.76*c.r,.88+.24*c.r,max(road,uBri));
 al=mix(al,vec3(.62,.62,.6),uFaixa*(1.-uBri)*(smoothstep(.1,.06,abs(abs(vD)-4.35))*.8+smoothstep(.09,.05,abs(vD))*step(.5,fract(vP.z*.12))*.8)*(.55+.45*c.g));
 /* poça: água barrenta que reflete o céu */
 float ag=smoothstep(.32,.5,lm.a+(b.r-.5)*.25);al=mix(al,uRt*.8,ag);
 /* margem molhada e crosta de sal */
 float um=smoothstep(.75,.05,vP.y-uNiv+(b.g-.5)*.5);al*=1.-.42*um*(1.-uSal);al=mix(al,vec3(.74,.66,.62),uSal*um*smoothstep(.3,.6,c.g*.6+b.r*.5));
 vec3 N=normalize(vN+vec3(c.r-.5,0.,c.g-.5)*mix(.5,.34,road)+vec3(b.b-.5,0.,b.g-.5)*.55*(1.-road));
 N=normalize(N+uBri*(1.-road*.6)*vec3(a.r-.5,0.,a.b-.5)*.5);
 N=normalize(mix(N,vec3((c.b-.5)*.05,1.,(c.r-.5)*.05),ag));
 vec3 V=normalize(vP-uCam);
 float sh=(1.-lm.r*.9)*somb(vP,.06)*nuv(vP.xz);
 float df=max(dot(N,uSun),0.)*.68+.1*max(uSun.y,0.);
 vec3 L=uAmb*(.72+.28*N.y)+uSunC*df*sh;
 vec2 cp=vP.xz-uCarP.xz;float s=sin(uCarA),k=cos(uCarA);vec2 q=vec2(cp.x*k-cp.y*s,cp.x*s+cp.y*k);
 vec2 e=max(abs(q)-vec2(.62,1.7),0.);float up=clamp(1.-(uCarP.y-vP.y)*.45,0.,1.);
 L*=1.-.6*up*exp(-dot(e,e)*5.);
 L+=head(vP,N);
 L+=vec3(1.7,.72,.3)*lm.g*1.5+vec3(1.9,.16,.1)*lm.b*1.3;
 vec2 tq=q-vec2(0.,-2.9);L+=vec3(1.5,.06,.03)*uBrake*exp(-dot(tq,tq)*.42);
 vec3 R=reflect(V,normalize(mix(N,vec3(0.,1.,0.),.45*road)));
 float sp=pow(max(dot(R,uSun),0.),mix(14.,34.,road))*mix(.07,.2,road)*(.35+b.r);
 vec3 col=al*L+uSunC*sp*sh*uEsp;
 vec3 RA=reflect(V,N);float fw=pow(1.-max(dot(N,-V),0.),4.);RA.y=abs(RA.y);
 vec3 ceu=mix(fogc(RA),uZen,smoothstep(0.,.6,RA.y));
 float rf=max(ag*(.25+.7*fw),road*clamp(uEsp-1.,0.,1.)*(.04+.4*fw)*(1.-uBri));rf=max(rf,uBri*road*smoothstep(.35,.7,b.r*.6+rut*.5)*(.05+.5*fw));col=mix(col,ceu,rf);
 col+=ag*uSunC*pow(max(dot(RA,uSun),0.),120.)*sh;
 float gl1=step(.93,texture(uNoise,vP.xz*1.9).b)*step(.6,c.b);
 col+=gl1*(uSunC*(.3+1.6*step(.82,fract(b.b*7.+dot(V,vec3(9.,5.,11.)))))*sh+head(vP,N)*.4)*(1.-road)*uBri;
 o=vec4(fog(col,vP),rf);}`);

const pSpr=prog(`layout(location=0)in vec2 aC;layout(location=1)in vec3 iP;layout(location=2)in vec3 iS;layout(location=3)in vec4 iU;layout(location=4)in vec3 iL;
uniform mat4 uVP;out vec2 vU;out vec3 vP,vR;out vec2 vC;flat out vec3 vL;flat out vec2 vRim;flat out vec4 vB;flat out float vMi;
void main(){vec3 v=iP-uCam;bool mi=iL.z>8.;vMi=mi?smoothstep(70.,150.,length(v))*.8:1.;vec3 r=normalize(vec3(-v.z,0.,v.x)+1e-5);
 if(iS.z<50.)r=vec3(-cos(iS.z),0.,sin(iS.z));
 float sw=(mi?0.:iL.z)*sin(uT*1.4+iP.x*.3+iP.z*.21)*.022*iS.y*aC.y*aC.y;
 /* estacas: nunca mais finas que um pixel, para aparecerem de longe */
 float lg=iS.x<.6?max(iS.x,min(length(v)*.0135,2.6)):iS.x;
 vec3 p=iP+r*((aC.x-.5)*lg+sw);p.y+=aC.y*iS.y;
 float fx=iS.z<50.&&iS.x>12.&&dot(cross(r,vec3(0.,1.,0.)),v)>0.?1.-aC.x:aC.x;vU=vec2(mix(iU.x,iU.z,fx),mix(iU.w,iU.y,aC.y));vP=p;vR=r;vC=aC;vL=iL;vB=vec4(min(iU.x,iU.z),iU.y,max(iU.x,iU.z),iU.w);
 vRim=vec2(dot(uSun,r)*sign(iU.z-iU.x),-uSun.y-.25);gl_Position=uVP*vec4(p,1.);}`,
NUV+`in vec2 vU,vC;in vec3 vP,vR;flat in vec3 vL;flat in vec2 vRim;flat in vec4 vB;flat in float vMi;uniform sampler2D uAtlas,uEmis;out vec4 o;
void main(){if(vMi<1.&&fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>vMi)discard;vec4 t=(vB.z-vB.x)*2048.<12.?textureLod(uAtlas,vU,0.):texture(uAtlas,vU);
 /* de longe a textura reduzida fica mais transparente: o corte acompanha, para postes e cercas não sumirem */
 vec2 gx=dFdx(vU)*2048.,gy=dFdy(vU)*2048.;if(t.a<mix(.42,.24,clamp(.5*log2(max(max(dot(gx,gx),dot(gy,gy)),1e-4))/3.,0.,1.)))discard;vec3 al=t.rgb/t.a;al*=al;
 vec3 F=normalize(cross(vR,vec3(0.,1.,0.)));if(dot(F,uCam-vP)<0.)F=-F;
 vec3 N=normalize(vR*(vC.x-.5)*1.7+F*.55+vec3(0.,.4,0.));
 vec2 ru=clamp(vU+normalize(vRim)*1.7/2048.,vB.xy,vB.zw);
 float rim=1.-smoothstep(.2,.6,textureLod(uAtlas,ru,0.).a);
 float back=.35+.65*max(dot(normalize(vP-uCam),uSun),0.);
 float nv=nuv(vP.xz);vec3 L=uAmb*(.5+.5*vC.y)+uSunC*nv*(max(dot(N,uSun),0.)*.55)+head(vP,F)*1.2;
 L+=vec3(1.7,.72,.3)*vL.x*1.4*(1.1-vC.y)+vec3(1.9,.16,.1)*vL.y*(1.1-vC.y);
 vec3 c=al*L+uSunC*nv*rim*back*(.07+al*.55);
 vec3 e=texture(uEmis,vU).rgb;c+=e*e*3.4;
 /* estaca distante reflete um pouco, para não sumir fora do farol */
 if((vB.z-vB.x)*2048.<12.)c+=al*.3*smoothstep(30.,70.,length(vP-uCam));
 c=fog(c,vP);c+=e*e*.7;o=vec4(c,0.);}`);

const pCar=prog(`layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;uniform mat4 uVP,uM;out vec3 vP,vQ;out vec4 vC;
void main(){vec4 p=uM*vec4(aP,1.);vP=p.xyz;vQ=aP;vC=aC;gl_Position=uVP*p;}`,
`in vec3 vP,vQ;in vec4 vC;out vec4 o;uniform float uGhost,uSujo,uSol;uniform vec2 uPool;
void main(){vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));vec3 V=normalize(vP-uCam);if(dot(N,V)>0.)N=-N;
 vec3 al=vC.rgb*vC.rgb;float m=vC.a;
 float bar=texture(uNoise,vQ.zy*.35+vQ.x*.2).r*.6+texture(uNoise,vQ.zy*1.3).g*.4;bar=(uGhost>.5?0.:uSujo)*smoothstep(.1,.45,bar+.55-vQ.y*.72)*(m<1.||m>3.5?1.:m>2.5?.35:0.);al=mix(al,uPuf*.55,bar*.85);
 float sol=uSol*(uGhost>.5?1.:somb(vP+N*.05,-.07));vec3 L=uAmb*(.95+.55*N.y)+uSunC*max(dot(N,uSun),0.)*.62*sol+vec3(1.7,.72,.3)*uPool.x*(.5+.5*N.y)+vec3(1.9,.16,.1)*uPool.y*(.5+.5*N.y);
 vec3 c=al*L;vec3 R=reflect(V,N);float fr=pow(1.-max(dot(N,-V),0.),4.);
 float g=(m>2.5&&m<3.5?1.:m<.5?.32:.05)*(1.-bar*.9);
 c+=g*(mix(fogc(R),uZen,smoothstep(0.,.6,R.y))*(.12+fr*.7)+uSunC*pow(max(dot(R,uSun),0.),40.)*.9*sol);
 c+=uSunC*fr*.16*max(dot(V,uSun),0.)*uSol;
 if(m>.5&&m<1.5)c=vec3(1.9,.07,.04)*(.7+(uGhost>.5?0.:uBrake)*2.6);
 if(m>1.5&&m<2.5)c=vec3(1.,.85,.62)*(1.+uHead*1.3);
 c=fog(c,vP);
 /* fantasma: a própria pintura, translúcida e um pouco mais clara, com contorno de luz; some ao chegar perto */
 if(uGhost>.5){float bo=pow(1.-max(dot(N,-V),0.),2.5);vec3 w=uAmb*1.5+uSunC*.3+.05;c+=al*.1;c=mix(c,w*(dot(c,vec3(.33))/(dot(w,vec3(.33))+.01)*.6+.4),.15)+w*bo*.6;
  o=vec4(c,clamp(.62+bo*.3,0.,.9)*smoothstep(1.5,4.2,length(vP.xz-uCarP.xz)));return;}
 o=vec4(c,g*(.14+fr*.7));}`);

const pSky=prog(FS,`in vec2 vU;out vec4 o;uniform vec3 uR,uU,uF;uniform vec2 uTan;
float nz(float a,float f,float y){return texture(uNoise,vec2(a*f,y)).r;}
void main(){vec2 p=vU*2.-1.;vec3 d=normalize(uF+uR*p.x*uTan.x+uU*p.y*uTan.y);
 vec3 h=fogc(d);vec3 c=mix(h,uZen+uSunF*pow(max(dot(d,uSun),0.),3.)*.12,smoothstep(-.02,.5,d.y));
 float a=atan(d.x,d.z)/6.28318;
 vec2 cu=d.xz/(max(d.y,.03)+.12);
 float cl=texture(uNoise,cu*.035+uT*.0006).r*.6+texture(uNoise,cu*vec2(.05,.16)).g*.4;
 cl=smoothstep(.5,.78,cl)*smoothstep(.02,.2,d.y);
 c=mix(c,h*1.15+uSunC*.05,cl*.6*(1.-uAur*.7));
 if(uEst>.5){vec2 sg=floor(vec2(a*1400.,d.y*230.));float st=fract(sin(dot(sg,vec2(12.98,78.23)))*43758.5);c+=step(.9965,st)*vec3(.6,.75,1.)*(1.-cl)*smoothstep(.06,.3,d.y);}
 if(uAur>.5){
  for(int i=0;i<3;i++){float fi=float(i);float w=nz(a,2.,.13+fi*.21+uT*.0016)*.34+.13+fi*.05;float y=d.y-w;
   float ray=.45+.75*nz(a,24.,.5+fi*.1+uT*.004);
   float v=smoothstep(0.,.018,y)*exp(-max(y,0.)*8.5)*ray*(.3+nz(a,3.,.7+fi*.2));
   c+=mix(vec3(.06,.95,.55),vec3(.42,.14,.8),clamp(y*4.5,0.,1.))*v*.3;}}
 float sd=dot(d,uSun);
 c+=uSunC*uDisc*(smoothstep(mix(.9966,.9989,uEst),mix(.9972,.9992,uEst),sd)*mix(1.7,9.,uEst)+pow(max(sd,0.),180.)*.35);
 for(int i=0;i<3;i++){float fi=float(i);
  float r=nz(a,3.+fi*3.,.21+fi*.3)*.24+nz(a,14.+fi*6.,.4+fi*.17)*.045;
  float top=(r*(1.-fi*.27)+.015-fi*.012)*uMnt-(1.-min(uMnt*8.,1.))*.05;
  float m=smoothstep(top+.002,top-.002,d.y);
  float lit=smoothstep(.45,.62,nz(a,40.+fi*10.,d.y*3.+fi*.2));
  vec3 mc=mix(h,uZen*.8+uAmb*(.16+lit*.35),.62-uDens*28.+fi*.10*step(uDens,.008));
  c=mix(c,mix(mc,h,smoothstep(top,-.02,d.y)*.75),m*clamp(1.35-uDens*70.,0.,1.));}
 float tx=a*520.;float tt=abs(fract(tx)-.5);float th=mix((.022+.03*nz(a,20.,.9))*(1.-tt*1.25)+.004,(.014+.03*nz(a,26.,.9))*(.72+.28*sqrt(max(1.-tt*tt*4.,0.)))*step(.01,uMnt),uTrp)*uArv-(1.-uArv)*.05;
 c=mix(c,mix(h,uZen*.35,.6),step(d.y,th)*clamp(1.2-uDens*80.,0.,1.));
 o=vec4(c,0.);}`);

const pSnow=prog(`layout(location=0)in vec4 aP;uniform mat4 uVP;uniform vec3 uVel;uniform float uPx,uCai,uRis;uniform vec2 uWind;out float vA;out vec3 vF;
void main(){float e=aP.w<0.?1.:0.;float sz=abs(aP.w);vec3 B=vec3(44.,24.,44.);
 vec3 p=aP.xyz*B+vec3(uWind.x*uT,-uT*uCai*(1.+sz*.727),uWind.y*uT)+vec3(sin(uT*.9+aP.y*40.),0.,cos(uT*.7+aP.x*40.))*.6;
 p=mod(p-uCam+B*.5,B)-B*.5+uCam;p+=(uVel-vec3(uWind.x,-uRis,uWind.y))*e*.016;
 gl_Position=uVP*vec4(p,1.);float l=length(p-uCam);vA=smoothstep(22.,8.,l)*(.55+.45*sz)*smoothstep(.8,2.6,l)*(uRis>30.?1.-.85*e:1.);vF=head(p,normalize(uLamp-p));
 gl_PointSize=clamp(uPx*.045*(.5+sz)/max(l,.6),1.,uPx*.012);}`,
`in float vA;in vec3 vF;out vec4 o;uniform float uAl;uniform vec3 uBrl,uTom;void main(){o=vec4((uAmb*1.6+uSunC*.25+uFog+vec3(1.,.8,.6)*uHead*.03)*uTom+uBrl+vF*.55*uTom,vA*uAl);}`);

const pPuf=prog(`layout(location=0)in vec2 aC;layout(location=1)in vec4 iP;layout(location=2)in vec2 iL;uniform mat4 uVP;uniform vec3 uR,uU;out vec2 vC;out vec3 vP;flat out vec2 vL;
void main(){vC=aC*2.-1.;vL=iL;vP=iP.xyz+(uR*vC.x+uU*vC.y)*iP.w;gl_Position=uVP*vec4(vP,1.);}`,
`in vec2 vC;in vec3 vP;flat in vec2 vL;out vec4 o;
void main(){float r=length(vC);float n=texture(uNoise,vC*.13+vL.y).r;float a=(1.-smoothstep(.25,1.,r+(n-.5)*.9))*vL.x*smoothstep(2.2,6.5,length(vP-uCam));
 ivec2 q=ivec2(gl_FragCoord.xy)&3;int k=((q.x^q.y)&1)*8+(q.y&1)*4+(((q.x>>1)^(q.y>>1))&1)*2+((q.y>>1)&1);
 if(a<(float(k)+.5)/16.)discard;
 vec3 V=normalize(vP-uCam);vec2 t=vP.xz-uCarP.xz;
 vec3 c=uPuf*(uAmb*1.25+uSunC*(.10+.16*pow(max(dot(V,uSun),0.),3.)))+vec3(1.3,.09,.05)*(.12+uBrake*.7)*exp(-dot(t,t)*.09)+head(vP,-V)*.5*uPuf;
 o=vec4(fog(c,vP),1.);}`);

const pTrk=prog(`layout(location=0)in vec4 aP;uniform mat4 uVP;out vec3 vP;out float vA;void main(){vP=aP.xyz;vA=aP.w;gl_Position=uVP*vec4(vP,1.);}`,
`in vec3 vP;in float vA;out vec4 o;void main(){vec3 L=uAmb+uSunC*.1+head(vP,vec3(0.,1.,0.));o=vec4(fog(uTrk*L,vP),vA);}`);

/* ---------- Luz em tela ----------
   Oclusão, rebote, reflexo e sombra de contato calculados a partir da imagem e da profundidade. */
const TELA=`uniform vec3 uR,uU,uF;uniform vec2 uTan,uRes;uniform highp sampler2D uDep;uniform sampler2D uSrc;
float lin(float d){return 450./(900.25-(2.*d-1.)*899.75);}
float zt(vec2 u){return lin(textureLod(uDep,u,0.).r);}
vec3 raio(vec2 u){vec2 p=u*2.-1.;return uF+uR*p.x*uTan.x+uU*p.y*uTan.y;}
vec3 rel(vec2 u){return raio(u)*zt(u);}
vec3 proj(vec3 r){float z=dot(r,uF);return vec3(vec2(dot(r,uR),dot(r,uU))/(max(z,.01)*uTan)*.5+.5,z);}
float gran(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}
vec3 nor(vec2 u,vec3 p){vec2 e=1./uRes;vec3 a=rel(u+vec2(e.x,0.))-p,b=p-rel(u-vec2(e.x,0.)),c=rel(u+vec2(0.,e.y))-p,d=p-rel(u-vec2(0.,e.y));
 vec3 n=normalize(cross(dot(a,a)<dot(b,b)?a:b,dot(c,c)<dot(d,d)?c:d)+1e-9);return dot(n,p)>0.?-n:n;}
/* segue o reflexo pela imagem: rgb e quanto vale */
vec4 espelho(vec3 p,vec3 r,float j){float t=.15+.25*j,a=0.;
 for(int i=0;i<22;i++){vec3 s=proj(p+r*t);if(s.z<.3||s.x<0.||s.x>1.||s.y<0.||s.y>1.)break;
  float z=zt(s.xy),d=s.z-z;
  if(d>.02&&d<.5+t*.3){float b=t;for(int k=0;k<4;k++){float m=(a+b)*.5;vec3 q=proj(p+r*m);if(q.z>zt(q.xy))b=m;else a=m;}
   vec2 u=proj(p+r*b).xy;vec2 e=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(1.),vec2(.92),u);return vec4(min(textureLod(uSrc,u,0.).rgb,vec3(4.)),e.x*e.y);}
  a=t;t=t*1.25+.12;}
 return vec4(0.);}
`;
const pGI=prog(FS,TELA+`in vec2 vU;out vec4 o;uniform float uFx;
void main(){float z=zt(vU);if(z>140.){o=vec4(0.,0.,0.,1.);return;}
 vec3 p=raio(vU)*z,n=nor(vU,p);float g=gran(gl_FragCoord.xy),R=1.5+z*.035,sr=clamp(R/(z*uTan.y)*.5,.006,.2);
 float oc=0.;R*=1.25;vec3 gi=vec3(0.);int N=uFx>1.5?14:8;
 for(int i=0;i<N;i++){float k=(float(i)+.3+g*.7)/float(N),a=(float(i)*2.39996+g*6.2832);
  vec2 u=vU+vec2(cos(a)*uTan.y/uTan.x,sin(a))*sr*k;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;
  vec3 v=rel(u)-p;float d=length(v)+1e-4,c=max(dot(n,v/d)-.1,0.),w=1./(1.+pow(d/R,4.));
  oc+=c*w;if(uFx>1.5)gi+=min(textureLod(uSrc,u,0.).rgb,vec3(2.5))*c*w;}
 float ao=clamp(1.-oc/float(N)*3.6,0.,1.);ao=mix(ao,1.,smoothstep(50.,140.,z));
 /* sombra de contato: um raio curto na direção do sol */
 if(uFx>1.5&&uSun.y>.02&&z<45.){float sh=0.;vec3 b=p+n*(.03+z*.004);
  for(int i=0;i<9;i++){vec3 s=proj(b+uSun*(float(i)+.2+g)*.2);float d=s.z-zt(clamp(s.xy,0.,1.));if(d>.03+z*.003&&d<.55){sh=1.-float(i)*.07;break;}}
  ao*=1.-sh*.42*clamp(dot(uSunC,vec3(.3)),0.,1.)*max(dot(n,uSun),0.)*smoothstep(45.,25.,z);}
 o=vec4(gi/float(N),ao);}`);
const pGIb=prog(FS,TELA+`in vec2 vU;out vec4 o;void main(){float z=zt(vU),t=0.;vec4 s=vec4(0.);for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 u=vU+vec2(x,y)/uRes;float w=exp(-abs(zt(u)-z)/(.05+z*.03))*(1.-.1*float(abs(x)+abs(y)));s+=textureLod(uSrc,u,0.)*w;t+=w;}o=s/t;}`);
const pComp=prog(FS,TELA+`in vec2 vU;out vec4 o;uniform sampler2D uGi;uniform float uFx,uVol;uniform vec3 uTmp;
float hs(vec2 p){p=fract(p*vec2(.1031,.1173)+.07);p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x*17.3);}
/* anéis dos pingos no chão */
float anel(vec2 w){float k=0.;for(int i=0;i<2;i++){vec2 v=w*(i==0?4.2:6.3)+float(i)*4.1,c=floor(v);float a=hs(c),p=uT*(1.5+a)+a*7.,n=floor(p),f=p-n;vec2 d=fract(v)-.3-.4*vec2(hs(c+n),hs(c-n));float l=length(d);k+=(smoothstep(.05,.0,abs(l-f*.3))*(1.-f)+smoothstep(.07,.02,l)*smoothstep(.16,.0,f)*1.6);}return k;}
/* cortinas que passam em camadas: chuva caindo, neve e areia de lado */
vec3 cortina(vec3 c,vec3 d,float l){vec3 v=normalize(d);float h=max(length(v.xz),.15),az=atan(v.x,v.z)/6.2832;
 vec3 lz=uAmb*1.2+uSunC*.2+uFog*.8;
 for(int i=0;i<3;i++){float D=i==0?9.:i==1?20.:42.,y=v.y/h*D+uCam.y,f=smoothstep(D*.7,D*1.3,l);if(f<=0.)continue;float fi=float(i),k=i==0?14.:i==1?26.:44.;
  if(uTmp.x>0.){float m=texture(uNoise,vec2(az*3.+uT*(.035-.008*fi)+fi*.3+y*.004,y*.006+uT*.05)).b;c=mix(c,lz,f*(.02+.08*smoothstep(.3,.8,m)));c=mix(c,lz*1.08,f*.07*exp(-max(y-uBase,0.)*.7)*(.4+m));}
  else{float ve=uTmp.z>0.?.34:.2,a=texture(uNoise,vec2(az*k*.16+uT*ve*(1.1-.25*fi)+fi*.4,y*.035+.3*sin(az*19.)*.1+uT*.03)).r,b=texture(uNoise,vec2(az*k*.5+uT*ve*2.2,y*.16-uT*.05+fi*.2)).g;
   float q=smoothstep(.42,.8,a*.7+b*.3)*smoothstep(9.+D*.5,0.,y-uBase);c=mix(c,uTmp.z>0.?uFog*1.18+uSunC*.05:uFog*1.3+uAmb*.25,q*f*(uTmp.z>0.?.42:.36));}}
 return c;}
void main(){vec2 uv=vU;float z=zt(vU);
 /* ar quente: o horizonte treme */
 if(uMir>.5){float k=smoothstep(40.,170.,z);uv+=k*(vec2(texture(uNoise,vec2(vU.y*1.7,uT*.11)).r,texture(uNoise,vec2(vU.x*2.3,vU.y*3.-uT*.16)).g)-.5)*vec2(.007,.009);if(zt(uv)<40.)uv=vU;}
 vec4 s=texture(uSrc,uv);vec3 c=s.rgb;vec3 d=raio(vU);float l=length(d)*z,vis=exp(-l*uDens*1.3);float g=gran(gl_FragCoord.xy);
 if(uFx>.5&&z<140.){vec4 q=texture(uGi,vU);float m=max(c.r,max(c.g,c.b));
  c*=mix(vec3(1.),pow(vec3(q.a),vec3(1.5,1.35,1.05)),vis*smoothstep(3.6,1.8,m));c+=s.rgb/(m+.12)*q.rgb*1.25*vis;
  if(uFx>1.5&&s.a>.02&&z<60.){vec3 p=d*z,n=nor(vU,p);vec4 e=espelho(p+n*(.02+z*.003),reflect(normalize(p),n),g);c=mix(c,e.rgb,e.a*min(s.a,1.));}}
 if(uTmp.x>0.&&z<26.){vec3 p=d*z,n=nor(vU,p);bool lata=length(p.xz+uCam.xz-uCarP.xz)<2.7&&p.y+uCam.y>uCarP.y+.3;if(n.y>.75&&!lata)c+=anel((p+uCam).xz)*(uAmb*.5+uFog*.35+head(p+uCam,n)*.5)*smoothstep(22.,4.,z)*.12;}
 if(uTmp.x+uTmp.y+uTmp.z>0.)c=cortina(c,d,l);
 /* poça falsa: o chão ao longe espelha o céu em manchas */
 if(uMir>.5&&z>40.&&z<500.){vec3 V=normalize(d);float hy=.5-.5*uF.y/(uU.y*uTan.y);if(V.y<0.&&vU.y<hy){vec2 w=(d*z+uCam).xz;float q=texture(uNoise,w*vec2(.0045,.0075)).b*.7+texture(uNoise,w*.02+uT*.01).r*.3;
  vec2 m=vec2(vU.x+(texture(uNoise,vec2(vU.y*9.,uT*.2)).r-.5)*.02,min(2.*hy-vU.y+.012,.99));c=mix(c,textureLod(uSrc,m,0.).rgb*1.08,.85*smoothstep(.47,.55,q)*smoothstep(-.1,-.045,V.y)*smoothstep(38.,75.,l));}}
 /* facho do farol no ar */
 if(uFx>1.5&&uHead>.1){vec3 V=normalize(d);float T=min(l,34.),h=T/12.,f=0.;
  for(int i=0;i<12;i++){vec3 v=uCam+V*(float(i)+g)*h-uLamp;float r=length(v);f+=smoothstep(.9,.99,dot(v/r,uLampD))/(1.+r*r*.018)*h;}
  c+=vec3(1.,.83,.6)*uHead*f*uVol;}
 o=vec4(c,1.);}`);
/* mapa de sombra só do carro */
const pSomb=prog(`layout(location=0)in vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(aP,1.);}`,`void main(){}`);

/* água: transparente no raso, com margem, e reflete o cenário */
const pAgua=prog(`uniform mat4 uVP;uniform float uNiv;out vec3 vP;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vP=vec3(uCam.x+q.x*850.,uNiv,uCam.z+q.y*850.);gl_Position=uVP*vec4(vP,1.);}`,
TELA+`in vec3 vP;out vec4 o;uniform vec3 uAg;uniform float uMar,uFx,uSal;
void main(){vec2 u=gl_FragCoord.xy/uRes;vec3 v=vP-uCam;float wz=dot(v,uF),dz=zt(u);if(dz<wz)discard;
 float l=length(v);vec3 V=v/l;float q=1./(1.+l*.02),h=(dz-wz)*l/wz*max(-V.y,0.);
 vec3 a=texture(uNoise,vP.xz*.031+vec2(uT*.011,uT*.006)).rgb-.5,b=texture(uNoise,vP.xz*.12-vec2(uT*.017,-uT*.012)).rgb-.5,e=texture(uNoise,vP.xz*.43+vec2(uT*.03,uT*.021)).rgb-.5;
 vec3 N=normalize(vec3((a.r*.16+b.r*.2+e.r*.16)*q*(1.+uMar),1.,(a.g*.16+b.g*.2+e.g*.16)*q*(1.+uMar)));
 vec3 R=reflect(V,N);R.y=abs(R.y)+.01;R=normalize(R);float f=.025+.8*pow(1.-max(dot(N,-V),.05),5.);
 vec3 luz=uAmb*1.6+uSunC*.5*max(uSun.y,.1);vec3 corpo=uAg*luz*(.9+.5*(a.b+b.b));
 vec2 ur=clamp(u+N.xz*.25*min(h,1.)*q,0.,1.);if(zt(ur)<wz)ur=u;
 vec3 fundo=textureLod(uSrc,ur,0.).rgb*mix(vec3(1.),uAg/(max(uAg.r,max(uAg.g,uAg.b))+.01),.45);
 vec3 c=mix(corpo,fundo,exp(-h*2.6));
 vec3 ceu=mix(fogc(R),uZen,smoothstep(0.,.6,R.y));
 if(uFx>1.5&&l<260.){vec4 s=espelho(v,R,gran(gl_FragCoord.xy)*.6);ceu=mix(ceu,s.rgb,s.a);}
 c=mix(c,ceu,f*smoothstep(0.,.12,h));
 c+=uSunC*(pow(max(dot(R,uSun),0.),320.)*2.5+pow(max(dot(R,uSun),0.),24.)*.08);
 /* espuma na beira, que vai e volta */
 float on=.16+.09*sin(uT*.9+a.r*14.)+uMar*.14,es=smoothstep(on,on*.35,h+(b.b+e.b)*.16)*(.35+.4*uMar);
 c=mix(c,luz*.8,es);
 float mm=texture(uNoise,vP.xz*vec2(.05,.012)+vec2(uT*.02,0.)).b+b.b*.5;c=mix(c,luz*.85,smoothstep(.72,.86,mm)*uMar*.7);
 c+=head(vP,N)*.1;o=vec4(fog(c,vP),1.);}`);

const pBri=prog(FS,`in vec2 vU;out vec4 o;uniform sampler2D uSrc;uniform vec2 uPx2;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture(uSrc,vU+uPx2*(vec2(i&1,i>>1)*2.-1.)).rgb,vec3(2.6));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.,2.5,l),1.);}`);
const pBlur=prog(FS,`in vec2 vU;out vec4 o;uniform sampler2D uSrc;uniform vec2 uDir;void main(){vec3 c=texture(uSrc,vU).rgb*.2;float w[4]=float[4](.18,.12,.07,.03);for(int i=0;i<4;i++){vec2 d=uDir*(float(i)*2.+1.5);c+=(texture(uSrc,vU+d).rgb+texture(uSrc,vU-d).rgb)*w[i];}o=vec4(c,1.);}`);
const pRay=prog(FS,`in vec2 vU;out vec4 o;uniform sampler2D uSrc;uniform vec3 uSP;void main(){vec2 d=(uSP.xy-vU)*.045;vec2 u=vU;vec3 c=vec3(0.);float w=1.;for(int i=0;i<20;i++){c+=texture(uSrc,u).rgb*w;w*=.93;u+=d;}o=vec4(c*uSP.z*.026*exp(-length(uSP.xy-vU)*3.2),1.);}`);
const pEnd=prog(FS,`in vec2 vU;out vec4 o;uniform sampler2D uSrc,uB1,uB2,uRay;uniform vec2 uRes;uniform float uHit;uniform vec3 uTmp;uniform highp sampler2D uDep;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=vU-.5;float r2=dot(q,q);vec2 ca=q*r2*.012;
 vec3 c=vec3(texture(uSrc,vU+ca).r,texture(uSrc,vU).g,texture(uSrc,vU-ca).b);
 float zz=450./(900.25-(2.*textureLod(uDep,vU,0.).r-1.)*899.75),df=max(smoothstep(70.,260.,zz)*step(zz,800.)*.8,smoothstep(.07,0.,vU.y)*.7);
 if(df>.02){vec3 k=c;for(int i=0;i<8;i++){float a=float(i)*.7854;k+=texture(uSrc,vU+vec2(cos(a),sin(a))*(i%2==0?1.5:2.5)/uRes).rgb;}c=mix(c,k/9.,df);}
 c+=(texture(uB1,vU).rgb*.38+texture(uB2,vU).rgb*.34)*(1.+.6*uTmp.x)+texture(uRay,vU).rgb;
 c*=1.-r2*1.05;c=aces(c*1.12);c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,c*vec3(.9,1.,1.1)+vec3(.0,.008,.022),1.-l);
 float so=clamp(dot(uSunC,vec3(.4)),0.,1.);c=mix(c,c*c*(3.-2.*c),.28*so);c*=mix(vec3(1.),mix(vec3(.96,.99,1.06),mix(vec3(1.05,1.,.92),vec3(1.015,1.,.975),min(uBri,1.)),smoothstep(.25,.8,l)),so);
 ivec2 p=ivec2(vU*uRes)&3;int k=((p.x^p.y)&1)*8+(p.y&1)*4+(((p.x>>1)^(p.y>>1))&1)*2+((p.y>>1)&1);
 c=floor(c*30.+(float(k)+.5)/16.)/30.;
 float g=fract(sin(dot(floor(vU*uRes)+fract(uT)*97.,vec2(12.98,78.23)))*43758.5);
 o=vec4(c+(g-.5)*.025+uHit*.08,1.);}`);

const tex=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
const tp=(f,w)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f===gl.NEAREST?f:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w)};
const buf=(d,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u);return b};
const attr=(i,n,st,of,div=0)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,of*4);gl.vertexAttribDivisor(i,div)};
const vao=f=>{const v=gl.createVertexArray();gl.bindVertexArray(v);f();gl.bindVertexArray(null);return v};
const empty=gl.createVertexArray();

/* ruído suave com repetição */
{const N=256,D=new Uint8Array(N*N*4),r=rng(9);
 for(let ch=0;ch<4;ch++){const A=new Float32Array(N*N);let am=1,tot=0;
  for(let f=8;f<=64;f*=2){const G=Float32Array.from({length:f*f},r),st=N/f;
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/st,Y=y/st,i=X|0,j=Y|0;let u=X-i,v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const i2=(i+1)%f,j2=(j+1)%f;
    A[y*N+x]+=am*mix(mix(G[j*f+i],G[j*f+i2],u),mix(G[j2*f+i],G[j2*f+i2],u),v)}
   tot+=am;am*=.55}
  for(let i=0;i<N*N;i++)D[i*4+ch]=clamp(((A[i]/tot-.5)*1.7+.5)*255,0,255)}
 tex(0,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D);tp(gl.LINEAR_MIPMAP_LINEAR,gl.REPEAT)}
