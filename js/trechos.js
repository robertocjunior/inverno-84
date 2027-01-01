'use strict';
/* ---------- Trechos ----------
   Cores em luz linear. Piso: g1/g2 chão fora da pista, r1/r2 pista, rt sulcos, puf poeira ou respingo, trk marca de pneu,
   esp brilho úmido, bri cristais de neve, barr altura do barranco; gr aderência, dr arrasto, off arrasto fora da pista, po poeira, tom som do piso
   mata: [acumulado, sprite, altura mínima, variação, extras]; dm densidade; beira: capim na margem; fila: plantação em fileiras; cerca: lado(s) com cerca
   agua: {lado, d0, d1, y, cor}; poca: poças por km; chuva: 1 troca neve por chuva; rel relevo, mnt montanhas no horizonte, trp copas redondas no horizonte, est estrelas */
const PISO={
 neve:{piso:'Neve',g1:[.80,.86,.94],g2:[.80,.86,.94],r1:[.50,.56,.65],r2:[.66,.72,.80],rt:[.25,.28,.34],puf:[.85,.9,.97],trk:[.2,.23,.3],esp:1,bri:1,barr:.75,gr:1,dr:0,off:.85,po:1,tom:2300},
 barro:{piso:'Barro',g1:[.10,.17,.035],g2:[.21,.24,.07],r1:[.36,.145,.06],r2:[.50,.235,.11],rt:[.2,.075,.032],puf:[.62,.33,.17],trk:[.15,.055,.025],esp:.12,bri:0,barr:.55,gr:1.28,dr:0,off:.8,po:1.35,tom:1500},
 lama:{piso:'Lama',g1:[.055,.12,.025],g2:[.11,.15,.04],r1:[.21,.095,.042],r2:[.30,.145,.07],rt:[.095,.042,.02],puf:[.27,.14,.075],trk:[.07,.03,.015],esp:1.7,bri:0,barr:.7,gr:.92,dr:.035,off:1.05,po:.8,tom:750},
 areia:{piso:'Areia',g1:[.36,.28,.15],g2:[.12,.18,.05],r1:[.43,.32,.18],r2:[.54,.42,.25],rt:[.27,.19,.1],puf:[.66,.53,.34],trk:[.22,.15,.08],esp:.15,bri:0,barr:.4,gr:1.06,dr:.04,off:1,po:1.2,tom:1900}};
const FRIO={grupo:'Inverno',...PISO.neve,casa:'cabin',poste:'lamp',baliza:'stake',rel:1,mnt:1,trp:0,dm:1,
 mata:[[.84,'tree',6.5,8.5,{sway:1,rad:.45,sh:.15}],[.92,'birch',7,5,{sway:1.3,rad:.4,sh:.04}],[.97,'bush',1.2,1,{sway:.5}],[1,'rock',1.3,1.6,{rad:1.2,sh:.3}]]};
const BR={grupo:'Brasil',casa:'casa',poste:'poste',baliza:null,rel:.8,mnt:.8,trp:1,dm:1,beira:1,snow:0,aur:0,est:0,disc:1,head:0};
/* horas do dia */
const MANHA={sun:norm([-.55,.42,.75]),sunC:[2.3,1.75,1.15],amb:[.27,.33,.38],fog:[.40,.47,.52],sunF:[.42,.28,.14],zen:[.11,.24,.5]},
 DIA={sun:norm([.45,.85,.5]),sunC:[1.85,1.68,1.38],amb:[.26,.31,.39],fog:[.35,.47,.6],sunF:[.16,.13,.08],zen:[.07,.2,.52]},
 TARDE={sun:norm([.3,.17,1]),sunC:[3,1.35,.5],amb:[.19,.17,.24],fog:[.3,.2,.19],sunF:[.95,.4,.12],zen:[.09,.12,.3]},
 CHUVA={sun:norm([.3,.7,.6]),sunC:[.3,.32,.32],amb:[.25,.29,.3],fog:[.25,.3,.31],sunF:[.03,.03,.03],zen:[.15,.19,.21]};
const A={sway:1,rad:.5,sh:.16},B={sway:.5};
const STAGES=[
 {id:'cacau',name:'Cacau do Rio Doce',sub:'Linhares, ES',...BR,...PISO.barro,...MANHA,seed:2901,len:3400,lamp:330,dens:.0045,rel:.45,mnt:.35,dm:1.25,disc:.6,poca:5,
  raios:[38,38,55,55,80,80,125,180,180],mata:[[.5,'cacau',3.2,1.6,{sway:.6,rad:.25,sh:.3}],[.78,'mata',11,7,A],[.9,'bana',3.2,1.6,{sway:1.5}],[1,'moita',1.1,.9,B]]},
 {id:'juparana',name:'Lagoa Juparanã',sub:'Linhares, ES',...BR,...PISO.barro,...TARDE,seed:777,len:3600,lamp:260,dens:.0034,rel:.16,mnt:.3,dm:.7,head:.8,poca:3,cerca:-1,
  agua:{lado:1,d0:13,d1:30,y:-3.4,cor:[.05,.075,.06]},mata:[[.4,'mata',8,6,A],[.62,'palma',8,5,{sway:1.4,rad:.35,sh:.08}],[.75,'ipe',7,4,A],[.95,'moita',1,1,B],[1,'pedra',1.2,1.4,{rad:1.2,sh:.3}]]},
 {id:'regencia',name:'Praia de Regência',sub:'Foz do Rio Doce, ES',...BR,...PISO.areia,...DIA,seed:1501,len:3200,lamp:420,dens:.0032,rel:.14,mnt:0,dm:.6,casa:'quiosque',
  raios:[55,55,80,80,80,125,125,180,180],agua:{lado:-1,d0:14,d1:34,y:-3,cor:[.03,.13,.15]},mata:[[.45,'palma',8,5,{sway:1.6,rad:.35,sh:.08}],[.95,'moita',.9,.9,B],[1,'mata',5,3,A]]},
 {id:'sooretama',name:'Mata de Sooretama',sub:'Reserva, norte do ES',...BR,...PISO.barro,seed:4242,len:3500,lamp:170,dens:.0052,rel:.4,mnt:.3,dm:1.5,est:1,disc:.25,head:4,snow:.1,vaga:1,poca:6,
  sun:norm([-.5,.55,.65]),sunC:[.14,.2,.3],amb:[.018,.032,.05],fog:[.014,.028,.036],sunF:[.02,.035,.05],zen:[.006,.012,.032],mata:[[.72,'mata',12,9,A],[.8,'gigante',20,7,{sway:.5,rad:.9,sh:.1}],[.86,'palma',8,4,{sway:1,rad:.3,sh:.06}],[1,'moita',1.2,1.3,B]]},
 {id:'colatina',name:'Cafezal de Colatina',sub:'Vale do Rio Doce, ES',...BR,...PISO.barro,...MANHA,seed:3131,len:3700,lamp:360,dens:.0032,rel:1.15,mnt:1,dm:.5,fila:'cafe',pontao:420,
  mata:[[.35,'mata',8,5,A],[.6,'eucalipto',13,7,{sway:1.1,rad:.35,sh:.06}],[.72,'bana',3,1.5,{sway:1.4}],[.92,'moita',1,.9,B],[1,'pedra',1.4,2,{rad:1.2,sh:.3}]]},
 {id:'pedraazul',name:'Pedra Azul',sub:'Domingos Martins, ES',...BR,...PISO.barro,seed:1822,len:3500,lamp:240,dens:.0046,rel:1.35,mnt:1.3,dm:1,disc:.5,head:1.2,pontao:300,poca:4,gr:1.15,
  raios:[28,28,38,38,55,55,80,80,125],sun:norm([-.4,.24,.9]),sunC:[1.7,1.15,.85],amb:[.2,.25,.33],fog:[.38,.41,.47],sunF:[.35,.2,.13],zen:[.15,.22,.38],mata:[[.42,'araucaria',11,7,{sway:.5,rad:.45,sh:.1}],[.66,'eucalipto',13,7,{sway:1.1,rad:.35,sh:.06}],[.82,'mata',7,5,A],[.95,'moita',1,1,B],[1,'pedra',1.5,2.2,{rad:1.2,sh:.3}]]},
 {id:'canastra',name:'Serra da Canastra',sub:'Cerrado, MG',...BR,...PISO.barro,...DIA,seed:690,len:3900,lamp:500,dens:.003,rel:1.3,mnt:1.2,dm:.42,cerca:1,g1:[.2,.17,.05],g2:[.33,.25,.085],gado:1,
  raios:[38,55,55,80,80,125,125,180,180],mata:[[.4,'torta',4,3,{sway:.5,rad:.35,sh:.2}],[.52,'cupim',1,1.1,{rad:.6,sh:.35}],[.6,'ipe',6,3,A],[.9,'moita',.9,.9,B],[1,'pedra',1.2,2,{rad:1.2,sh:.3}]]},
 {id:'transamazonica',name:'Transamazônica',sub:'BR-230, Pará',...BR,...PISO.lama,...CHUVA,seed:230,len:4200,lamp:480,dens:.0075,rel:.7,mnt:.2,dm:1.45,disc:0,head:1.6,snow:.9,chuva:1,poca:16,atoleiro:5,caminhao:1,
  raios:[55,55,80,80,125,125,180,180,180],mata:[[.62,'mata',12,10,A],[.76,'gigante',22,9,{sway:.5,rad:.9,sh:.1}],[.86,'palma',8,5,{sway:1.2,rad:.3,sh:.06}],[.9,'morta',7,6,{rad:.35}],[1,'moita',1.3,1.4,B]]},
 {id:'sertao',name:'Sertão do Cariri',sub:'Caatinga, CE',...BR,...PISO.barro,...TARDE,seed:1938,len:3800,lamp:450,dens:.0036,rel:.8,mnt:.7,dm:.6,head:.6,gado:1,cerca:-1,po:1.8,g1:[.33,.2,.1],g2:[.43,.29,.15],r1:[.5,.27,.13],r2:[.6,.36,.19],puf:[.72,.46,.27],
  raios:[38,38,55,80,80,125,125,180,180],mata:[[.42,'seca',2.6,2.2,{sway:.3,rad:.25,sh:.12}],[.68,'mandacaru',3,2.6,{rad:.35,sh:.12}],[.9,'moitaseca',.8,.9,B],[1,'pedra',1.3,2.2,{rad:1.2,sh:.3}]]},
 {id:'vale',name:'Vale Rubro',sub:'Entardecer',...FRIO,seed:84,len:3300,lamp:210,
  sun:norm([-.28,.13,1]),sunC:[2.9,.92,.42],amb:[.075,.12,.25],fog:[.07,.085,.17],sunF:[.8,.23,.12],zen:[.035,.07,.19],dens:.0036,head:1.5,aur:0,est:0,disc:1,snow:.55},
 {id:'norte',name:'Linha do Norte',sub:'Noite com aurora',...FRIO,seed:1207,len:3700,lamp:105,
  sun:norm([-.55,.5,.7]),sunC:[.13,.23,.38],amb:[.016,.032,.066],fog:[.012,.03,.052],sunF:[.02,.04,.06],zen:[.006,.014,.04],dens:.004,head:4.2,aur:1,est:1,disc:.25,snow:.7},
 {id:'passo',name:'Passo Branco',sub:'Nevasca',...FRIO,seed:555,len:3500,lamp:130,
  sun:norm([.45,.3,.8]),sunC:[.62,.6,.62],amb:[.17,.24,.32],fog:[.2,.28,.35],sunF:[.24,.2,.16],zen:[.15,.22,.29],dens:.011,head:2.4,aur:0,est:0,disc:0,snow:1}
];
