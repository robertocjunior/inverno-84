'use strict';
/* ---------- GL ---------- */
const COMMON=`#version 300 es
precision highp float;
uniform vec3 uCam,uSun,uSunC,uAmb,uFog,uSunF,uZen,uLamp,uLampD,uCarP;
uniform float uDens,uBase,uT,uHead,uBrake,uCarA,uAur,uDisc,uEst,uMnt,uTrp,uEsp,uBri,uFaixa,uArv;
uniform vec3 uG1,uG2,uR1,uR2,uRt,uPuf,uTrk;
uniform sampler2D uNoise;
vec3 fogc(vec3 d){float s=max(dot(d,uSun),0.);return uFog+uSunF*(pow(s,5.)*.55+pow(s,30.)*.7);}
vec3 fog(vec3 c,vec3 p){vec3 v=p-uCam;float l=length(v);float f=1.-exp(-l*uDens*(.55+.8*exp(-max(p.y-uBase,-6.)*.09)));return mix(c,fogc(v/l),f);}
vec3 head(vec3 p,vec3 n){vec3 v=p-uLamp;float l=length(v);v/=max(l,.01);float c=dot(v,uLampD);
 float a=smoothstep(.83,.985,c);return vec3(1.,.83,.6)*uHead*a*(max(dot(n,-v),0.)*.8+.22)/(1.+l*l*.0022);}
`;
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,COMMON+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const L={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const u=gl.getActiveUniform(p,i);L[u.name]=[gl.getUniformLocation(p,u.name),u.type]}
 gl.useProgram(p);for(const[n,u]of Object.entries({uNoise:0,uAtlas:1,uEmis:2,uLM:3,uSrc:4,uB1:5,uB2:6,uRay:7}))if(L[n])gl.uniform1i(L[n][0],u);
 return{p,L}}
function use(P,o){gl.useProgram(P.p);for(const k in o){const u=P.L[k];if(!u)continue;const v=o[k];
 if(u[1]===gl.FLOAT)gl.uniform1f(u[0],v);else if(u[1]===gl.FLOAT_VEC2)gl.uniform2fv(u[0],v);else if(u[1]===gl.FLOAT_VEC3)gl.uniform3fv(u[0],v);else if(u[1]===gl.FLOAT_VEC4)gl.uniform4fv(u[0],v);else if(u[1]===gl.FLOAT_MAT4)gl.uniformMatrix4fv(u[0],false,v)}}
const FS=`out vec2 vU;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vU=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

const pTer=prog(`layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;uniform mat4 uVP;out vec3 vP,vN;out float vD,vO;
void main(){vP=aP;vN=vec3(aN.x,1.,aN.y);vD=aN.z;vO=aN.w;gl_Position=uVP*vec4(aP,1.);}`,
`in vec3 vP,vN;in float vD,vO;out vec4 o;uniform sampler2D uLM;uniform vec2 uLMZ;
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
 vec3 N=normalize(vN+vec3(c.r-.5,0.,c.g-.5)*mix(.5,.34,road)+vec3(b.b-.5,0.,b.g-.5)*.55*(1.-road));
 N=normalize(mix(N,vec3((c.b-.5)*.05,1.,(c.r-.5)*.05),ag));
 vec3 V=normalize(vP-uCam);
 float sh=1.-lm.r*.9;
 float df=max(dot(N,uSun),0.)*.68+.1*max(uSun.y,0.);
 vec3 L=uAmb*(.72+.28*N.y)+uSunC*df*sh;
 vec2 cp=vP.xz-uCarP.xz;float s=sin(uCarA),k=cos(uCarA);vec2 q=vec2(cp.x*k-cp.y*s,cp.x*s+cp.y*k);
 vec2 e=max(abs(q)-vec2(.62,1.7),0.);float up=clamp(1.-(uCarP.y-vP.y)*.45,0.,1.);
 L*=1.-.82*up*exp(-dot(e,e)*5.);
 L+=head(vP,N);
 L+=vec3(1.7,.72,.3)*lm.g*1.5+vec3(1.9,.16,.1)*lm.b*1.3;
 vec2 tq=q-vec2(0.,-2.9);L+=vec3(1.5,.06,.03)*uBrake*exp(-dot(tq,tq)*.42);
 vec3 R=reflect(V,normalize(mix(N,vec3(0.,1.,0.),.45*road)));
 float sp=pow(max(dot(R,uSun),0.),mix(14.,34.,road))*mix(.07,.2,road)*(.35+b.r);
 vec3 col=al*L+uSunC*sp*sh*uEsp;
 vec3 RA=reflect(V,N);float fw=pow(1.-max(dot(N,-V),0.),4.);RA.y=abs(RA.y);
 vec3 ceu=mix(fogc(RA),uZen,smoothstep(0.,.6,RA.y));col=mix(col,ceu,max(ag*(.25+.7*fw),road*clamp(uEsp-1.,0.,1.)*(.04+.4*fw)*(1.-uBri)));
 col+=ag*uSunC*pow(max(dot(RA,uSun),0.),120.)*sh;
 float gl1=step(.93,texture(uNoise,vP.xz*1.9).b)*step(.6,c.b);
 col+=gl1*(uSunC*.35*sh+head(vP,N)*.4)*(1.-road)*uBri;
 o=vec4(fog(col,vP),1.);}`);

const pSpr=prog(`layout(location=0)in vec2 aC;layout(location=1)in vec3 iP;layout(location=2)in vec3 iS;layout(location=3)in vec4 iU;layout(location=4)in vec3 iL;
uniform mat4 uVP;out vec2 vU;out vec3 vP,vR;out vec2 vC;flat out vec3 vL;flat out vec2 vRim;flat out vec4 vB;
void main(){vec3 v=iP-uCam;vec3 r=normalize(vec3(-v.z,0.,v.x)+1e-5);
 if(iS.z<50.)r=vec3(-cos(iS.z),0.,sin(iS.z));
 float sw=iL.z*sin(uT*1.4+iP.x*.3+iP.z*.21)*.022*iS.y*aC.y*aC.y;
 /* estacas: nunca mais finas que um pixel, para aparecerem de longe */
 float lg=iS.x<.6?max(iS.x,min(length(v)*.0135,2.6)):iS.x;
 vec3 p=iP+r*((aC.x-.5)*lg+sw);p.y+=aC.y*iS.y;
 float fx=iS.z<50.&&iS.x>12.&&dot(cross(r,vec3(0.,1.,0.)),v)>0.?1.-aC.x:aC.x;vU=vec2(mix(iU.x,iU.z,fx),mix(iU.w,iU.y,aC.y));vP=p;vR=r;vC=aC;vL=iL;vB=vec4(min(iU.x,iU.z),iU.y,max(iU.x,iU.z),iU.w);
 vRim=vec2(dot(uSun,r)*sign(iU.z-iU.x),-uSun.y-.25);gl_Position=uVP*vec4(p,1.);}`,
`in vec2 vU,vC;in vec3 vP,vR;flat in vec3 vL;flat in vec2 vRim;flat in vec4 vB;uniform sampler2D uAtlas,uEmis;out vec4 o;
void main(){vec4 t=(vB.z-vB.x)*2048.<12.?textureLod(uAtlas,vU,0.):texture(uAtlas,vU);
 /* de longe a textura reduzida fica mais transparente: o corte acompanha, para postes e cercas não sumirem */
 vec2 gx=dFdx(vU)*2048.,gy=dFdy(vU)*2048.;if(t.a<mix(.42,.24,clamp(.5*log2(max(max(dot(gx,gx),dot(gy,gy)),1e-4))/3.,0.,1.)))discard;vec3 al=t.rgb/t.a;al*=al;
 vec3 F=normalize(cross(vR,vec3(0.,1.,0.)));if(dot(F,uCam-vP)<0.)F=-F;
 vec3 N=normalize(vR*(vC.x-.5)*1.7+F*.55+vec3(0.,.4,0.));
 vec2 ru=clamp(vU+normalize(vRim)*1.7/2048.,vB.xy,vB.zw);
 float rim=1.-smoothstep(.2,.6,textureLod(uAtlas,ru,0.).a);
 float back=.35+.65*max(dot(normalize(vP-uCam),uSun),0.);
 vec3 L=uAmb*(.5+.5*vC.y)+uSunC*(max(dot(N,uSun),0.)*.55)+head(vP,F)*1.2;
 L+=vec3(1.7,.72,.3)*vL.x*1.4*(1.1-vC.y)+vec3(1.9,.16,.1)*vL.y*(1.1-vC.y);
 vec3 c=al*L+uSunC*rim*back*(.07+al*.55);
 vec3 e=texture(uEmis,vU).rgb;c+=e*e*3.4;
 /* estaca distante reflete um pouco, para não sumir fora do farol */
 if((vB.z-vB.x)*2048.<12.)c+=al*.3*smoothstep(30.,70.,length(vP-uCam));
 c=fog(c,vP);c+=e*e*.7;o=vec4(c,1.);}`);

const pCar=prog(`layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;uniform mat4 uVP,uM;out vec3 vP,vQ;out vec4 vC;
void main(){vec4 p=uM*vec4(aP,1.);vP=p.xyz;vQ=aP;vC=aC;gl_Position=uVP*p;}`,
`in vec3 vP,vQ;in vec4 vC;out vec4 o;uniform float uGhost,uSujo;uniform vec2 uPool;
void main(){vec3 N=normalize(cross(dFdx(vP),dFdy(vP)));vec3 V=normalize(vP-uCam);if(dot(N,V)>0.)N=-N;
 if(uGhost>.5){ivec2 q=ivec2(gl_FragCoord.xy);if((q.x+q.y)%2==0)discard;if(uGhost<1.5){float f=pow(1.-abs(dot(N,V)),2.);o=vec4(vec3(.16,.55,.85)*(.25+f*1.6),1.);return;}}
 vec3 al=vC.rgb*vC.rgb;float m=vC.a;
 float bar=texture(uNoise,vQ.zy*.35+vQ.x*.2).r*.6+texture(uNoise,vQ.zy*1.3).g*.4;bar=uSujo*smoothstep(.1,.45,bar+.55-vQ.y*.72)*(m<1.||m>3.5?1.:m>2.5?.35:0.);al=mix(al,uPuf*.55,bar*.85);
 vec3 L=uAmb*(.95+.55*N.y)+uSunC*max(dot(N,uSun),0.)*.5+vec3(1.7,.72,.3)*uPool.x*(.5+.5*N.y)+vec3(1.9,.16,.1)*uPool.y*(.5+.5*N.y);
 vec3 c=al*L;vec3 R=reflect(V,N);float fr=pow(1.-max(dot(N,-V),0.),4.);
 float g=(m>2.5&&m<3.5?1.:m<.5?.32:.05)*(1.-bar*.9);
 c+=g*(mix(fogc(R),uZen,smoothstep(0.,.6,R.y))*(.12+fr*.7)+uSunC*pow(max(dot(R,uSun),0.),40.)*.7);
 c+=uSunC*fr*.16*max(dot(V,uSun),0.);
 if(m>.5&&m<1.5)c=vec3(1.9,.07,.04)*(.7+uBrake*2.6);
 if(m>1.5&&m<2.5)c=vec3(1.,.85,.62)*(1.+uHead*1.3);
 o=vec4(fog(c,vP),1.);}`);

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
 o=vec4(c,1.);}`);

const pSnow=prog(`layout(location=0)in vec4 aP;uniform mat4 uVP;uniform vec3 uVel;uniform float uPx,uCai,uRis;uniform vec2 uWind;out float vA;
void main(){float e=aP.w<0.?1.:0.;float sz=abs(aP.w);vec3 B=vec3(44.,24.,44.);
 vec3 p=aP.xyz*B+vec3(uWind.x*uT,-uT*uCai*(1.+sz*.727),uWind.y*uT)+vec3(sin(uT*.9+aP.y*40.),0.,cos(uT*.7+aP.x*40.))*.6;
 p=mod(p-uCam+B*.5,B)-B*.5+uCam;p+=(uVel-vec3(uWind.x,-uRis,uWind.y))*e*.016;
 gl_Position=uVP*vec4(p,1.);float l=length(p-uCam);vA=smoothstep(22.,8.,l);
 gl_PointSize=clamp(uPx*.045*(.5+sz)/max(l,.6),1.,uPx*.012);}`,
`in float vA;out vec4 o;uniform float uAl;uniform vec3 uBrl;void main(){o=vec4((uAmb*1.6+uSunC*.25+uFog+vec3(1.,.8,.6)*uHead*.03)+uBrl,vA*uAl);}`);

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

/* água: lagoa e mar */
const pAgua=prog(`uniform mat4 uVP;uniform float uNiv;out vec3 vP;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vP=vec3(uCam.x+q.x*850.,uNiv,uCam.z+q.y*850.);gl_Position=uVP*vec4(vP,1.);}`,
`in vec3 vP;out vec4 o;uniform vec3 uAg;uniform float uMar;
void main(){vec3 v=vP-uCam;float l=length(v);vec3 V=v/l;float q=1./(1.+l*.012);
 vec3 a=texture(uNoise,vP.xz*.031+vec2(uT*.011,uT*.006)).rgb-.5,b=texture(uNoise,vP.xz*.12-vec2(uT*.017,-uT*.012)).rgb-.5;
 vec3 N=normalize(vec3((a.r*.5+b.r*.35)*q*(1.+uMar*.6),1.,(a.g*.5+b.g*.35)*q*(1.+uMar*.6)));
 vec3 R=reflect(V,N);R.y=abs(R.y);float f=.03+.97*pow(1.-max(dot(N,-V),0.),5.);
 vec3 c=uAg*(uAmb*1.6+uSunC*.5*max(uSun.y,.1));c=mix(c,mix(fogc(R),uZen,smoothstep(0.,.6,R.y)),f);
 c+=uSunC*(pow(max(dot(R,uSun),0.),260.)*3.+pow(max(dot(R,uSun),0.),24.)*.12);
 float es=texture(uNoise,vP.xz*vec2(.05,.012)+vec2(uT*.02,0.)).b+b.b*.5;c=mix(c,(uAmb*1.5+uSunC*.5)*.85,smoothstep(.72,.86,es)*uMar*.8);
 c+=head(vP,N)*.1;o=vec4(fog(c,vP),1.);}`);

const pBri=prog(FS,`in vec2 vU;out vec4 o;uniform sampler2D uSrc;uniform vec2 uPx2;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture(uSrc,vU+uPx2*(vec2(i&1,i>>1)*2.-1.)).rgb,vec3(2.6));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.,2.5,l),1.);}`);
const pBlur=prog(FS,`in vec2 vU;out vec4 o;uniform sampler2D uSrc;uniform vec2 uDir;void main(){vec3 c=texture(uSrc,vU).rgb*.2;float w[4]=float[4](.18,.12,.07,.03);for(int i=0;i<4;i++){vec2 d=uDir*(float(i)*2.+1.5);c+=(texture(uSrc,vU+d).rgb+texture(uSrc,vU-d).rgb)*w[i];}o=vec4(c,1.);}`);
const pRay=prog(FS,`in vec2 vU;out vec4 o;uniform sampler2D uSrc;uniform vec3 uSP;void main(){vec2 d=(uSP.xy-vU)*.045;vec2 u=vU;vec3 c=vec3(0.);float w=1.;for(int i=0;i<20;i++){c+=texture(uSrc,u).rgb*w;w*=.93;u+=d;}o=vec4(c*uSP.z*.026*exp(-length(uSP.xy-vU)*3.2),1.);}`);
const pEnd=prog(FS,`in vec2 vU;out vec4 o;uniform sampler2D uSrc,uB1,uB2,uRay;uniform vec2 uRes;uniform float uHit;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=vU-.5;float r2=dot(q,q);vec2 ca=q*r2*.012;
 vec3 c=vec3(texture(uSrc,vU+ca).r,texture(uSrc,vU).g,texture(uSrc,vU-ca).b);
 c+=texture(uB1,vU).rgb*.38+texture(uB2,vU).rgb*.34+texture(uRay,vU).rgb;
 c*=1.-r2*1.05;c=aces(c*1.12);c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,c*vec3(.9,1.,1.1)+vec3(.0,.008,.022),1.-l);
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
