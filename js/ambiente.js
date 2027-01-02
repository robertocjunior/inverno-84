'use strict';
/* ---------- Som do ambiente ----------
   Tudo sintetizado, sem arquivos: ruído filtrado para vento, chuva, areia e água; osciladores para bichos, pneu e turbo.
   Camadas contínuas só mudam de volume; os sons curtos nascem e somem sozinhos. Passa por au.m, então obedece à opção Som. */
/* ronco por veículo: [segundo oscilador, terceiro, brilho do filtro, turbo de 0 a 1]; sem entrada, o som padrão */
const RONCO={quattro:[1.25,2.5,1.15,1],t16:[.5,1.5,1.15,1],r5:[.5,1.5,1.2,.9],rs200:[.5,1.52,1.1,1],delta:[.5,1.5,1.05,.9],celica:[.5,1.5,1,.7],impreza:[.5,.75,.85,.8],evo:[.5,1.5,1.1,.9],xsara:[.5,1.5,1.15,.7],p206:[.5,1.5,1.15,.7],
 stratos:[1.5,3,1.35,0],dakar:[1.5,2.25,1.2,0],a110:[.5,2,1.2,0],escort:[.5,2,1.25,0],mini:[.5,2,1.1,0],ranger:[.5,.75,.75,0],hilux:[.5,.75,.85,0],band:[.5,.25,.5,0],willys:[.5,.25,.6,0],t4:[.5,.25,.6,.3],l200:[.5,.25,.65,.5],pajero:[.5,.25,.7,.5],x3:[1,2,1.3,.4]};
let amb=null,ambT=0,genteT=0,torcida=0,turbo=0,gasAntes=0,agAntes=0,filaSom={};
function montaAmbiente(){const g=(v,d)=>{const n=AC.createGain();n.gain.value=v;n.connect(d);return n},f=(t,q,d,Q=1)=>{const n=AC.createBiquadFilter();n.type=t;n.frequency.value=q;n.Q.value=Q;n.connect(d);return n};
 const m=g(0,au.m),ru=(d,v=1)=>{const n=AC.createBufferSource();n.buffer=au.nb;n.loop=true;n.playbackRate.value=v;n.connect(d);n.start(0,Math.random()*1.9)},os=(t,q,d)=>{const n=AC.createOscillator();n.type=t;n.frequency.value=q;n.connect(d);n.start();return n};
 const a=amb={m};
 /* uma só fonte de ruído alimenta quase tudo */
 const fonte=AC.createGain();ru(fonte);const ca=(k,t,q,Q)=>{a[k]=g(0,m);a[k+'f']=f(t,q,a[k],Q);fonte.connect(a[k+'f'])};
 ca('vento','bandpass',420,1.1);ca('uivo','bandpass',760,9);ca('chuva','highpass',2400,.5);ca('teto','bandpass',900,.8);ca('areia','bandpass',5200,.9);ca('mar','lowpass',520,.6);ca('agua','bandpass',1300,.6);ca('gente','bandpass',850,.9);ca('canto','bandpass',2300,14);
 /* pneu no asfalto: dois tons próximos, mais o chiado de "canto" */
 a.pneu=g(0,m);const pf=f('bandpass',950,a.pneu,2.5);a.p1=os('sawtooth',880,pf);a.p2=os('sawtooth',931,pf);
 /* grilos: tom agudo picado por duas ondas */
 a.grilo=g(0,m);const gr=g(0,a.grilo),pi=g(0,gr);os('sine',4350,pi);const l1=g(.5,pi.gain),l2=g(.5,gr.gain);os('square',27,l1);os('square',1.7,l2);
 a.turbo=g(0,m);a.tb=os('sine',3000,a.turbo)}
/* ---------- Sons curtos ---------- */
const ladoSom=v=>{const p=AC.createStereoPanner?.();if(!p)return amb.m;p.pan.value=v;p.connect(amb.m);return p};
function chiado(tipo,q0,q1,dur,vol,pan=0,Q=1,ataque=.01){const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=au.nb;s.loop=true;f.type=tipo;f.Q.value=Q;f.frequency.setValueAtTime(q0,t);f.frequency.exponentialRampToValueAtTime(q1,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+ataque);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(ladoSom(pan));s.start(t,Math.random()*1.9);s.stop(t+dur+.05)}
function pio(q0,q1,dur,vol,pan,t=AC.currentTime,tipo='sine'){const o=AC.createOscillator(),g=AC.createGain();o.type=tipo;o.frequency.setValueAtTime(q0,t);o.frequency.exponentialRampToValueAtTime(q1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.25);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(g).connect(ladoSom(pan));o.start(t);o.stop(t+dur+.02)}
function passaro(mata){const R=Math.random,pan=R()*1.6-.8,v=.018+R()*.03,t=AC.currentTime,q=1900+R()*2300,k=R();
 if(k<.35)for(let i=0;i<3+R()*4;i++)pio(q*(1+.12*(i%2)),q*(.82+.12*(i%2)),.07+R()*.04,v,pan,t+i*.12);
 else if(k<.7){pio(q*.8,q*1.25,.16,v,pan,t);pio(q*1.25,q*.9,.28,v,pan,t+.2)}
 else if(mata)for(let i=0;i<9;i++)pio(q*.62,q*.72,.045,v*.8,pan,t+i*.065);else pio(q,q*.7,.4,v*.8,pan,t)}
const sapo=()=>{const R=Math.random,pan=R()*1.6-.8,t=AC.currentTime,q=150+R()*130;for(let i=0;i<2+R()*3;i++)pio(q,q*1.35,.13,.045,pan,t+i*.24,'triangle')};
const trovao=()=>{const R=Math.random,v=.16+R()*.2,p=R()*1.2-.6;chiado('lowpass',240,45,3.2+R()*2,v,p,.7,.12+R()*.3);if(R()<.5)setTimeout(()=>{if(AC&&amb)chiado('lowpass',170,40,2.6,v*.6,-p,.7,.3)},700)};
/* repete um som a intervalos sorteados, contados só enquanto a condição vale */
function vezes(k,dt,liga,a,b,fn){if(!liga){delete filaSom[k];return}filaSom[k]??=a*.3+Math.random()*(b-a);if((filaSom[k]-=dt)<0){filaSom[k]=a+Math.random()*(b-a);fn()}}
/* ---------- A cada quadro ---------- */
function ambiente(on,sp){if(!amb)montaAmbiente();const t=AC.currentTime,dt=clamp(t-ambT,0,.1);ambT=t;const a=amb,cl=T.cl||T.st,tp=cl.tempo||(cl.chuva?'chuva':'limpo'),h=cl.hora||'dia',s=(p,v,k=.25)=>p.setTargetAtTime(v,t,k),reg=regiao(T.st),run=mode==='run'||mode==='count',capo=camM===2&&run,noite=h==='noite'||h==='por',chao=C.air<.16;
 s(a.m.gain,(mode==='pause'?.3:run||vendo?1:.55)*(falando?1.5:2.4),.3);
 /* rajadas lentas, com períodos que não se repetem juntos */
 const raj=.55+.28*Math.sin(t*.53)+.17*Math.sin(t*1.31+2),forca={nevasca:1,areia:.95,neve:.35,chuva:.35,nublado:.22,neblina:.1,limpo:.12}[tp]??.15,ve=Math.min(1,forca+(reg==='seco'?.14:reg==='frio'?.1:0));
 s(a.vento.gain,ve*raj*.3);s(a.ventof.frequency,300+raj*ve*520);s(a.uivo.gain,ve>.5?ve*raj*raj*.34:0);s(a.uivof.frequency,520+raj*420);
 const ch=tp==='chuva'?1:0;s(a.chuva.gain,ch*(capo?.05:.07));s(a.teto.gain,ch*(capo?.17:.06));
 s(a.areia.gain,tp==='areia'?(.04+.045*raj)*(1+sp*.012):0);
 const ag=T.st.agua;s(a.mar.gain,ag&&!ag.sal?(ag.mar?.16*(.5+.5*Math.sin(t*.62))**1.5+.03:.025):0,.4);
 const po=run&&chao?C.ag||0:0;s(a.agua.gain,po>.15?clamp(po*sp*.008,0,.17):0,.05);if(po>.3&&agAntes<=.3&&sp>5)chiado('bandpass',1700,420,.55,clamp(sp*.011,.06,.3),0,.7);agAntes=po;
 /* plateia: conta quem está a menos de 45 m */
 if((genteT-=dt)<0){genteT=.3;let n=0;for(const e of T.spr)if(e.n==='fan'&&Math.abs(e.z-C.z)<45&&Math.abs(e.x-C.x)<45)n++;torcida=clamp(n/26,0,1)}
 s(a.gente.gain,run||mode==='end'?torcida*(.06+.035*Math.sin(t*7.3)*Math.sin(t*2.1)):0,.3);vezes('grito',dt,run&&torcida>.25&&sound,.5,1.7,()=>{const q=620+Math.random()*420;pio(q,q*1.35,.3+Math.random()*.3,.02*torcida+.008,Math.random()*1.4-.7,t,'sawtooth')});
 /* bichos: só onde existem, e calados no mau tempo */
 const calmo=['limpo','nublado','neblina'].includes(tp)&&sound&&mode!=='pause';s(a.grilo.gain,calmo&&noite&&reg==='comum'?.03:0,.6);
 vezes('ave',dt,calmo&&!noite&&reg==='comum',1.2,5,()=>passaro(T.st.grupo==='Brasil'));vezes('avefrio',dt,calmo&&!noite&&reg==='frio',7,18,()=>passaro(false));
 vezes('sapo',dt,noite&&reg==='comum'&&(!!ag||T.st.poca>4)&&tp!=='nevasca'&&sound&&mode!=='pause',1.5,6,sapo);vezes('trovao',dt,!!ch&&reg!=='frio'&&sound&&mode!=='pause',11,32,trovao);
 /* pneus e pedras */
 const J=jeito(),des=Math.abs(C.vl),canta=run&&chao&&T.st.piso==='Asfalto'&&Math.abs(C.d)<5.8?clamp((des-2.2)*.14+(C.br&&sp>12?.35:0),0,1):0,tom=780+Math.min(des,12)*26;
 s(a.pneu.gain,canta*.085,.05);s(a.canto.gain,canta*.3,.05);s(a.p1.frequency,tom,.06);s(a.p2.frequency,tom*1.058,.06);s(a.cantof.frequency,tom*2.1,.06);
 if(run&&chao&&sound&&J.tre>=.5&&sp>7&&Math.random()<dt*sp*J.tre*.32)chiado('bandpass',1500+Math.random()*2600,900,.035+Math.random()*.04,.05+Math.random()*.1,Math.random()*1.2-.6,3,.002);
 /* turbo: assobio que sobe com a carga e escapa quando se solta o acelerador */
 const R=RONCO[M.id]||[.5,1.507,1,0],gas=on?C.th:0;turbo+=(gas*clamp(C.rpm*1.2,0,1)-turbo)*(1-Math.exp(-dt*(gas?2.6:7)));s(a.turbo.gain,run?turbo*turbo*.007*R[3]:0,.05);s(a.tb.frequency,2200+turbo*4300,.05);
 if(run&&sound&&R[3]>.4&&gasAntes>.5&&gas<.2&&turbo>.5)chiado('bandpass',3800,1100,.26,.1*R[3],0,1.2,.008);gasAntes=gas;
 return R}
/* aba escondida: para tudo, menos no duelo ao vivo */
document.addEventListener('visibilitychange',()=>{if(!AC||vivo)return;if(document.hidden)AC.suspend();else AC.resume()});
