'use strict';
/* ---------- Trechos ----------
   Cores em luz linear. Piso: g1/g2 chão fora da pista, r1/r2 pista, rt sulcos, puf poeira ou respingo, trk marca de pneu,
   esp brilho úmido, bri cristais de neve, barr altura do barranco; gr aderência, dr arrasto, off arrasto fora da pista, po poeira, tom som do piso
   mata: [acumulado, sprite, altura mínima, variação, extras]; dm densidade; beira: capim na margem; fila: plantação em fileiras; cerca: lado(s) com cerca
   duna: altura das dunas; monte: [sprite, distância entre eles, altura mínima, variação]; cercaS: sprite da cerca; vao: reta mínima para ter salto; salto: altura
   agua: {lado, d0, d1, y, cor, mar}; poca: poças por km; chuva: 1 troca neve por chuva; rel relevo, mnt montanhas no horizonte, trp copas redondas no horizonte, est estrelas */
const PISO={
 neve:{piso:'Neve',g1:[.80,.86,.94],g2:[.80,.86,.94],r1:[.50,.56,.65],r2:[.66,.72,.80],rt:[.25,.28,.34],puf:[.85,.9,.97],trk:[.2,.23,.3],esp:1,bri:1,barr:.75,gr:1,dr:0,off:.85,po:1,tom:2300},
 barro:{piso:'Barro',g1:[.10,.17,.035],g2:[.21,.24,.07],r1:[.36,.145,.06],r2:[.50,.235,.11],rt:[.2,.075,.032],puf:[.62,.33,.17],trk:[.15,.055,.025],esp:.12,bri:0,barr:.55,gr:1.28,dr:0,off:.8,po:1.35,tom:1500},
 lama:{piso:'Lama',g1:[.055,.12,.025],g2:[.11,.15,.04],r1:[.21,.095,.042],r2:[.30,.145,.07],rt:[.095,.042,.02],puf:[.27,.14,.075],trk:[.07,.03,.015],esp:1.7,bri:0,barr:.7,gr:.92,dr:.035,off:1.05,po:.8,tom:750},
 areia:{piso:'Areia',g1:[.36,.28,.15],g2:[.12,.18,.05],r1:[.43,.32,.18],r2:[.54,.42,.25],rt:[.27,.19,.1],puf:[.66,.53,.34],trk:[.22,.15,.08],esp:.15,bri:0,barr:.4,gr:1.06,dr:.04,off:1,po:1.2,tom:1900},
 cascalho:{piso:'Cascalho',g1:[.05,.1,.028],g2:[.13,.17,.05],r1:[.27,.21,.15],r2:[.4,.33,.25],rt:[.17,.125,.085],puf:[.52,.44,.35],trk:[.12,.09,.06],esp:.15,bri:0,barr:.5,gr:1.22,dr:0,off:.85,po:1.4,tom:1700},
 pedra:{piso:'Pedra solta',g1:[.25,.21,.13],g2:[.38,.32,.21],r1:[.42,.34,.24],r2:[.55,.46,.34],rt:[.28,.22,.15],puf:[.66,.56,.43],trk:[.2,.15,.1],esp:.1,bri:0,barr:.6,gr:1.1,dr:.012,off:1,po:1.6,tom:1300},
 asfalto:{piso:'Asfalto',g1:[.1,.15,.045],g2:[.22,.22,.09],r1:[.058,.06,.066],r2:[.1,.102,.108],rt:[.045,.046,.05],puf:[.5,.48,.45],trk:[.012,.012,.014],esp:.5,bri:0,barr:.15,gr:1.7,dr:0,off:.9,po:.45,tom:3000,faixa:1},
 gelo:{piso:'Asfalto com gelo',g1:[.80,.86,.94],g2:[.80,.86,.94],r1:[.1,.115,.14],r2:[.62,.68,.76],rt:[.07,.08,.1],puf:[.85,.9,.97],trk:[.06,.07,.09],esp:1.9,bri:1,barr:.7,gr:1.05,dr:0,off:.85,po:.9,tom:2600},
 sal:{piso:'Sal',g1:[.62,.65,.68],g2:[.72,.74,.76],r1:[.55,.57,.6],r2:[.66,.68,.7],rt:[.42,.43,.45],puf:[.85,.86,.88],trk:[.3,.31,.33],esp:.5,bri:.5,barr:.08,gr:1.3,dr:.008,off:.25,po:1,tom:2100}};
Object.assign(PISO,{duna:{...PISO.areia,piso:'Areia fofa',dr:.055,off:.9,gr:1,po:1.7,barr:.3},geloN:{...PISO.neve,piso:'Gelo e neve'}});
const FRIO={grupo:'Inverno',...PISO.neve,casa:'cabin',poste:'lamp',baliza:'stake',rel:1,mnt:1,trp:0,dm:1,aur:0,est:0,
 mata:[[.84,'tree',6.5,8.5,{sway:1,rad:.45,sh:.15}],[.92,'birch',7,5,{sway:1.3,rad:.4,sh:.04}],[.97,'bush',1.2,1,{sway:.5}],[1,'rock',1.3,1.6,{rad:1.2,sh:.3}]]};
const BASE={casa:null,poste:null,baliza:null,rel:.8,mnt:.8,trp:0,dm:1,snow:0,aur:0,est:0,disc:1,head:0};
const BR={...BASE,grupo:'Brasil',casa:'casa',poste:'poste',trp:1,beira:'capim'},WRC={...BASE,grupo:'WRC',beira:'capim'},
 DAK={...BASE,grupo:'Dakar',casa:'tenda',mnt:.3,dm:.12,arv:0},SER={...BR,grupo:'Sertões'};
/* horas do dia */
const MANHA={sun:norm([-.55,.42,.75]),sunC:[2.3,1.75,1.15],amb:[.27,.33,.38],fog:[.40,.47,.52],sunF:[.42,.28,.14],zen:[.11,.24,.5]},
 DIA={sun:norm([.45,.85,.5]),sunC:[1.85,1.68,1.38],amb:[.26,.31,.39],fog:[.35,.47,.6],sunF:[.16,.13,.08],zen:[.07,.2,.52]},
 TARDE={sun:norm([.3,.17,1]),sunC:[3,1.35,.5],amb:[.19,.17,.24],fog:[.3,.2,.19],sunF:[.95,.4,.12],zen:[.09,.12,.3]},
 CHUVA={sun:norm([.3,.7,.6]),sunC:[.3,.32,.32],amb:[.25,.29,.3],fog:[.25,.3,.31],sunF:[.03,.03,.03],zen:[.15,.19,.21]};
const A={sway:1,rad:.5,sh:.16},B={sway:.5};
const NOITE={sun:norm([-.5,.55,.65]),sunC:[.14,.2,.3],amb:[.018,.032,.05],fog:[.014,.028,.036],sunF:[.02,.035,.05],zen:[.006,.012,.032],est:1,disc:.25,head:4},
 NUBLADO={sun:norm([-.35,.6,.6]),sunC:[.62,.62,.6],amb:[.27,.31,.35],fog:[.36,.41,.45],sunF:[.07,.06,.05],zen:[.24,.3,.37],disc:0,head:.5},
 SOLFORTE={sun:norm([.5,.75,.45]),sunC:[1.95,1.68,1.28],amb:[.27,.29,.34],fog:[.52,.5,.47],sunF:[.16,.13,.08],zen:[.1,.24,.52]},
 POR={sun:norm([-.28,.13,1]),sunC:[2.9,.92,.42],amb:[.075,.12,.25],fog:[.07,.085,.17],sunF:[.8,.23,.12],zen:[.035,.07,.19],head:1.5,disc:1};
/* vegetação que se repete */
const PIN=[['pinheiro',9,9,{sway:.8,rad:.45,sh:.15}],['betula',9,6,{sway:1.1,rad:.35,sh:.06}],['moita',.9,.8,B],['pedra',1,1.5,{rad:1.1,sh:.3}]];
const flora=(...a)=>{let s=0;return a.map(([p,...e])=>[s+=p,...e])};
const STAGES=[
 /* ---- WRC ---- */
 {id:'ouninpohja',name:'Ouninpohja',sub:'Jämsä, Finlândia',txt:'Floresta, lombadas cegas e muito tempo no ar',...WRC,...PISO.cascalho,...TARDE,sun:norm([.35,.3,.9]),seed:1951,len:3900,lamp:999,dens:.0034,rel:.75,mnt:.1,dm:1.25,casa:'celeiro',vao:60,salto:1.15,
  raios:[80,80,125,125,180,180,260,260,260],mata:flora([.5,...PIN[0]],[.38,...PIN[1]],[.09,...PIN[2]],[.03,...PIN[3]])},
 {id:'fafe',name:'Fafe',sub:'Braga, Portugal',txt:'A serra do famoso salto da Pedra Sentada',...WRC,...PISO.barro,...DIA,seed:1967,len:3500,lamp:999,dens:.0032,rel:1.2,mnt:.9,dm:.5,casa:'casapedra',cerca:1,cercaS:'muro',vao:62,salto:1.3,r1:[.4,.25,.13],r2:[.54,.37,.21],rt:[.26,.15,.075],puf:[.66,.48,.3],
  mata:flora([.34,'eucalipto',12,7,{sway:1.1,rad:.35,sh:.06}],[.22,...PIN[0]],[.3,'moita',.9,.9,B],[.14,'pedra',1.4,2.6,{rad:1.2,sh:.3}])},
 {id:'safari',name:'Sleeping Warrior',sub:'Naivasha, Quênia',txt:'Savana do Safari Rally: poeira, zebras e girafas',...WRC,...PISO.barro,...SOLFORTE,seed:1953,len:4100,lamp:999,dens:.003,rel:.7,mnt:.9,dm:.32,beira:'capimseco',casa:null,gado:['zebra','girafa','zebra'],poca:3,po:1.9,g1:[.3,.24,.08],g2:[.42,.34,.13],r1:[.45,.28,.15],r2:[.58,.4,.24],rt:[.28,.16,.08],puf:[.72,.54,.36],
  raios:[38,55,80,80,125,125,180,180,180],mata:flora([.5,'acacia',5,3.5,{sway:.5,rad:.4,sh:.35}],[.1,'cupim',1.2,1.4,{rad:.6,sh:.3}],[.34,'moitaseca',.9,.9,B],[.06,'pedra',1,1.6,{rad:1.2,sh:.3}])},
 {id:'elatia',name:'Elatia',sub:'Rally da Acrópole, Grécia',txt:'Pedra solta, calor e oliveiras',...WRC,...PISO.pedra,...SOLFORTE,seed:1970,len:3500,lamp:999,dens:.003,rel:1.3,mnt:1.1,dm:.55,beira:'capimseco',casa:'casabranca',
  raios:[28,38,38,55,55,80,80,125,180],mata:flora([.4,'oliva',3.6,2,{sway:.6,rad:.45,sh:.3}],[.2,'cipreste',7,4,{sway:.5,rad:.35,sh:.08}],[.22,'moita',.8,.8,B],[.18,'pedra',1.2,2.4,{rad:1.2,sh:.3}])},
 {id:'sweetlamb',name:'Sweet Lamb',sub:'Powys, País de Gales',txt:'Chuva, lama e ovelhas no Rally da Grã-Bretanha',...WRC,...PISO.lama,...CHUVA,seed:1932,len:3400,lamp:999,dens:.0062,rel:1.25,mnt:.8,dm:.4,disc:0,head:1.4,snow:.8,chuva:1,poca:10,gado:['ovelha'],cerca:-1,casa:'casapedra',g1:[.07,.14,.03],g2:[.16,.2,.06],r1:[.2,.15,.1],r2:[.29,.23,.17],rt:[.1,.07,.05],puf:[.3,.23,.17],
  mata:flora([.55,...PIN[0]],[.3,'moita',.8,.7,B],[.15,'pedra',1,1.6,{rad:1.1,sh:.3}])},
 {id:'condor',name:'El Cóndor',sub:'Córdoba, Argentina',txt:'Altas cumbres: granito, neblina e curvas em sequência',...WRC,...PISO.pedra,...NUBLADO,seed:1980,len:3600,lamp:999,dens:.0085,rel:1.5,mnt:.9,dm:.5,beira:'capimseco',gado:['lhama'],casa:null,g1:[.24,.22,.1],g2:[.36,.32,.16],r1:[.33,.28,.23],r2:[.46,.4,.34],rt:[.2,.17,.14],puf:[.55,.5,.44],
  raios:[28,28,38,38,55,55,80,80,125],mata:flora([.55,'pedra',1.4,3.4,{rad:1.3,sh:.3}],[.45,'moitaseca',.8,.7,B])},
 {id:'calvi',name:'Calvi',sub:'Tour de Corse, França',txt:'Asfalto estreito entre a montanha e o Mediterrâneo',...WRC,...PISO.asfalto,...DIA,seed:1956,len:3700,lamp:999,dens:.0028,rel:.2,mnt:1.2,dm:.6,casa:'casapedra',beira:'capimseco',cerca:1,cercaS:'guardrail',agua:{lado:1,d0:12,d1:26,y:-5,mar:1,cor:[.02,.1,.17]},
  raios:[28,28,38,38,38,55,55,80,125],mata:flora([.24,'pinheiromanso',6,4,{sway:.6,rad:.4,sh:.25}],[.14,'oliva',3.4,2,{sway:.6,rad:.45,sh:.3}],[.1,'cipreste',6,4,{sway:.5,rad:.35,sh:.08}],[.38,'moita',.9,.9,B],[.14,'pedra',1.4,2.6,{rad:1.2,sh:.3}])},
 {id:'chocolate',name:'El Chocolate',sub:'Guanajuato, México',txt:'Serra alta, cactos e poeira do Rally do México',...WRC,...PISO.barro,...MANHA,seed:1979,len:3800,lamp:999,dens:.0032,rel:1.4,mnt:1.2,dm:.5,beira:'capimseco',casa:'casa',po:1.7,g1:[.27,.2,.09],g2:[.38,.3,.14],r1:[.4,.24,.13],r2:[.52,.35,.2],rt:[.24,.14,.07],puf:[.66,.48,.31],
  mata:flora([.3,'cardon',3.5,3.5,{rad:.4,sh:.12}],[.2,'agave',1.1,.9,{rad:0}],[.2,'acacia',3.6,2,{sway:.5,rad:.35,sh:.3}],[.18,'moitaseca',.8,.9,B],[.12,'pedra',1.2,2.4,{rad:1.2,sh:.3}])},
 /* ---- Inverno ---- */
 {id:'turini',name:'Col de Turini',sub:'Monte Carlo, França',txt:'Noite, gelo no asfalto e grampos',...FRIO,...PISO.gelo,...NOITE,seed:1911,len:3600,lamp:110,dens:.0045,rel:1.4,snow:.35,cerca:1,cercaS:'guardrail',casa:'chale',fog:[.012,.02,.042],
  raios:[28,28,28,38,38,38,55,55,80],mata:FRIO.mata},
 {id:'vargasen',name:"Colin's Crest",sub:'Vargåsen, Suécia',txt:'A lombada mais famosa da neve, dedicada a Colin McRae',...FRIO,...POR,seed:1950,len:3700,lamp:260,dens:.0036,rel:.8,mnt:.3,snow:.45,casa:'celeiro',vao:64,salto:1.3,raios:[55,55,80,80,125,125,125,180,180]},
 {id:'rovaniemi',name:'Rovaniemi',sub:'Lapônia, Finlândia',txt:'Círculo Polar Ártico, renas e aurora boreal',...FRIO,...PISO.geloN,...NOITE,seed:1966,len:3900,lamp:240,dens:.0038,rel:.45,mnt:.12,aur:1,snow:.3,gado:['rena'],head:4.2,sunC:[.13,.23,.38],raios:[55,80,80,125,125,180,260,260,260]},
 {id:'sestriere',name:'Sestriere',sub:'Piemonte, Itália',txt:'Alpes ao sol, acima da linha das árvores',...FRIO,sun:norm([.45,.5,.7]),sunC:[1.35,1.2,.98],amb:[.17,.23,.34],fog:[.34,.45,.62],sunF:[.18,.14,.09],zen:[.06,.17,.46],head:0,disc:1,seed:1950,len:3500,lamp:400,dens:.003,rel:1.5,mnt:1.7,snow:.12,dm:.35,casa:'chale',raios:[28,28,38,38,55,55,80,80,125]},
 {id:'porvenir',name:'Porvenir',sub:'Terra do Fogo, Chile',txt:'Inverno austral do Gran Premio de la Hermandad: vento e neve',...FRIO,sun:norm([.45,.3,.8]),sunC:[.62,.6,.62],amb:[.17,.24,.32],fog:[.2,.28,.35],sunF:[.24,.2,.16],zen:[.15,.22,.29],head:2.4,disc:0,seed:1974,len:3900,lamp:520,dens:.0085,rel:.35,mnt:.5,snow:1,dm:.25,gado:['ovelha'],cerca:-1,raios:[55,80,80,125,125,180,180,180,180],mata:flora([.25,'birch',4,3,{sway:1.6,rad:.35,sh:.04}],[.5,'bush',1,.9,{sway:.8}],[.25,'rock',1,1.6,{rad:1.2,sh:.3}])},
 /* ---- Dakar ---- */
 {id:'lagorosa',name:'Lago Rosa',sub:'Dakar, Senegal',txt:'A chegada clássica, na beira da água rosa',...DAK,...PISO.areia,...SOLFORTE,seed:1978,len:3400,lamp:999,dens:.0032,rel:.16,mnt:0,trp:1,dm:.45,beira:'capimseco',gado:['camelo'],agua:{lado:-1,d0:13,d1:32,y:-3,cor:[.62,.13,.2]},
  raios:[80,80,125,125,125,180,180,180,180],mata:flora([.3,'palma',7,4,{sway:1.4,rad:.35,sh:.08}],[.15,'acacia',4,2.5,{sway:.5,rad:.35,sh:.3}],[.55,'moitaseca',.8,.8,B])},
 {id:'tenere',name:'Ténéré',sub:'Agadez, Níger',txt:'O deserto onde a ideia do Dakar nasceu',...DAK,...PISO.duna,...SOLFORTE,seed:1977,len:4200,lamp:999,dens:.0034,rel:.5,mnt:0,duna:11,gado:['camelo'],r1:[.52,.34,.17],r2:[.63,.45,.25],rt:[.36,.22,.1],g1:[.5,.31,.14],g2:[.64,.43,.22],puf:[.78,.58,.36],trk:[.28,.17,.08],
  raios:[80,80,125,125,180,180,180,180,180],mata:flora([.7,'moitaseca',.6,.6,B],[.3,'pedra',.8,1,{rad:.9,sh:.3}])},
 {id:'uyuni',name:'Salar de Uyuni',sub:'Potosí, Bolívia',txt:'Maior deserto de sal do mundo, a 3.600 m de altitude',...DAK,...PISO.sal,...DIA,sunC:[1.35,1.28,1.15],amb:[.24,.29,.37],seed:2014,len:4600,lamp:999,dens:.0026,rel:.03,mnt:.5,dm:.07,poca:8,gado:['lhama'],casa:'tenda',
  raios:[125,125,180,180,180,180,180,180,180],mata:flora([.5,'cardon',3.5,3,{rad:.4,sh:.12}],[.5,'pedra',1,1.8,{rad:1.1,sh:.3}])},
 {id:'atacama',name:'Copiapó',sub:'Atacama, Chile',txt:'O deserto mais seco do mundo, entre dunas e serras nuas',...DAK,...PISO.pedra,...TARDE,sun:norm([.4,.28,.85]),seed:2009,len:4000,lamp:999,dens:.003,rel:1.6,mnt:1.6,duna:5,dm:.2,g1:[.36,.23,.14],g2:[.46,.31,.2],r1:[.44,.3,.19],r2:[.55,.39,.26],rt:[.28,.18,.11],puf:[.7,.52,.36],
  raios:[38,55,80,80,125,125,180,180,180],mata:flora([.85,'pedra',1,2.6,{rad:1.2,sh:.3}],[.15,'moitaseca',.5,.5,B])},
 {id:'alula',name:'AlUla',sub:'Medina, Arábia Saudita',txt:'Cânions e torres de arenito vermelho',...DAK,...PISO.areia,...TARDE,seed:2020,len:3900,lamp:999,dens:.0034,rel:.6,mnt:.9,duna:3,dm:.3,monte:['torre',95,26,34],gado:['camelo'],g1:[.46,.25,.13],g2:[.58,.35,.19],r1:[.5,.3,.16],r2:[.62,.41,.24],rt:[.33,.18,.09],puf:[.76,.52,.32],trk:[.25,.14,.07],
  mata:flora([.2,'palma',6,4,{sway:1.3,rad:.35,sh:.08}],[.45,'pedra',1.4,3,{rad:1.3,sh:.3}],[.35,'moitaseca',.7,.7,B])},
 {id:'rubalkhali',name:"Rub' al-Khali",sub:'Shubaytah, Arábia Saudita',txt:'O Quarto Vazio: mar de dunas ao amanhecer',...DAK,...PISO.duna,...MANHA,fog:[.5,.38,.3],seed:2025,len:4300,lamp:999,dens:.0036,rel:.6,mnt:0,duna:17,dm:.06,gado:['camelo'],r1:[.56,.31,.14],r2:[.67,.42,.21],rt:[.38,.19,.08],g1:[.54,.27,.11],g2:[.68,.39,.18],puf:[.8,.54,.31],trk:[.3,.15,.06],
  raios:[55,80,80,125,125,180,180,180,180],mata:flora([1,'moitaseca',.5,.5,B])},
 /* ---- Sertões ---- */
 {id:'jalapao',name:'Jalapão',sub:'Mateiros, TO',txt:'Areia dourada, chapadas e capim',...SER,...PISO.duna,...SOLFORTE,seed:1993,len:4000,lamp:999,dens:.0031,rel:.5,mnt:.4,dm:.45,beira:'capimseco',monte:['mesa',260,40,22],g1:[.3,.25,.08],g2:[.5,.34,.15],r1:[.55,.36,.17],r2:[.66,.47,.25],rt:[.38,.22,.1],puf:[.78,.58,.34],trk:[.28,.17,.08],
  raios:[55,80,80,125,125,180,180,180,180],mata:flora([.4,'torta',3.5,2.5,{sway:.5,rad:.35,sh:.2}],[.15,'palma',7,4,{sway:1.3,rad:.35,sh:.08}],[.1,'cupim',1,1,{rad:.6,sh:.35}],[.35,'moitaseca',.8,.8,B])},
 {id:'barreirinhas',name:'Barreirinhas',sub:'Lençóis Maranhenses, MA',txt:'Dunas brancas e lagoas azuis',...SER,...PISO.duna,...DIA,seed:2012,len:3600,lamp:999,dens:.003,rel:.15,mnt:0,dm:.14,duna:8,beira:null,casa:'quiosque',agua:{lado:1,d0:13,d1:28,y:-2.6,cor:[.02,.2,.23]},g1:[.56,.52,.43],g2:[.66,.62,.53],r1:[.5,.45,.35],r2:[.6,.55,.45],rt:[.36,.31,.23],puf:[.82,.77,.66],trk:[.28,.24,.17],
  raios:[55,80,80,125,125,125,180,180,180],mata:flora([.3,'palma',6,4,{sway:1.5,rad:.35,sh:.08}],[.7,'moita',.7,.7,B])},
 {id:'bacabal',name:'Bacabal',sub:'Mata dos Cocais, MA',txt:'Babaçuais e estrada molhada',...SER,...PISO.lama,...NUBLADO,seed:1212,len:3800,lamp:420,dens:.0052,rel:.35,mnt:.15,dm:1,poca:14,atoleiro:3,cerca:1,gado:['boi'],g1:[.07,.15,.03],g2:[.15,.2,.05],r1:[.29,.13,.06],r2:[.39,.2,.1],
  mata:flora([.62,'palma',9,6,{sway:1.3,rad:.35,sh:.08}],[.12,'mata',8,5,A],[.26,'moita',1,1,B])},
 {id:'veadeiros',name:'Chapada dos Veadeiros',sub:'Alto Paraíso, GO',txt:'Cerrado de altitude, paredões e ipês',...SER,...PISO.barro,...MANHA,seed:1740,len:3800,lamp:999,dens:.0032,rel:1.3,mnt:1,dm:.6,beira:'capimseco',monte:['mesa',300,46,26],poca:3,g1:[.2,.19,.06],g2:[.34,.28,.1],r1:[.42,.18,.09],r2:[.54,.29,.16],
  mata:flora([.45,'torta',4,3,{sway:.5,rad:.35,sh:.2}],[.15,'ipe',6,3,A],[.25,'moita',.9,.9,B],[.15,'pedra',1.3,2.4,{rad:1.2,sh:.3}])},
 {id:'serradamesa',name:'Serra da Mesa',sub:'Niquelândia, GO',txt:'Estradão na beira do lago, com poeira e pôr do sol',...SER,...PISO.barro,...TARDE,seed:1998,len:3900,lamp:520,dens:.0032,rel:.18,mnt:.8,dm:.5,head:.7,cerca:-1,gado:['boi'],beira:'capimseco',agua:{lado:1,d0:15,d1:34,y:-3.6,cor:[.03,.08,.1]},monte:['mesa',420,40,20],po:1.7,
  raios:[55,55,80,80,125,125,180,180,180],mata:flora([.5,'torta',4,3,{sway:.5,rad:.35,sh:.2}],[.15,'ipe',6,3,A],[.35,'moita',.9,.9,B])},
 /* ---- Brasil ---- */
 {id:'cacau',name:'Povoação',sub:'Linhares, ES',txt:'Estrada de barro sob o cacau, perto da foz do Rio Doce',...BR,...PISO.barro,...MANHA,seed:2901,len:3400,lamp:330,dens:.0045,rel:.45,mnt:.35,dm:1.25,disc:.6,poca:5,
  raios:[38,38,55,55,80,80,125,180,180],mata:[[.5,'cacau',3.2,1.6,{sway:.6,rad:.25,sh:.3}],[.78,'mata',11,7,A],[.9,'bana',3.2,1.6,{sway:1.5}],[1,'moita',1.1,.9,B]]},
 {id:'juparana',name:'Lagoa Juparanã',sub:'Linhares, ES',txt:'Beira da lagoa no fim da tarde, entre ipês',...BR,...PISO.barro,...TARDE,seed:777,len:3600,lamp:260,dens:.0034,rel:.16,mnt:.3,dm:.7,head:.8,poca:3,cerca:-1,
  agua:{lado:1,d0:13,d1:30,y:-3.4,cor:[.05,.075,.06]},mata:[[.4,'mata',8,6,A],[.62,'palma',8,5,{sway:1.4,rad:.35,sh:.08}],[.75,'ipe',7,4,A],[.95,'moita',1,1,B],[1,'pedra',1.2,1.4,{rad:1.2,sh:.3}]]},
 {id:'regencia',name:'Regência Augusta',sub:'Linhares, ES',txt:'Areia, coqueiros e mar na foz do Rio Doce',...BR,...PISO.areia,beira:'capimseco',...DIA,seed:1501,len:3200,lamp:420,dens:.0032,rel:.14,mnt:0,dm:.6,casa:'quiosque',
  raios:[55,55,80,80,80,125,125,180,180],agua:{lado:-1,d0:14,d1:34,y:-3,mar:1,cor:[.03,.13,.15]},mata:[[.45,'palma',8,5,{sway:1.6,rad:.35,sh:.08}],[.95,'moita',.9,.9,B],[1,'mata',5,3,A]]},
 {id:'sooretama',name:'Sooretama',sub:'Espírito Santo',txt:'Mata Atlântica fechada, de noite, com vaga-lumes',...BR,...PISO.barro,seed:4242,len:3500,lamp:170,dens:.0052,rel:.4,mnt:.3,dm:1.5,est:1,disc:.25,head:4,snow:.1,vaga:1,poca:6,
  sun:norm([-.5,.55,.65]),sunC:[.14,.2,.3],amb:[.018,.032,.05],fog:[.014,.028,.036],sunF:[.02,.035,.05],zen:[.006,.012,.032],mata:[[.72,'mata',12,9,A],[.8,'gigante',20,7,{sway:.5,rad:.9,sh:.1}],[.86,'palma',8,4,{sway:1,rad:.3,sh:.06}],[1,'moita',1.2,1.3,B]]},
 {id:'colatina',name:'Colatina',sub:'Espírito Santo',txt:'Cafezais e pontões de granito de manhã cedo',...BR,...PISO.barro,...MANHA,seed:3131,len:3700,lamp:360,dens:.0032,rel:1.15,mnt:1,dm:.5,fila:'cafe',monte:['pontao',420,70,45],
  mata:[[.35,'mata',8,5,A],[.6,'eucalipto',13,7,{sway:1.1,rad:.35,sh:.06}],[.72,'bana',3,1.5,{sway:1.4}],[.92,'moita',1,.9,B],[1,'pedra',1.4,2,{rad:1.2,sh:.3}]]},
 {id:'pedraazul',name:'Pedra Azul',sub:'Domingos Martins, ES',txt:'Serra fria, araucárias e curvas fechadas',...BR,...PISO.barro,seed:1822,len:3500,lamp:240,dens:.0046,rel:1.35,mnt:1.3,dm:1,disc:.5,head:1.2,monte:['pontao',300,70,45],poca:4,gr:1.15,
  raios:[28,28,38,38,55,55,80,80,125],sun:norm([-.4,.24,.9]),sunC:[1.7,1.15,.85],amb:[.2,.25,.33],fog:[.38,.41,.47],sunF:[.35,.2,.13],zen:[.15,.22,.38],mata:[[.42,'araucaria',11,7,{sway:.5,rad:.45,sh:.1}],[.66,'eucalipto',13,7,{sway:1.1,rad:.35,sh:.06}],[.82,'mata',7,5,A],[.95,'moita',1,1,B],[1,'pedra',1.5,2.2,{rad:1.2,sh:.3}]]},
 {id:'canastra',name:'Serra da Canastra',sub:'São Roque de Minas, MG',txt:'Chapadão de cerrado, gado e retas longas',...BR,...PISO.barro,...DIA,seed:690,len:3900,lamp:500,dens:.003,rel:1.3,mnt:1.2,dm:.42,cerca:1,g1:[.2,.17,.05],g2:[.33,.25,.085],gado:['boi'],beira:'capimseco',
  raios:[38,55,55,80,80,125,125,180,180],mata:[[.4,'torta',4,3,{sway:.5,rad:.35,sh:.2}],[.52,'cupim',1,1.1,{rad:.6,sh:.35}],[.6,'ipe',6,3,A],[.9,'moita',.9,.9,B],[1,'pedra',1.2,2,{rad:1.2,sh:.3}]]},
 {id:'transamazonica',name:'Transamazônica',sub:'BR-230, PA',txt:'Lama, chuva e atoleiros no meio da floresta',...BR,...PISO.lama,...CHUVA,seed:230,len:4200,lamp:480,dens:.0075,rel:.7,mnt:.2,dm:1.45,disc:0,head:1.6,snow:.9,chuva:1,poca:16,atoleiro:5,caminhao:1,
  raios:[55,55,80,80,125,125,180,180,180],mata:[[.62,'mata',12,10,A],[.76,'gigante',22,9,{sway:.5,rad:.9,sh:.1}],[.86,'palma',8,5,{sway:1.2,rad:.3,sh:.06}],[.9,'morta',7,6,{rad:.35}],[1,'moita',1.3,1.4,B]]},
 {id:'sertao',name:'Chapada do Araripe',sub:'Ceará',txt:'Caatinga, poeira e sol baixo',...BR,...PISO.barro,...TARDE,seed:1938,len:3800,lamp:450,dens:.0036,rel:.8,mnt:.7,dm:.6,head:.6,gado:['boi'],beira:'capimseco',cerca:-1,po:1.8,g1:[.33,.2,.1],g2:[.43,.29,.15],r1:[.5,.27,.13],r2:[.6,.36,.19],puf:[.72,.46,.27],
  raios:[38,38,55,80,80,125,125,180,180],mata:[[.42,'seca',2.6,2.2,{sway:.3,rad:.25,sh:.12}],[.68,'mandacaru',3,2.6,{rad:.35,sh:.12}],[.9,'moitaseca',.8,.9,B],[1,'pedra',1.3,2.2,{rad:1.2,sh:.3}]]}
];
const GRUPOS=[...new Set(STAGES.map(s=>s.grupo))];
