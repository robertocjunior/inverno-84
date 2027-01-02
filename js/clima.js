'use strict';
/* ---------- Clima e horário ----------
   Sorteados a cada corrida. Só mudam luz, visibilidade e som: traçado, aderência e poças são sempre os do trecho, para os tempos continuarem comparáveis. */
const AURORA={sunC:[2.5,1.25,.78],amb:[.16,.18,.27],fog:[.3,.25,.3],sunF:[.7,.34,.24],zen:[.09,.14,.33],head:.8};
/* [nome, peso, altura do sol, luz] */
const HORAS={amanhecer:['Amanhecer',2,.15,AURORA],manha:['Manhã',3,.45,MANHA],dia:['Meio-dia',3,1.27,DIA],tarde:['Fim de tarde',3,.2,TARDE],por:['Pôr do sol',2,.12,POR],noite:['Noite',3,.67,NOITE]};
const TEMPOS={limpo:'céu limpo',nublado:'nublado',chuva:'chuva',neblina:'neblina',neve:'neve',nevasca:'nevasca',areia:'tempestade de areia'};
const PESOS={comum:{limpo:5,nublado:2,chuva:3,neblina:2},frio:{limpo:4,nublado:2,neve:4,nevasca:1,neblina:1},seco:{limpo:6,nublado:2,areia:3}};
const regiao=s=>s.grupo==='Inverno'?'frio':s.grupo==='Deserto'||DO_TRECHO[s.id]?.includes('deserto')?'seco':'comum';
const pesa=(L,x)=>{let t=x*L.reduce((a,e)=>a+e[1],0);return(L.find(e=>(t-=e[1])<0)||L.at(-1))[0]};
function montaClima(s,h,c){const[nome,,alt,luz]=HORAS[h],noite=h==='noite',H=Math.hypot(s.sun[0],s.sun[2])||1,vz=(v,k)=>v.map(x=>x*k),lum=v=>v[0]*.3+v[1]*.55+v[2]*.15,cinza=(v,k)=>v.map(x=>mix(x,lum(v),k)),claro=s.bri&&h!=='noite'&&h!=='por';
 const o={...s,...luz,est:luz.est||0,disc:luz.disc??1,head:luz.head||0,sun:norm([s.sun[0]/H,s.grupo==='Inverno'?Math.min(alt,h==='noite'?alt:.34+alt*.12):alt,s.sun[2]/H]),dens:Math.min(s.dens,.0042),snow:0,chuva:0,vaga:0,aur:0,hora:h,tempo:c,rotulo:nome+', '+TEMPOS[c]};
 /* chão branco devolve muita luz */
 if(claro){o.sunC=o.sunC.map((v,i)=>v*[.8,.74,.65][i]);o.amb=o.amb.map((v,i)=>v*[.44,.53,.68][i]);o.sunF=vz(o.sunF,1.5)}
 if(c==='limpo'){if(noite){o.aur=s.aur;if(s.vaga){o.vaga=1;o.snow=.1}}return o}
 const sol={nublado:.32,chuva:.14,neblina:.22,neve:.3,nevasca:.16,areia:.3}[c];
 o.sunC=vz(cinza(o.sunC,.75),sol);o.amb=vz(cinza(o.amb,.5),c==='chuva'?.95:1.08);o.fog=vz(cinza(o.fog,.75),c==='chuva'?.72:c==='neblina'?1.05:.9);o.sunF=vz(o.sunF,.14);o.zen=o.zen.map((v,i)=>mix(v,o.fog[i],.6));o.est=0;o.disc=0;o.head=Math.max(o.head,.5);
 if(c==='chuva'){o.snow=.85;o.chuva=1;o.dens+=.003;o.esp=Math.max(s.esp,2);o.head=Math.max(o.head,1.5);for(const k of['g1','g2','r1','r2','rt'])o[k]=vz(s[k],.74)}
 if(c==='neblina'){o.dens=noite?.011:.015;o.head=Math.max(o.head,1.5)}
 if(c==='neve'){o.snow=.65;o.dens+=.0016;o.head=Math.max(o.head,1)}
 if(c==='nevasca'){o.snow=1;o.dens=.009;o.head=Math.max(o.head,2)}
 if(c==='areia'){const p=s.puf.map((v,i)=>mix(v,AMARELA[i],.55)),k=lum(o.fog)/lum(p);o.fog=o.fog.map((v,i)=>mix(v,p[i]*k,.75));o.zen=o.zen.map((v,i)=>mix(v,o.fog[i],.7));o.sunC=o.sunC.map((v,i)=>v*[1.15,.95,.7][i]);o.dens=.0115;o.disc=0;o.snow=1;o.head=Math.max(o.head,1.6)}
 /* noite fechada ainda precisa mostrar a beira da pista */
 if(noite){o.amb=vz(o.amb,1.9);o.fog=vz(o.fog,1.5);o.head=4.6}
 return o}
const AMARELA=[.8,.58,.27];
let climaAntes='';
/* k: texto comum aos dois jogadores do duelo ao vivo, para verem o mesmo tempo */
function sorteiaClima(s,k){let r=Math.random;if(k!=null){let h=2166136261;for(const c of k)h=Math.imul(h^c.charCodeAt(0),16777619);r=rng(h>>>0);for(let i=0;i<4;i++)r()}
 const P=Object.entries(PESOS[regiao(s)]),H=Object.entries(HORAS).map(([n,e])=>[n,e[1]]);let h,c,n=0;do{h=pesa(H,r());c=pesa(P,r())}while(k==null&&h+c===climaAntes&&n++<9);climaAntes=h+c;return Object.assign(montaClima(s,h,c),{chave:k??null})}
const chaveClima=s=>vivo?.mapas.length?vivo.mapas.join()+vivo.rodada+s.id:null;
/* vale da escolha do trecho até a chegada; recomeçar não muda, correr de novo depois de terminar muda */
const climaVale=s=>T?.st===s&&T.cl&&!T.cl.gasto&&T.cl.chave===chaveClima(s);

/* ---------- Lente da câmera ----------
   Água, gelo, areia e barro que se acumulam durante a corrida. O centro da tela fica sempre livre. */
const lente={agua:0,gelo:0,areia:0,barro:0},limpaLente=()=>Object.assign(lente,{agua:0,gelo:0,areia:0,barro:0});
const BARRO={Lama:1,Barro:.85,Cascalho:.6,'Pedra solta':.6};
function sujaLente(dt){const s=T.st,c=T.cl?.tempo,sp=Math.hypot(C.vx,C.vz),r=regiao(s),chove=!!(T.cl||s).chuva;
 const vai=(k,alvo,seg)=>{lente[k]+=(alvo-lente[k])*(1-Math.exp(-dt/seg))};
 vai('agua',chove?1:0,chove?3:8);gApaga+=dt;passoGotas(dt);
 /* gelo: cresce com o tempo de prova, mais depressa e mais longe na nevasca */
 if(r==='frio')vai('gelo',{nevasca:1,neve:.85}[c]??.7,c==='nevasca'?38:65);
 if(r==='seco')vai('areia',c==='areia'?1:.55,c==='areia'?30:80);
 else if(s.piso.startsWith('Areia'))vai('areia',.35,90);
 /* barro: mais com velocidade, fora da pista e no atoleiro; a chuva lava um pouco */
 const b=r==='comum'?BARRO[s.piso]||0:0;if(b){lente.barro=Math.min(chove?.7:1,lente.barro+b*dt*(sp*.00024+(Math.abs(C.d)>5.8?sp*.0005:0)+(C.ag>.3&&sp>4?.06:0)));if(chove)lente.barro*=Math.exp(-dt/140)}}
