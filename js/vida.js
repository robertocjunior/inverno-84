'use strict';
/* ---------- Vida ao redor da pista ----------
   Vilas, rebanhos, caravanas, oásis e miragens. Sorteio próprio, para não mudar o traçado nem as notas de nenhum trecho. */
const COM_CAMELO=['lagorosa','tenere','alula','rubalkhali'],HORAS_SOL=['manha','dia','tarde'];
/* calor que treme no horizonte e poça falsa na pista */
const temMiragem=(s,c)=>!!c&&regiao(s)==='seco'&&c.tempo==='limpo'&&HORAS_SOL.includes(c.hora);
function vida({st,cl,n,put,side,clear,gh,AG,spr,muro,glow,poca}){
 const q=rng(st.seed*7+3),ate=PRE+st.len,entre=(a,b)=>a+q()*(b-a),um=L=>L[q()*L.length|0],lado=()=>q()<.5?-1:1;
 /* só põe longe da pista e fora da água; limpa a vegetação em volta */
 const poe=(nm,s,d,h,ex={},vao=0)=>{const[x,z,a]=side(s,d);if(!clear(x,z,Math.min(Math.abs(d)-3,13))||AG&&gh(x,z)<AG.y+.6)return null;if(vao)limpa(spr,x,z,vao);return put(nm,x,z,h,{...ex,ang:ex.ao!=null?a+ex.ao:ex.ang})};
 /* cerca na frente de onde há gente */
 const cerca=(s0,s1,sd,d)=>{for(let s=s0;s<s1;s+=4){const a=side(s,sd*d),b=side(s+4,sd*d);if(!clear(a[0],a[1],d-2)||!clear(b[0],b[1],d-2))continue;put('cerca',(a[0]+b[0])/2,(a[1]+b[1])/2,1.3,{ang:Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI/2,flip:false,sink:.05}).fixo=1;muro(s,s+4,sd,d,d)}};
 const roda=(s,d,m,nm,h)=>{for(let k=0;k<m;k++){const a=k/m*6.283+q();poe(nm,s+Math.cos(a)*2.3,d+Math.sin(a)*2.3,h+q()*.15,{sway:.8,sink:.05})}};
 if(st.grupo==='Inverno'){
  for(let s=PRE+110;s<ate-60;s+=entre(330,560)){const sd=lado(),m=2+(q()*3|0),L=m*15;cerca(s-10,s+L+4,sd,15.5);
   for(let k=0;k<m;k++){const e=poe(um(['chale','chale','cabin','celeiro']),s+k*15+entre(-2,2),sd*entre(22,31),entre(5.2,6.6),{flip:q()<.5,rad:4,sink:.5,sh:.35},8);if(e){e.fixo=1;glow(e.x,e.z,13,1,.75);e.fumo=q()<.75}}
   const f=poe('fogueira',s+L*.4,sd*19.5,1.3,{sway:.6,sink:.05},3);if(f){glow(f.x,f.z,11,1,1);f.fumo=1;roda(s+L*.4,sd*19.5,3+(q()*3|0),'fan',1.75)}
   poe('neveman',s+entre(0,L),sd*entre(17.5,21),1.9,{rad:0,sh:.3},2);poe('lenha',s+L*.75,sd*21,1.2,{},2);if(q()<.6)poe('motoneve',s+entre(0,L),sd*18,1.3,{},2)}
  for(let s=PRE+60;s<ate;s+=entre(140,260)){const sd=lado(),d=entre(13,32);for(let k=0,m=3+q()*4;k<m;k++)poe('rena',s+entre(0,18),sd*(d+entre(-4,6)),entre(1.5,1.85),{rad:.7,sh:.4,sink:.03},1.5)}
  for(let s=PRE+90;s<ate;s+=entre(240,420)){const sd=lado();if(q()<.55)poe('trenó',s,sd*entre(20,40),1.5,{rad:1.2,sh:.3},4);else for(let k=0;k<3;k++)poe('esquiador',s+k*6,sd*entre(44,60),1.9,{rad:.4,sh:.3})}
  for(let s=PRE+120;s<ate;s+=entre(190,330))poe('raposa',s,lado()*entre(11,20),.65,{sh:.3,sink:.02});
  for(let s=PRE+380;s<ate;s+=entre(1300,1900)){const e=poe('igreja',s,lado()*entre(38,52),13,{flip:false,rad:4,sh:.25,sink:.5},10);if(e)glow(e.x,e.z,15,1,.8)}}
 if(regiao(st)==='seco'){const bicho=COM_CAMELO.includes(st.id)?'camelo':st.id==='jalapao'?null:'lhama';
  /* caravana em fila, com o guia na frente */
  if(bicho)for(let s=PRE+70;s<ate-40;s+=entre(190,330)){const sd=lado(),d=entre(12.5,25),m=4+(q()*4|0),dir=q()<.5;for(let k=0;k<m;k++)poe(bicho,s+k*(bicho==='camelo'?4.6:3.4),sd*(d+Math.sin(k*.8)*1.2),ALT[bicho]*entre(1,1.14),{rad:.9,sh:.4,sink:.03,sway:.25,flip:dir},2);
   poe('beduino',dir?s-3.5:s+m*4.6,sd*d,1.85,{sway:.5,rad:.4,sh:.3,sink:.04})}
  /* acampamento com poço e palmeiras */
  for(let s=PRE+190;s<ate-60;s+=entre(520,860)){const sd=lado();cerca(s-10,s+34,sd,16);poca(s+12,sd*29,5,7);
   for(let k=0;k<7;k++)poe('palma',s+12+Math.cos(k*.9)*entre(8,12),sd*(29+Math.sin(k*.9)*entre(6,8)),entre(6,9),{sway:1.2,rad:.35,sh:.14});
   for(const k of[0,26]){const e=poe('tenda',s+k,sd*entre(23,27),4.2,{flip:q()<.5,rad:3,sink:.3,sh:.4},5);if(e)glow(e.x,e.z,11,1,.7)}
   poe('poco',s+13,sd*20.5,2.1,{rad:0},2);const f=poe('fogueira',s+20,sd*20.5,1.2,{sway:.6,sink:.05},2);if(f){glow(f.x,f.z,10,1,1);f.fumo=1;roda(s+20,sd*20.5,4,'beduino',1.8)}}
  for(let s=PRE+40;s<ate;s+=entre(90,190)){const t=q(),sd=lado();if(t<.34)poe('ossada',s,sd*entre(10,24),1.1,{sh:.3,sink:.1});else if(t<.5)poe('ruina',s,sd*entre(26,46),entre(5,7),{rad:3.4,sh:.35,sink:.4},5);else if(t<.62)poe('carcaca',s,sd*entre(13,26),2.3,{rad:1.8,sh:.35,sink:.35},3);else poe('rolante',s,sd*entre(8.5,16),entre(.6,1),{sway:.8,sh:.3})}
  /* oásis que some quando se chega perto */
  if(temMiragem(st,cl))for(let s=PRE+60;s<ate+200;s+=entre(90,170)){const d=lado()*entre(55,105),[x,z]=side(s,d),[x0,z0]=side(s,0);if(gh(x,z)<gh(x0,z0)+5)poe('oasis',s,d,entre(11,15),{sway:9,sink:.6})}}
 /* bandos no céu */
 if(cl&&cl.hora!=='noite'&&!['nevasca','areia','chuva'].includes(cl.tempo))for(let s=PRE+80;s<ate+200;s+=entre(200,380)){const[x,z]=side(s,lado()*entre(15,70));put('bando',x,z,entre(3.5,6),{sink:-entre(20,38),sway:3}).ar=1}}
/* chaminés e fogueiras perto da câmera soltam fumaça */
let fumoT=0;
function soltaFumo(dt){if((fumoT-=dt)>0)return;fumoT=.16;const L=T.fumo;if(!L?.length)return;const R=Math.random;for(const e of L){if(Math.abs(e.z-C.z)>95||R()<.45)continue;const casa=e.h>3;spray(e.x+(R()-.5)*.5+(casa?e.w*.2*(e.flip?-1:1):0),e.y+e.h*(casa?.98:.8),e.z+(R()-.5)*.5,.7+R()*.5,2.6+R()*.8,.3,casa?.55:.3,1.5+R()*.6)}}
