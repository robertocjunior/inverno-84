'use strict';
/* ---------- Carro ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const WHT='#e9e6dd',RED='#cf2c20',DRK='#171a1f',GLS='#10161d';
/* S: seções da carroceria [z, y base, y vinco, y topo, x base, x vinco, x topo], da traseira para a frente
   P: perfil da cabine [z, y] da base do vidro traseiro à base do para-brisa (as pontas assentam na carroceria); cw: [x base, x teto]; rg: trecho do perfil com o vidro traseiro
   w: rodas [x, z frente, z trás]; arch: para-lama [saliência, raio]; round: faróis redondos [x, y, z, raio]; tl: lanterna [x0, x1, y0, y1, z]; lift: altura extra; nose: 1 frente na cor do carro, 2 para-choques também; wr: raio da roda; dy: desloca o número; vent: tomada de ar lateral; bulge: entrada de ar no capô; of: quanto sente lama e fora de pista; camera, olho, raio: distância da câmera, altura do motorista e colisão
   ac aceleração, vm velocidade máxima (m/s), gr aderência lateral, sl aderência perdida ao acelerar em curva, tw giro, al alinhamento, bk freio, hz tom do motor
   o: pintura original */
const CARS=[
 {id:'lince',name:'Hatch 84',sub:'O clássico do jogo: equilibrado em tudo',ac:11.5,vm:47,gr:3.1,sl:1.1,tw:1.75,al:1.9,bk:15,hz:1,
  S:[[-2.02,.36,.6,.84,.78,.83,.77],[-1.88,.27,.6,.94,.84,.88,.82],[-.9,.23,.6,.95,.86,.9,.84],[.75,.23,.6,.91,.86,.9,.83],[1.72,.27,.57,.79,.84,.88,.78],[2.02,.33,.54,.68,.78,.83,.74]],
  P:[[-1.82],[-1.42,1.41],[-.05,1.41],[.78]],cw:[.8,.61],w:[.8,1.28,-1.2],lamps:2,wing:'teto',scoop:1,o:{a:WHT,b:RED,c:'#1f4f78',rim:'#e2ddd0',st:'duo',n:7}},
 {id:'quattro',name:'Audi Quattro',sub:'Rally anos 80. Tração 4x4: sai forte da curva, demora a virar',ac:13,vm:49.5,gr:3.3,sl:.55,tw:1.7,al:2.1,bk:14.5,hz:.94,
  S:[[-2.15,.36,.62,.9,.8,.86,.81],[-2,.27,.62,.97,.87,.9,.85],[-.9,.23,.6,.96,.87,.9,.85],[.7,.23,.6,.93,.87,.9,.85],[1.95,.27,.58,.86,.86,.89,.83],[2.15,.33,.56,.8,.82,.86,.8]],
  P:[[-1.85],[-1,1.37],[-.1,1.37],[.72]],cw:[.8,.63],w:[.84,1.36,-1.24],lamps:2,wing:'tampa',arch:[.07,.47],o:{a:'#ece9e0',b:'#f0c020',c:'#6b3324',rim:'#ece9e0',st:'tras',n:2}},
 {id:'dakar',nose:2,name:'Porsche 911 Dakar',sub:'Alto, motor atrás: rápido, mas a traseira manda',ac:13.4,vm:50.5,gr:2.8,sl:.95,tw:1.8,al:1.5,bk:16.5,hz:1.12,lift:.1,
  S:[[-2.1,.4,.6,.72,.72,.82,.74],[-1.85,.28,.62,.88,.84,.91,.8],[-1.1,.23,.6,.95,.86,.92,.82],[.7,.23,.58,.88,.83,.87,.8],[1.6,.25,.54,.74,.82,.87,.7],[2.1,.31,.47,.57,.68,.75,.6]],
  P:[[-1.9],[-1.1,1.19],[-.45,1.35],[.05,1.34],[.85]],rg:1,cw:[.76,.56],w:[.83,1.27,-1.2],wing:'tampa',arch:[.06,.48],round:[[.63,.69,1.86,.125]],tl:[0,.76,.6,.68],rack:'farois',o:{a:'#e9e9e6',b:'#23479a',c:'#c9302a',rim:'#e9e9e6',st:'duo',n:9}},
 {id:'p206',nose:2,name:'Peugeot 206 Rally',sub:'Curto e grudado: entra em qualquer curva',ac:12.8,vm:48,gr:3.6,sl:.8,tw:1.9,al:2,bk:16.5,hz:1.1,
  S:[[-1.92,.36,.62,.88,.76,.83,.76],[-1.78,.27,.62,.97,.84,.88,.81],[-.8,.23,.6,.97,.84,.87,.81],[.75,.23,.6,.93,.84,.87,.8],[1.45,.27,.56,.8,.84,.88,.76],[1.92,.32,.48,.58,.7,.77,.64]],
  P:[[-1.75],[-1.4,1.37],[-.75,1.44],[-.05,1.42],[.98]],cw:[.77,.6],w:[.82,1.24,-1.2],eyes:1,wing:'teto',scoop:1,arch:[.07,.47],tl:[.62,.8,.64,.88],o:{a:'#c4242c',b:'#c9ced4',c:'#eef0f2',rim:'#d8dbe0',st:'tras',n:1}},
 {id:'delta',name:'Lancia Delta Integrale',sub:'Rei dos ralis: 4x4 curto que faz tudo bem',ac:13,vm:48.5,gr:3.45,sl:.65,tw:1.75,al:2,bk:15.5,hz:1.04,
  S:[[-1.95,.36,.62,.88,.78,.84,.78],[-1.86,.27,.62,.95,.83,.87,.81],[-.9,.23,.6,.95,.84,.87,.81],[.72,.23,.6,.93,.84,.87,.81],[1.78,.27,.58,.86,.83,.86,.8],[1.95,.33,.56,.8,.8,.84,.78]],
  P:[[-1.84],[-1.52,1.38],[-.15,1.38],[.75]],cw:[.78,.63],w:[.83,1.26,-1.22],wing:'teto',arch:[.08,.47],round:[[.65,.69,1.97,.1],[.42,.69,1.97,.085]],o:{a:'#eceae4',b:'#c22a2a',c:'#1c3f86',rim:'#eceae4',st:'tri',n:6}},
 {id:'stratos',name:'Lancia Stratos',sub:'Cunha de motor central: vira num piscar e não perdoa',ac:13.3,vm:49.5,gr:2.95,sl:1.1,tw:2.05,al:1.55,bk:16,hz:1.2,wr:.3,dy:-.12,
  S:[[-1.7,.4,.64,.86,.8,.86,.8],[-1.6,.27,.62,.9,.86,.9,.84],[-.8,.22,.56,.84,.82,.87,.8],[.6,.22,.52,.74,.8,.86,.76],[1.4,.24,.46,.62,.82,.87,.7],[1.85,.28,.36,.44,.72,.78,.62]],
  P:[[-1.35],[-.6,1.12],[-.1,1.12],[.75]],cw:[.72,.54],w:[.83,1.08,-1.08],lamps:2,wing:'teto',arch:[.06,.42],o:{a:'#f0f0ec',b:'#1c7a42',c:'#cf2a26',rim:'#e6c23a',st:'duo',n:1}},
 {id:'escort',name:'Ford Escort Mk2',sub:'Tração traseira das antigas: anda mais de lado que de frente',ac:12,vm:48,gr:2.8,sl:1.15,tw:1.95,al:1.75,bk:14.5,hz:1.06,
  S:[[-1.98,.36,.6,.88,.72,.78,.74],[-1.88,.27,.6,.93,.76,.8,.77],[-.9,.24,.6,.93,.77,.8,.76],[.7,.24,.6,.9,.77,.8,.76],[1.85,.27,.57,.83,.76,.79,.74],[2,.33,.55,.78,.73,.77,.72]],
  P:[[-1.42],[-1,1.37],[-.2,1.37],[.55]],cw:[.73,.6],w:[.78,1.26,-1.2],wing:'tampa',arch:[.1,.46],round:[[.62,.67,2.02,.1]],o:{a:'#efefe9',b:'#1d3f93',c:'#c9202a',rim:'#d9a441',st:'tri',n:5}},
 {id:'t16',name:'Peugeot 205 T16',sub:'Grupo B: motor atrás, 4x4 e coragem',ac:14,vm:50,gr:3.2,sl:.75,tw:1.85,al:1.85,bk:16,hz:1.1,
  S:[[-1.88,.36,.62,.88,.8,.86,.78],[-1.76,.27,.62,.95,.86,.91,.82],[-.9,.23,.6,.95,.84,.88,.8],[.75,.23,.6,.91,.8,.84,.78],[1.6,.27,.57,.8,.8,.84,.75],[1.9,.33,.54,.7,.74,.79,.71]],
  P:[[-1.72],[-1.32,1.34],[-.1,1.36],[.85]],cw:[.77,.6],w:[.82,1.24,-1.22],lamps:2,wing:'teto',scoop:1,vent:1,arch:[.06,.47],o:{a:'#dcdedd',b:'#cf2a26',c:'#23479a',rim:'#e9e9e6',st:'tri',n:2}},
 {id:'r5',name:'Renault 5 Turbo',sub:'Baixinho, largo atrás e muito nervoso',ac:12.7,vm:47,gr:2.9,sl:1.15,tw:2.1,al:1.6,bk:15.5,hz:1.16,
  S:[[-1.8,.36,.6,.86,.82,.9,.78],[-1.7,.27,.6,.93,.87,.93,.79],[-.85,.23,.6,.93,.8,.85,.77],[.75,.23,.6,.9,.77,.81,.75],[1.55,.27,.57,.8,.78,.82,.73],[1.83,.33,.54,.7,.72,.77,.69]],
  P:[[-1.66],[-1.3,1.31],[-.1,1.33],[.85]],cw:[.74,.58],w:[.83,1.2,-1.2],lamps:2,wing:'teto',vent:1,arch:[.05,.46],tl:[.62,.78,.6,.86],o:{a:'#2153a8',b:'#cf2a26',c:'#f0f0ec',rim:'#f0f0ec',st:'duo',n:9}},
 {id:'impreza',name:'Subaru Impreza 555',sub:'Azul e dourado, ronco de boxer: confiança total',ac:13.2,vm:49,gr:3.4,sl:.65,tw:1.7,al:2,bk:15.5,hz:.8,nose:2,
  S:[[-2.1,.36,.62,.88,.78,.84,.78],[-1.95,.27,.62,.97,.84,.88,.82],[-.9,.23,.6,.96,.84,.88,.82],[.75,.23,.6,.92,.84,.88,.81],[1.7,.27,.56,.8,.84,.87,.77],[2.1,.32,.5,.64,.74,.8,.68]],
  P:[[-1.6],[-1,1.38],[-.12,1.4],[.88]],cw:[.78,.62],w:[.82,1.3,-1.24],eyes:1,wing:'asa',scoop:1,bulge:1,arch:[.05,.46],o:{a:'#1746a6',b:'#f2d21f',c:'#f2d21f',rim:'#d8a93a',st:'tri',n:5}},
 {id:'evo',name:'Mitsubishi Lancer Evo',sub:'Turbo e eletrônica: o mais grudado dos sedãs',ac:13.4,vm:49,gr:3.55,sl:.7,tw:1.75,al:2.05,bk:16.5,hz:.96,nose:2,
  S:[[-2.12,.36,.62,.9,.8,.85,.8],[-2,.27,.62,.99,.84,.88,.83],[-.9,.23,.6,.97,.85,.88,.83],[.75,.23,.6,.94,.85,.88,.82],[1.85,.27,.57,.84,.84,.88,.79],[2.12,.31,.52,.74,.78,.84,.74]],
  P:[[-1.62],[-1.08,1.41],[-.15,1.41],[.84]],cw:[.79,.64],w:[.83,1.32,-1.26],wing:'asa',scoop:1,bulge:1,arch:[.06,.46],o:{a:'#d3221d',b:'#f0f0ec',c:'#2a2d33',rim:'#f0f0ec',st:'duo',n:3}},
 {id:'mini',name:'Mini Cooper S',sub:'Pequeno gigante de Monte Carlo: pouca força, muita curva',ac:11,vm:44.5,gr:3.65,sl:.95,tw:2.15,al:2,bk:15.5,hz:1.25,nose:1,wr:.27,dy:-.06,
  S:[[-1.5,.36,.56,.8,.62,.68,.62],[-1.42,.28,.56,.88,.67,.71,.66],[-.7,.24,.56,.89,.68,.72,.67],[.7,.24,.56,.87,.68,.72,.66],[1.3,.28,.55,.84,.66,.7,.62],[1.52,.34,.52,.74,.6,.66,.56]],
  P:[[-1.4],[-1.12,1.3],[-.1,1.34],[.66]],cw:[.64,.55],w:[.64,1.02,-1],arch:[.05,.37],round:[[.49,.7,1.56,.1]],tl:[.5,.61,.54,.74],o:{a:'#c4201f',b:'#f2f0e8',c:'#f2f0e8',rim:'#d5d8da',st:'teto',n:7}},
 {id:'celica',name:'Toyota Celica GT-Four',sub:'Campeão dos anos 90: pesado, firme e muito rápido',ac:13.3,vm:49.5,gr:3.35,sl:.65,tw:1.65,al:2.05,bk:15.5,hz:.98,nose:2,
  S:[[-2.12,.36,.62,.88,.78,.85,.79],[-1.98,.27,.62,.95,.85,.9,.83],[-.9,.23,.6,.95,.86,.9,.83],[.75,.23,.58,.89,.85,.89,.82],[1.7,.27,.54,.76,.84,.88,.76],[2.12,.32,.48,.6,.72,.8,.64]],
  P:[[-1.8],[-.95,1.29],[-.2,1.32],[.82]],cw:[.78,.6],w:[.83,1.3,-1.24],eyes:1,wing:'tampa',scoop:1,bulge:1,arch:[.05,.46],o:{a:'#f0f0ec',b:'#1f8a4c',c:'#d3221d',rim:'#f0f0ec',st:'tras',n:1}},
 {id:'xsara',name:'Citroën Xsara WRC',sub:'O carro de Loeb: entra, aponta e sai',ac:13.5,vm:49,gr:3.65,sl:.7,tw:1.8,al:2.1,bk:16.5,hz:1.02,nose:2,
  S:[[-2.02,.36,.62,.9,.78,.85,.78],[-1.88,.27,.62,.97,.87,.92,.83],[-.9,.23,.6,.96,.86,.9,.82],[.75,.23,.6,.91,.86,.9,.81],[1.65,.27,.56,.78,.87,.92,.76],[2.05,.31,.48,.6,.74,.82,.66]],
  P:[[-1.82],[-1.3,1.33],[-.3,1.4],[.95]],cw:[.78,.6],w:[.85,1.3,-1.25],eyes:1,wing:'teto',scoop:1,arch:[.07,.47],tl:[.58,.8,.64,.84],o:{a:'#cf1f26',b:'#f0f0ec',c:'#1b1d22',rim:'#d8dbe0',st:'teto',n:1}},
 {id:'a110',name:'Alpine A110',sub:'Leve e baixa, venceu o primeiro mundial. Traseira viva',ac:12.3,vm:48,gr:3.05,sl:1.05,tw:2.1,al:1.65,bk:15.5,hz:1.18,nose:2,wr:.29,dy:-.13,
  S:[[-1.88,.36,.54,.7,.66,.74,.66],[-1.75,.26,.54,.77,.72,.78,.69],[-.85,.22,.53,.8,.74,.79,.7],[.6,.22,.52,.74,.74,.78,.7],[1.45,.25,.48,.65,.72,.76,.62],[1.92,.3,.42,.5,.54,.62,.46]],
  P:[[-1.65],[-.75,1.07],[-.1,1.1],[.62]],cw:[.68,.52],w:[.74,1.14,-1.08],arch:[.04,.39],round:[[.5,.57,1.82,.1],[.25,.52,1.93,.08]],tl:[.45,.68,.55,.65],o:{a:'#1f5cae',b:'#f0f0ec',c:'#f0f0ec',rim:'#d5d8da',st:'liso',n:8}},
 {id:'rs200',name:'Ford RS200',sub:'Grupo B sem freio de juízo: empurra até assustar',ac:14.2,vm:50,gr:3.05,sl:.85,tw:1.9,al:1.75,bk:16,hz:1.08,nose:2,dy:-.03,
  S:[[-1.98,.38,.62,.88,.78,.85,.76],[-1.85,.27,.62,.95,.86,.91,.8],[-.9,.23,.6,.93,.85,.89,.79],[.7,.23,.57,.84,.84,.88,.78],[1.55,.26,.53,.72,.84,.88,.72],[1.98,.31,.46,.56,.72,.79,.62]],
  P:[[-1.75],[-.75,1.28],[-.05,1.3],[.92]],cw:[.75,.57],w:[.84,1.26,-1.24],lamps:2,wing:'tampa',scoop:1,vent:1,arch:[.06,.47],round:[[.6,.6,1.93,.1]],o:{a:'#f0f0ec',b:'#1d49b8',c:'#1d49b8',rim:'#f0f0ec',st:'duo',n:6}},
 {id:'band',name:'Toyota Bandeirante',sub:'Diesel e feixe de mola: lento, mas chega',ac:10.4,vm:41,gr:3,sl:.55,tw:1.55,al:1.9,bk:13,hz:.55,of:.28,lift:.27,wr:.43,
  S:[[-2,.36,.68,1,.78,.82,.8],[-1.94,.3,.68,1.02,.8,.83,.81],[-.9,.28,.66,1.02,.81,.84,.81],[.45,.28,.66,1.02,.81,.84,.81],[1.72,.3,.66,1,.72,.75,.7],[1.84,.38,.64,.97,.7,.73,.68]],
  P:[[-1.95],[-1.9,1.62],[.12,1.64],[.38]],cw:[.79,.72],w:[.79,1.24,-1.22],arch:[.14,.54],round:[[.48,.78,1.88,.11]],rack:'bagageiro',estepe:1,tl:[.66,.78,.66,.84],o:{a:'#3f7f86',b:'#ece7d8',c:'#ece7d8',rim:'#ece7d8',st:'teto',n:3}},
 {id:'willys',name:'Jeep Willys',sub:'Curto, leve e valente: sobe até em parede molhada',ac:10.8,vm:41.5,gr:2.95,sl:.75,tw:2,al:1.7,bk:13,hz:.62,of:.3,lift:.24,wr:.4,
  S:[[-1.52,.36,.64,.92,.68,.71,.69],[-1.46,.3,.64,.93,.7,.72,.7],[-.7,.28,.62,.93,.7,.72,.7],[.4,.28,.62,.93,.68,.7,.68],[1.42,.3,.62,.91,.56,.58,.54],[1.55,.38,.6,.88,.54,.56,.52]],
  P:[[-1.48],[-1.36,1.5],[.2,1.52],[.42]],cw:[.68,.62],w:[.68,1.08,-1.05],arch:[.16,.5],round:[[.36,.74,1.58,.1]],estepe:1,tl:[.55,.67,.6,.72],capota:'#8a7c58',o:{a:'#5b6b3c',b:'#e9e4d2',c:'#e9e4d2',rim:'#d8cfae',st:'liso',n:5}},
 {id:'t4',name:'Troller T4',sub:'O jipe brasileiro do Dakar: não liga para lama nem buraco',ac:11.8,vm:44.5,gr:3.05,sl:.7,tw:1.7,al:1.8,bk:14,hz:.72,of:.4,lift:.24,wr:.43,
  S:[[-1.86,.34,.68,1,.8,.86,.82],[-1.78,.28,.68,1.03,.84,.88,.84],[-.9,.26,.66,1.02,.85,.88,.84],[.6,.26,.66,1,.85,.88,.84],[1.66,.28,.64,.95,.83,.86,.79],[1.84,.36,.6,.9,.79,.83,.75]],
  P:[[-1.78],[-1.7,1.55],[.1,1.56],[.56]],cw:[.79,.7],w:[.84,1.2,-1.18],arch:[.1,.55],round:[[.58,.74,1.87,.12]],rack:'farois',estepe:1,tl:[.66,.8,.7,.92],o:{a:'#e5b821',b:'#22252b',c:'#22252b',rim:'#2f3238',st:'tri',n:4}},
 {id:'l200',name:'Mitsubishi L200 Sertões',sub:'Picape do Rally dos Sertões: longa, forte e estável',ac:12.4,vm:46.5,gr:3.1,sl:.75,tw:1.5,al:2.1,bk:14.5,hz:.68,of:.45,lift:.2,wr:.41,nose:1,
  S:[[-2.45,.38,.68,.98,.8,.86,.82],[-2.35,.3,.68,1,.84,.88,.84],[-1,.27,.66,1,.85,.88,.84],[.95,.27,.64,.97,.85,.88,.83],[1.95,.29,.62,.88,.84,.88,.78],[2.3,.35,.56,.76,.76,.82,.7]],
  P:[[-.98],[-.72,1.5],[.3,1.52],[1.08]],cw:[.79,.64],w:[.86,1.48,-1.5],eyes:1,arch:[.1,.53],cacamba:1,scoop:1,bulge:1,tl:[.68,.82,.68,.94],o:{a:'#d3221d',b:'#f0f0ec',c:'#22252b',rim:'#2f3238',st:'duo',n:2}},
 {id:'hilux',name:'Toyota Hilux',sub:'Protótipo de ponta do Sertões: forte, largo e plantado',ac:13,vm:48,gr:3.15,sl:.75,tw:1.55,al:2.1,bk:15.5,hz:.78,of:.48,lift:.22,wr:.43,nose:2,
  S:[[-2.25,.4,.7,.98,.82,.9,.84],[-2.15,.3,.7,1.02,.88,.94,.87],[-1,.27,.66,1,.88,.92,.86],[.95,.27,.64,.97,.88,.92,.85],[1.85,.3,.62,.87,.88,.94,.8],[2.2,.4,.56,.74,.76,.84,.7]],
  P:[[-1.05],[-.5,1.44],[.35,1.47],[1.1]],cw:[.81,.62],w:[.9,1.46,-1.42],eyes:1,arch:[.1,.55],cacamba:1,scoop:1,vent:1,tl:[.7,.86,.7,.94],o:{a:'#f0f0ec',b:'#d3221d',c:'#17181c',rim:'#2a2d33',st:'duo',n:1}},
 {id:'ranger',name:'Ford Ranger',sub:'Picape V8: barulho de sobra e reta curta demais',ac:13.3,vm:48.5,gr:2.95,sl:.95,tw:1.55,al:1.9,bk:15,hz:.6,of:.5,lift:.2,wr:.42,nose:1,
  S:[[-2.4,.38,.68,1,.8,.87,.83],[-2.3,.3,.68,1.03,.85,.9,.85],[-1,.27,.66,1.02,.86,.89,.85],[.95,.27,.66,1.01,.86,.89,.85],[1.95,.29,.64,.96,.85,.89,.81],[2.25,.36,.6,.88,.8,.85,.76]],
  P:[[-.95],[-.72,1.5],[.3,1.5],[1]],cw:[.8,.65],w:[.87,1.46,-1.46],arch:[.1,.54],cacamba:1,bulge:1,tl:[.7,.84,.68,.96],o:{a:'#1d49b8',b:'#f0f0ec',c:'#f0f0ec',rim:'#d8dbe0',st:'tri',n:6}},
 {id:'pajero',name:'Mitsubishi Pajero',sub:'Veterano de Dakar e Sertões: firme em qualquer buraco',ac:12.3,vm:46.5,gr:3.2,sl:.65,tw:1.65,al:2,bk:15,hz:.74,of:.4,lift:.21,wr:.42,nose:1,
  S:[[-2,.36,.68,1,.82,.88,.83],[-1.92,.3,.68,1.03,.86,.9,.85],[-.9,.27,.66,1.02,.87,.9,.85],[.75,.27,.66,1,.87,.9,.85],[1.72,.29,.64,.94,.86,.9,.8],[1.98,.36,.58,.84,.8,.85,.74]],
  P:[[-1.93],[-1.78,1.5],[0,1.53],[.72]],cw:[.81,.67],w:[.87,1.3,-1.24],eyes:1,arch:[.09,.54],estepe:1,rack:'farois',tl:[.7,.84,.66,.94],o:{a:'#c9ced4',b:'#d3221d',c:'#22252b',rim:'#2f3238',st:'duo',n:7}},
 {id:'x3',name:'Can-Am Maverick X3',sub:'UTV: gaiola, suspensão longa e quase nenhum peso',ac:13.6,vm:43.5,gr:3.1,sl:.9,tw:2.15,al:1.75,bk:15,hz:1.35,of:.35,lift:.26,wr:.41,nose:2,gaiola:1,dy:-.16,
  S:[[-1.5,.42,.6,.76,.5,.56,.5],[-1.35,.34,.58,.84,.6,.66,.58],[-.7,.26,.5,.78,.68,.74,.68],[.45,.26,.5,.76,.68,.74,.66],[1.15,.3,.52,.74,.6,.68,.54],[1.66,.36,.46,.52,.36,.44,.32]],
  P:[[-1.15],[-.75,1.42],[.05,1.45],[.72]],cw:[.68,.56],w:[.84,1.2,-1.2],eyes:1,arch:[.08,.53],tl:[.34,.5,.6,.68],o:{a:'#f0bd25',b:'#17181c',c:'#17181c',rim:'#2a2d33',st:'tras',n:8}},
 {id:'atego',name:'Mercedes-Benz Atego',sub:'Caminhão de prova: demora a parar e não sente atoleiro',ac:10.6,vm:42.5,gr:2.85,sl:.5,tw:1.3,al:2.1,bk:11.5,hz:.42,of:.22,lift:.42,wr:.52,nose:1,camera:1.45,olho:1.75,raio:1.2,bau:1,dy:.1,
  S:[[-2.75,.42,.66,.86,.94,.98,.98],[-2.65,.36,.66,.9,1,1.03,1.02],[-1,.34,.66,.9,1,1.03,1.02],[.7,.34,.66,.94,1,1.04,1.03],[2.1,.34,.7,1.12,1.01,1.05,1.03],[2.32,.38,.72,1.1,.96,1,.97]],
  P:[[.72],[.8,2.08],[2,2.1],[2.28]],cw:[1.02,.94],w:[1,1.52,-1.62],arch:[.07,.64],tl:[.72,.94,.6,.74],rack:'farois',o:{a:'#f0f0ec',b:'#1d49b8',c:'#f2c230',rim:'#d8dbe0',st:'duo',n:5}}
];
const CLASSES=[['Clássicos','lince mini escort a110 stratos'],['Anos 80 e 90','quattro t16 r5 rs200 delta celica'],['WRC','impreza evo p206 xsara'],['Dakar e Sertões','dakar pajero hilux ranger l200 t4 x3 atego'],['Jipes','willys band']].map(([n,l])=>[n,l.split(' ').map(i=>CARS.find(c=>c.id===i))]);
/* a cor principal, b secundária, c detalhe, n número; st estilo da pintura. Original usa a pintura do carro */
const TEAMS=[
 {id:'original',name:'Original'},
 {id:'martini',name:'Martini Racing',n:6,a:'#eceae4',b:'#c22a2a',c:'#1c3f86',rim:'#eceae4',st:'tri'},
 {id:'audi',name:'Audi Sport',n:2,a:'#ece9e0',b:'#f0c020',c:'#6b3324',rim:'#ece9e0',st:'tras'},
 {id:'alitalia',name:'Lancia Alitalia',n:1,a:'#f0f0ec',b:'#1c7a42',c:'#cf2a26',rim:'#e6c23a',st:'duo'},
 {id:'subaru',name:'Subaru 555',n:5,a:'#1746a6',b:'#f2d21f',c:'#f2d21f',rim:'#d8a93a',st:'tri'},
 {id:'castrol',name:'Toyota Castrol',n:7,a:'#f0f0ec',b:'#1f8a4c',c:'#d3221d',rim:'#f0f0ec',st:'tras'},
 {id:'peugeot',name:'Peugeot Total',n:2,a:'#c4242c',b:'#c9ced4',c:'#eef0f2',rim:'#d8dbe0',st:'tras'},
 {id:'citroen',name:'Citroën Total',n:1,a:'#cf1f26',b:'#f0f0ec',c:'#1b1d22',rim:'#d8dbe0',st:'teto'},
 {id:'ford',name:'Ford M-Sport',n:3,a:'#1d49b8',b:'#f0f0ec',c:'#f0f0ec',rim:'#e9e9e6',st:'xadrez'},
 {id:'vw',name:'VW Motorsport',n:1,a:'#f0f0ec',b:'#12316f',c:'#3a9bd8',rim:'#2a2d33',st:'duo'},
 {id:'hyundai',name:'Hyundai WRT',n:4,a:'#7fb9d8',b:'#1c2c54',c:'#e0452c',rim:'#e0702c',st:'tras'},
 {id:'gazoo',name:'Toyota Gazoo',n:8,a:'#f0f0ec',b:'#d3221d',c:'#17181c',rim:'#2a2d33',st:'capo'}
],paint=(m,e)=>e.a?e:m.o;
const mesh=f=>{const v=[];const q=(a,b,c,d,col,m=0)=>{const k=hex(col);for(const p of[a,b,c,a,c,d])v.push(...p,...k,m)};f(q);const b=new Float32Array(v);const B=buf(b);
 return{n:b.length/7,v:vao(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,B);attr(0,3,7,0);attr(1,4,7,3)})}};
const box=(q,x0,x1,y0,y1,z0,z1,c,m)=>{const P=(x,y,z)=>[x?x1:x0,y?y1:y0,z?z1:z0];
 for(const f of[[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[0,0,0],[0,1,0],[0,1,1],[0,0,1]],[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],[[0,1,0],[1,1,0],[1,1,1],[0,1,1]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]])q(...f.map(a=>P(...a)),c,m)};
const SEG={1:'bc',2:'abged',6:'acdefg',3:'abgcd',4:'fgbc',5:'afgcd',7:'abc',8:'abcdefg',9:'abcdfg'};
const corte=(S,z)=>{let i=0;while(i<4&&S[i+1][0]<z)i++;const a=S[i],b=S[i+1],t=clamp((z-a[0])/(b[0]-a[0]),0,1);return a.map((v,k)=>mix(v,b[k],t))};
const carMesh=(M,E)=>mesh(q=>{
 const up=M.lift||0,S=M.S.map(e=>e.map((v,k)=>k>0&&k<4?v+up:v)),B=S[0],F=S[5],{a:A,b:D,c:N,st}=E,[wx,wf,wr]=M.w,W=M.wr||.335,dn=up+(M.dy||0);
 const cyl=(x,y,z0,z1,r,c)=>{for(let k=0;k<10;k++){const a=k*.6283,b=a+.6283,P=(t,z)=>[x+Math.cos(t)*r,y+Math.sin(t)*r,z];q(P(a,z0),P(b,z0),P(b,z1),P(a,z1),c);q([x,y,z1],P(a,z1),P(b,z1),[x,y,z1],WHT,2)}};
 const sx=(y,z)=>{const e=corte(S,z);return y<e[2]?mix(e[4],e[5],(y-e[1])/(e[2]-e[1])):mix(e[5],e[6],(y-e[2])/(e[3]-e[2]))};
 /* painel colado na lateral, dobrado no vinco */
 const pan=(s,z0,z1,y0,y1,c,o)=>{const m=corte(S,(z0+z1)/2)[2];if(y0<m-.001&&y1>m+.001){pan(s,z0,z1,y0,m,c,o);pan(s,z0,z1,m,y1,c,o);return}
  const P=(y,z)=>[s*(sx(y,z)+o),y,z];q(P(y0,z0),P(y0,z1),P(y1,z1),P(y1,z0),c)};
 for(let i=0;i<5;i++){const a=S[i],b=S[i+1],hi=st==='tras'&&i<2?D:A,lo=st==='duo'?D:hi;
  for(const s of[1,-1]){
   q([s*a[4],a[1],a[0]],[s*b[4],b[1],b[0]],[s*b[5],b[2],b[0]],[s*a[5],a[2],a[0]],lo);
   q([s*a[5],a[2],a[0]],[s*b[5],b[2],b[0]],[s*b[6],b[3],b[0]],[s*a[6],a[3],a[0]],hi);
   const band=(t0,t1,c)=>{const P=(e,t)=>[s*(mix(e[5],e[6],t)+.004),mix(e[2],e[3],t),e[0]];q(P(a,t0),P(b,t0),P(b,t1),P(a,t1),c)};
   if(st==='tri'){band(.05,.22,N);band(.32,.49,D);band(.59,.76,N)}else if(st==='capo')band(.05,.4,D);else if(st!=='xadrez'&&st!=='liso')band(.06,.24,N)}
  const hood=(x0,x1,c)=>q([x1,a[3]+.006,a[0]],[x1,b[3]+.006,b[0]],[x0,b[3]+.006,b[0]],[x0,a[3]+.006,a[0]],c);
  q([a[6],a[3],a[0]],[b[6],b[3],b[0]],[-b[6],b[3],b[0]],[-a[6],a[3],a[0]],st==='capo'&&i>2?D:hi);
  if(i>2){if(st==='duo')hood(-.3,.3,D);if(st==='xadrez'||st==='tras')hood(-.26,.26,N);if(st==='tri'){hood(-.34,-.12,N);hood(.12,.34,N)}}
  q([a[4],a[1],a[0]],[b[4],b[1],b[0]],[-b[4],b[1],b[0]],[-a[4],a[1],a[0]],DRK,4)}
 if(st==='xadrez')for(const s of[1,-1])for(let z=S[1][0],k=0;z<S[4][0]-.13;z+=.14,k++){const m=corte(S,z+.07)[2];pan(s,z,z+.14,k&1?m-.14:m-.27,k&1?m-.01:m-.14,N,.004)}
 for(const e of[B,F]){const r=e===B;q([-e[4],e[1],e[0]],[e[4],e[1],e[0]],[e[5],e[2],e[0]],[-e[5],e[2],e[0]],M.nose?A:DRK,4);q([-e[5],e[2],e[0]],[e[5],e[2],e[0]],[e[6],e[3],e[0]],[-e[6],e[3],e[0]],r?(st==='tras'?D:A):M.nose?A:DRK,r||M.nose?0:4)}
 if(M.nose)box(q,-.3,.3,F[2]-.06,F[2]-.01,F[0]-.02,F[0]+.13,DRK,4);
 const bc=M.nose>1?A:DRK;
 box(q,-B[5]-.03,B[5]+.03,B[1]-.02,B[2]-.1,B[0]-.1,B[0]+.07,bc,4);box(q,-F[5]-.03,F[5]+.03,F[1]-.03,F[2]-.07,F[0]-.07,F[0]+.11,bc,4);
 const Q=M.P.map(([z,y])=>[z,y==null?corte(S,z)[3]-.015:y+up]),qn=Q.length-1,[bw,tw]=M.cw,yt=Math.max(...Q.map(e=>e[1])),b1=Q[qn][0],y1=Q[qn][1],t0=Q[M.rg?2:1][0],t1=Q[qn-1][0];
 for(const s of[1,-1]){const X=(a,b)=>s>0?[a,b]:[-b,-a],l=F[2],h=F[3]-F[2];
  const L=M.tl;if(L)box(q,...X(L[0],L[1]),L[2]+up,L[3]+up,(L[4]??B[0])-.03,(L[4]??B[0])+.12,RED,1);else box(q,...X(B[5]-.37,B[5]-.06),B[2]+.02,B[2]+.18,B[0]-.025,B[0]+.02,RED,1);
  if(M.round)for(const[x,y,z,r]of M.round)cyl(s*x,y+up,z-.35,z,r,A);
  else if(M.eyes){const e=S[4],P=(x,t)=>[s*x*mix(e[6],F[6],t),mix(e[3],F[3],t)+.008,mix(e[0],F[0],t)];q(P(.62,.62),P(.99,.3),P(.99,1),P(.56,1),WHT,2);box(q,...X(F[6]*.56,F[6]*.98),F[3]-.07,F[3]+.004,F[0]-.02,F[0]+.012,WHT,2)}
  else box(q,...X(F[5]-.33,F[5]-.11),l+.02,l+Math.min(.18,h-.01),F[0]-.02,F[0]+.02,WHT,2);
  if(M.lamps){box(q,...X(.08,.3),l+.06,l+.26,F[0]-.12,F[0]+.07,WHT,2);box(q,...X(.33,.55),l+.08,l+.26,F[0]-.16,F[0]+.05,WHT,2)}
  box(q,...X(bw+.03,bw+.18),y1-.01,y1+.11,b1-.33,b1-.16,A);box(q,...X(wx-.12,wx+.1),.06,.36,wr-.52,wr-.49,D===A?N:D,4);
  for(const z of[wf,wr]){const x0=corte(S,z)[5],x=s*(x0+.008),cy=W+.015+up*.5,C=(t,r,x)=>[x,cy+Math.cos(t)*r,z+Math.sin(t)*r];for(let k=0;k<10;k++){const a=k*.628,b=a+.628;q([x,cy,z],C(a,W+.085,x),C(b,W+.085,x),[x,cy,z],'#0b0d10',4)}
   if(M.arch){const[o,r]=M.arch,xo=s*(x0+o),xi=s*(x0-.12);for(let k=0;k<8;k++){const a=-1.75+k*.4375,b=a+.4375;q(C(a,r,xi),C(b,r,xi),C(b,r,xo),C(a,r,xo),A);q(C(a,r-.09,xo),C(b,r-.09,xo),C(b,r,xo),C(a,r,xo),A)}}}
  /* porta e número */
  if(st==='duo')pan(s,-.42,.3,.4+up,.86+up,A,.008);
  if(E.n){pan(s,-.26,.14,.4+dn,.84+dn,DRK,.014);
   const z=u=>-.06-s*u;for(const g of SEG[E.n]){const[u0,u1,v0,v1]={a:[-.11,.11,.75,.8],b:[.055,.11,.62,.8],c:[.055,.11,.44,.62],d:[-.11,.11,.44,.49],e:[-.11,-.055,.44,.62],f:[-.11,-.055,.62,.8],g:[-.11,.11,.595,.645]}[g];const k=[z(u0),z(u1)].sort((a,b)=>a-b);pan(s,...k,v0+dn,v1+dn,WHT,.022)}}
  if(M.vent)pan(s,-.78,-.5,.64,.86,DRK,.016)}
 /* cabine: laterais em colunas, vidros recuados do contorno */
 const yb=z=>mix(Q[0][1],y1,(z-Q[0][0])/(b1-Q[0][0])),cx=(z,y)=>mix(bw,tw,clamp((y-yb(z))/(yt-yb(z)),0,1)),H=z=>{let i=0;while(i<qn-1&&Q[i+1][0]<z)i++;const a=Q[i],b=Q[i+1];return mix(a[1],b[1],clamp((z-a[0])/(b[0]-a[0]),0,1))};
 if(!M.gaiola)for(const s of[1,-1]){const V=(z,y,o=0)=>[s*(cx(z,y)+o),y,z],sl=(z0,z1,lo,hi,o,c,m)=>q(V(z0,lo(z0),o),V(z1,lo(z1),o),V(z1,hi(z1),o),V(z0,hi(z0),o),c,m);
  for(let i=0;i<qn;i++)sl(Q[i][0],Q[i+1][0],yb,H,0,M.capota||A);
  const lo=z=>yb(z)+.06,hi=z=>Math.max(lo(z),H(z)-.075),zb=mix(t0,t1,.42),cut=[Q[0][0]+.12,...Q.slice(1,-1).map(e=>e[0]),b1-.1,zb-.04,zb+.04];
  for(let z=Q[0][0]+.1;z<b1-.1;z+=.08)cut.push(z);cut.sort((a,b)=>a-b);for(let i=0;i<cut.length-1;i++){const a=cut[i],b=cut[i+1],m=(a+b)/2;if(Math.abs(m-zb)<.04||b-a<.001)continue;sl(a,b,lo,hi,.006,GLS,3)}}
 if(!M.gaiola)for(let i=0;i<qn;i++){const a=Q[i],b=Q[i+1],gls=i===(M.rg||0)||i===qn-1,xa=i?cx(...a):bw,xb=i<qn-1?cx(...b):bw,rf=(st==='capo'||st==='teto')&&!gls?D:!gls&&M.capota||A;q([xa,a[1],a[0]],[xb,b[1],b[0]],[-xb,b[1],b[0]],[-xa,a[1],a[0]],rf);
  const dz=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dz,dy),on=(x0,x1,t0,t1,o,c,m)=>{const P=(x,t)=>[x*mix(xa,xb,t),mix(a[1],b[1],t)+dz/n*o,mix(a[0],b[0],t)-dy/n*o];q(P(x1,t0),P(x1,t1),P(x0,t1),P(x0,t0),c,m)};
  if(gls)on(-.9,.9,.1,.9,.012,GLS,3);else if(st==='duo')on(-.48,.48,0,1,.006,D);else if(st==='xadrez'||st==='tras')on(-.42,.42,0,1,.006,N);else if(st==='tri'){on(-.55,-.2,0,1,.006,N);on(.2,.55,0,1,.006,N)}}
 const top0=z=>corte(S,z)[3];
 const disco=(x,y,z,R,e)=>{for(let k=0;k<12;k++){const a=k*.5236,b=a+.5236,P=(t,r,z)=>[x+Math.cos(t)*r,y+Math.sin(t)*r,z];q(P(a,R,z-e),P(b,R,z-e),P(b,R,z+e),P(a,R,z+e),'#15171b',4);for(const s of[-e,e]){q(P(a,R,z+s),P(b,R,z+s),P(b,R*.6,z+s),P(a,R*.6,z+s),'#1d2025',4);q([x,y,z+s],P(a,R*.6,z+s),P(b,R*.6,z+s),[x,y,z+s],E.rim)}}};
 /* gaiola do UTV: tubos, teto, bancos e dupla de capacete */
 if(M.gaiola){const tubo=(a,b,c=DRK)=>{const e=.032;for(const[x,y,z]of[[e,0,0],[0,e,0],[0,0,e]])q([a[0]-x,a[1]-y,a[2]-z],[b[0]-x,b[1]-y,b[2]-z],[b[0]+x,b[1]+y,b[2]+z],[a[0]+x,a[1]+y,a[2]+z],c,4)},X=i=>i===0||i===qn?bw:tw,zm=(Q[1][0]+Q[2][0])/2-.05;
  for(const s of[1,-1]){for(let i=0;i<qn;i++)tubo([s*X(i),Q[i][1],Q[i][0]],[s*X(i+1),Q[i+1][1],Q[i+1][0]],D);tubo([s*bw,top0(zm),zm],[s*tw,yt,zm],D);tubo([s*bw,top0(-.9),-.9],[s*tw,Q[2][1],Q[2][0]],D);
   box(q,s*.3-.2,s*.3+.2,.5+up,.62+up,-.55,-.1,DRK,4);box(q,s*.3-.2,s*.3+.2,.6+up,1.16+up,-.68,-.55,DRK,4);box(q,s*.3-.19,s*.3+.19,.62+up,1.02+up,-.52,-.28,N===DRK?'#b5352a':A,4);box(q,s*.3-.13,s*.3+.13,1.04+up,1.3+up,-.52,-.24,s>0?WHT:D===A?N:A);box(q,s*.3-.1,s*.3+.1,1.12+up,1.22+up,-.245,-.23,GLS,3)}
  for(let i=1;i<qn;i++)tubo([-tw,Q[i][1],Q[i][0]],[tw,Q[i][1],Q[i][0]],D);box(q,-tw,tw,yt-.01,yt+.03,Q[1][0],Q[2][0]+.06,A);box(q,-.4,.4,yt+.03,yt+.13,Q[2][0]-.02,Q[2][0]+.06,WHT,2);disco(0,top0(-1.1)+.2,-1.2,W*.85,.1)}
 /* baú do caminhão */
 if(M.bau){const z0=B[0]+.05,z1=Q[0][0]-.1,y=S[1][3],X=1.06;box(q,-X,X,y+.02,y+1.02,z0,z1,A);box(q,-X-.01,X+.01,y+.3,y+.62,z0-.01,z1+.01,D);box(q,-X-.015,X+.015,y+.64,y+.7,z0-.015,z1+.015,N);box(q,-X+.05,X-.05,y+1.02,y+1.07,z0+.05,z1-.05,DRK,4);box(q,-.95,-.55,yt-.04,yt+.16,z1+.25,z1+.6,DRK,4)}
 if(M.scoop)box(q,-.16,.16,yt-.03,yt+.08,t1-.4,t1-.1,DRK,4);
 const u0=Q[1][0],v0=Q[1][1];
 if(M.wing==='teto')box(q,-tw-.03,tw+.03,v0-.01,v0+.05,u0-.32,u0+.06,D);
 if(M.wing==='tampa')box(q,-B[6],B[6],S[1][3]-.02,S[1][3]+.09,B[0]+.02,B[0]+.24,D);
 if(M.wing==='asa'){const y=S[1][3];box(q,-B[6]+.02,B[6]-.02,y+.24,y+.29,B[0]+.02,B[0]+.3,D);for(const x of[-B[6]+.06,B[6]-.12])box(q,x,x+.06,y-.03,y+.25,B[0]+.06,B[0]+.24,A)}
 if(M.bulge){const y=corte(S,1.25)[3];box(q,-.24,.24,y-.03,y+.07,1.0,1.32,A);box(q,-.2,.2,y,y+.05,1.3,1.33,DRK,4)}
 if(M.rack==='bagageiro'){const y=yt+.1;for(const x of[-.56,.52])box(q,x,x+.04,y,y+.05,Q[1][0]+.1,t1-.1,DRK,4);for(let z=Q[1][0]+.1;z<t1;z+=.4)box(q,-.56,.56,y,y+.03,z,z+.04,DRK,4);box(q,-.4,.1,y+.03,y+.27,Q[1][0]+.35,Q[1][0]+.95,'#6e5a35');box(q,.16,.42,y+.03,y+.33,Q[1][0]+.4,Q[1][0]+.62,'#b5352a');for(const x of[-.5,.46])box(q,x,x+.04,yt-.03,y,t1-.2,t1-.14,DRK,4)}
 if(M.estepe)disco(.12,B[2]+.3,B[0]-.13,W*.92,.11);
 if(M.cacamba){const z0=B[0]+.1,z1=Q[0][0]-.05,y=S[1][3]+.008;q([-.7,y,z0],[.7,y,z0],[.7,y,z1],[-.7,y,z1],'#101216',4);for(const s of[1,-1])box(q,s>0?.6:-.67,s>0?.67:-.6,y,y+.5,z1-.16,z1-.09,DRK,4);box(q,-.67,.67,y+.44,y+.51,z1-.16,z1-.09,DRK,4);for(const x of[-.5,-.2,.1,.4])box(q,x,x+.16,y+.5,y+.66,z1-.14,z1-.05,WHT,2);box(q,-.4,.4,y,y+.2,z0+.2,z0+.9,'#23262c',4)}
 if(M.rack==='farois'){for(const x of[-.44,-.21,.02,.25])box(q,x,x+.19,yt+.03,yt+.2,t1-.14,t1-.05,WHT,2);box(q,-.5,.5,yt-.02,yt+.03,t1-.2,t1-.06,DRK,4)}
 box(q,-.24,.24,B[2]+.01,B[2]+.13,B[0]-.04,B[0]+.01,'#c9c6bd',4);box(q,.42,.52,.22+up,.3+up,B[0]-.18,B[0]+.12,'#777777',4)});
const wheelMesh=(rim,W)=>mesh(q=>{for(let k=0;k<12;k++){const a=k*Math.PI/6,b=a+Math.PI/6,P=(x,t,r)=>[x,Math.cos(t)*r,Math.sin(t)*r];q(P(-.12,a,W),P(-.12,b,W),P(.12,b,W),P(.12,a,W),k&1?'#15171b':'#23262c',4);
 for(const s of[-.12,.12]){q(P(s,a,W),P(s,b,W),P(s,b,W*.66),P(s,a,W*.66),'#121418',4);q([s,0,0],P(s,a,W*.66),P(s,b,W*.66),[s,0,0],k%3?rim:'#30343a',4)}}});
/* escolha atual; as malhas são montadas na primeira vez que aparecem */
const pick=(L,k)=>L.find(e=>e.id===store.get(k))||L[0],meshes={};
let M=pick(CARS,'carro'),E=pick(TEAMS,'equipe'),car,wheel;
function setCar(m,e){M=m;E=e;store.set('carro',M.id);store.set('equipe',E.id);const p=paint(M,E);car=meshes[M.id+E.id]??=carMesh(M,p);const W=M.wr||.335;wheel=meshes[p.rim+W]??=wheelMesh(p.rim,W);
 /* câmera do cockpit logo à frente do para-brisa */
 const u=M.lift||0,[a,b]=M.P.slice(-2),y=corte(M.S,b[0])[3];const h=M.olho||Math.min(1.18,a[1]-.04);M.eh=h+u;M.eye=mix(b[0],a[0],(h-y)/(a[1]-y))+.2}
setCar(M,E);
/* recorde e fantasma por carro; o Lince mantém a chave antiga */
const recKey=(st,m=M)=>'melhor.'+st.id+(m===CARS[0]?'':'.'+m.id);
