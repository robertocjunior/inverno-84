'use strict';
/* ---------- Clima e horário ----------
   Sorteados a cada corrida. Só mudam luz, visibilidade e som: traçado, aderência e poças são sempre os do trecho, para os tempos continuarem comparáveis. */
const AURORA={sunC:[2.5,1.25,.78],amb:[.16,.18,.27],fog:[.3,.25,.3],sunF:[.7,.34,.24],zen:[.09,.14,.33],head:.8};
/* [nome, peso, altura do sol, luz] */
const HORAS={amanhecer:['Amanhecer',2,.15,AURORA],manha:['Manhã',3,.45,MANHA],dia:['Meio-dia',3,1.27,DIA],tarde:['Fim de tarde',3,.2,TARDE],por:['Pôr do sol',2,.12,POR],noite:['Noite',3,.67,NOITE]};
const TEMPOS={limpo:'céu limpo',nublado:'nublado',chuva:'chuva',neblina:'neblina',neve:'neve',nevasca:'nevasca',poeira:'poeira no ar'};
const PESOS={comum:{limpo:5,nublado:2,chuva:3,neblina:2},frio:{limpo:4,nublado:2,neve:4,nevasca:1,neblina:1},seco:{limpo:6,nublado:2,poeira:3}};
const regiao=s=>s.grupo==='Inverno'?'frio':s.grupo==='Deserto'?'seco':'comum';
const pesa=(L,x)=>{let t=x*L.reduce((a,e)=>a+e[1],0);return(L.find(e=>(t-=e[1])<0)||L.at(-1))[0]};
function montaClima(s,h,c){const[nome,,alt,luz]=HORAS[h],noite=h==='noite',H=Math.hypot(s.sun[0],s.sun[2])||1,vz=(v,k)=>v.map(x=>x*k),lum=v=>v[0]*.3+v[1]*.55+v[2]*.15,cinza=(v,k)=>v.map(x=>mix(x,lum(v),k)),claro=s.bri&&h!=='noite'&&h!=='por';
 const o={...s,...luz,est:luz.est||0,disc:luz.disc??1,head:luz.head||0,sun:norm([s.sun[0]/H,alt,s.sun[2]/H]),dens:Math.min(s.dens,.0042),snow:0,chuva:0,vaga:0,aur:0,hora:h,tempo:c,rotulo:nome+', '+TEMPOS[c]};
 /* chão branco devolve muita luz */
 if(claro){o.sunC=vz(o.sunC,.6);o.amb=vz(o.amb,.75)}
 if(c==='limpo'){if(noite){o.aur=s.aur;if(s.vaga){o.vaga=1;o.snow=.1}}return o}
 const sol={nublado:.32,chuva:.14,neblina:.22,neve:.3,nevasca:.16,poeira:.42}[c];
 o.sunC=vz(cinza(o.sunC,.75),sol);o.amb=vz(cinza(o.amb,.5),c==='chuva'?.95:1.08);o.fog=vz(cinza(o.fog,.75),c==='chuva'?.72:c==='neblina'?1.05:.9);o.sunF=vz(o.sunF,.14);o.zen=o.zen.map((v,i)=>mix(v,o.fog[i],.6));o.est=0;o.disc=0;o.head=Math.max(o.head,.5);
 if(c==='chuva'){o.snow=.85;o.chuva=1;o.dens+=.003;o.esp=Math.max(s.esp,1.5);o.head=Math.max(o.head,1.5);for(const k of['g1','g2','r1','r2','rt'])o[k]=vz(s[k],.74)}
 if(c==='neblina'){o.dens=noite?.011:.015;o.head=Math.max(o.head,1.5)}
 if(c==='neve'){o.snow=.65;o.dens+=.0016;o.head=Math.max(o.head,1)}
 if(c==='nevasca'){o.snow=1;o.dens=.009;o.head=Math.max(o.head,2)}
 if(c==='poeira'){const p=s.puf,k=lum(o.fog)/lum(p);o.fog=o.fog.map((v,i)=>mix(v,p[i]*k,.75));o.zen=o.zen.map((v,i)=>mix(v,o.fog[i],.7));o.sunC=o.sunC.map((v,i)=>v*[1.15,.95,.7][i]);o.dens=.0085;o.disc=.35;o.head=Math.max(o.head,1)}
 /* noite fechada ainda precisa mostrar a beira da pista */
 if(noite){o.amb=vz(o.amb,1.9);o.fog=vz(o.fog,1.5);o.head=4.6}
 return o}
let climaAntes='';
/* k: texto comum aos dois jogadores do duelo ao vivo, para verem o mesmo tempo */
function sorteiaClima(s,k){let r=Math.random;if(k!=null){let h=2166136261;for(const c of k)h=Math.imul(h^c.charCodeAt(0),16777619);r=rng(h>>>0);for(let i=0;i<4;i++)r()}
 const P=Object.entries(PESOS[regiao(s)]),H=Object.entries(HORAS).map(([n,e])=>[n,e[1]]);let h,c,n=0;do{h=pesa(H,r());c=pesa(P,r())}while(k==null&&h+c===climaAntes&&n++<9);climaAntes=h+c;return Object.assign(montaClima(s,h,c),{chave:k??null})}
const chaveClima=s=>vivo?.mapas.length?vivo.mapas.join()+vivo.rodada+s.id:null;
/* vale da escolha do trecho até a chegada; recomeçar não muda, correr de novo depois de terminar muda */
const climaVale=s=>T?.st===s&&T.cl&&!T.cl.gasto&&T.cl.chave===chaveClima(s);
