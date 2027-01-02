'use strict';
/* ---------- Tutorial ----------
   Três módulos, cada um com o seu trecho, fora da lista de corridas. Algumas explicações são com o carro parado, antes de largar.
   Um passo termina quando a pessoa faz o que foi pedido e a fala acaba: fazer antes conta, mas não corta a frase.
   A voz fica em vozes/tutorial/<passo>.mp3; sem o áudio, fica o texto na tela. */
const RAIO={1:28,2:38,3:55,4:80,5:125,6:180};
/* r reta, c curva (lado, número, ângulo), s reta com salto, l reta com atoleiro */
function pistaAula(k,seed,traco){let s=PRE+10;const c=[],o={};for(const t of traco){const L=t[0]==='c'?Math.max(t[3]*RAIO[t[2]],16):t[1];if(t[0]==='c')c.push(s+L);if(t[0]==='s')o.salto=s+L*.45;if(t[0]==='l')o.lama=s+L*.5;s+=L}
 return{...STAGES.find(e=>e.id==='cacau'),id:'aula'+k,name:'Tutorial',sub:'',txt:'',seed,len:s-PRE,rel:.35,poca:0,atoleiro:0,traco,lamaEm:o.lama?[o.lama]:[],marca:{curvas:c,...o}}}
/* mapa do módulo Copiloto: usa só o terceiro pedaço do traçado, com cinco curvas */
const MAPA=(()=>{const a=[['r',700],['r',190],['c',1,4,.9],['r',210],['c',-1,2,1.3],['r',190],['c',1,2,1.2],['r',150]],
 b=[['r',170],['c',-1,3,1.2],['r',140],['c',1,5,.9],['r',160],['c',-1,4,1.25],['r',170],['c',1,1,1.4],['r',150],['c',-1,6,.65],['r',170]],c=[['s',340],['r',60],['l',300],['r',330]];
 const fim=t=>PRE+pistaAula(1,0,t).len,m=pistaAula(1,1984,[...a,...b,...c]);m.marca.ini=fim(a);m.marca.fim=fim([...a,...b]);m.portoes=[fim(a.slice(0,1)),m.marca.ini,m.marca.fim];return m})();
const PA=[pistaAula(0,1984,[['r',1600]]),
 MAPA,
 pistaAula(2,1986,[['r',240],['c',-1,5,.6],['s',290],['l',140],['r',80],['c',-1,6,.45],['r',260],['c',1,3,1.1],['r',100],['c',-1,4,.9],['r',150],['c',1,6,.6],['r',230]])];
/* ate: o que a pessoa precisa fazer; pos: até onde precisa chegar; trava: ouve com o carro parado */
const AULAS=[
 {nome:'Comandos',txt:'Acelerar, virar, frear, freio de mão e voltar à pista',passos:[
  {id:'c1',txt:'Vamos começar pelo básico. Acelere e siga pela estrada.',get teclas(){return dica('up')},get pad(){return botao('gas')},ate:()=>C.vf>13},
  {id:'c2',txt:'Agora vire para um lado e depois para o outro.',get teclas(){return dicaLados()},pad:'Analógico esquerdo',ate:a=>a.esq>.25&&a.dir>.25},
  {id:'c3',txt:'Use o freio até parar.',get teclas(){return dica('dn')},get pad(){return botao('fre')},ate:a=>Math.abs(C.vf)<1.2&&a.freou},
  {id:'c4',txt:'Continue segurando o freio, e o carro anda de ré.',get teclas(){return dica('dn')},get pad(){return botao('fre')},ate:()=>C.vf<-2.5},
  {id:'h1',txt:'Agora acelere, vire e puxe o freio de mão. O carro gira mais rápido, e isso ajuda nas curvas fechadas.',get teclas(){return tecla1('l')+' ou '+tecla1('r')+' + '+tecla1('hb')},get pad(){return'Analógico esquerdo + '+botao('hb')},ate:a=>a.puxou>.3},
  {id:'c5',txt:'Se sair da estrada ou ficar preso, você pode voltar para a pista. Experimente.',get teclas(){return dica('rec')},get pad(){return botao('rec')},ate:a=>a.voltou},
  {id:'c6',txt:'Troque a câmera e escolha a que enxerga melhor.',get teclas(){return dica('cam')},get pad(){return botao('cam')},ate:a=>camM!==a.cam}],
  fim:{id:'c7',txt:'Esses são os comandos principais.'}},
 {nome:'Copiloto',txt:'O que querem dizer o lado, o número e longa',passos:[
  {id:'n1',txt:'O copiloto descreve a estrada antes de você chegar. Primeiro o lado, depois o número.',trava:true},
  {id:'n2',txt:'Quanto menor o número, mais fechada a curva. Um é quase parando. Seis é quase reta.',trava:true,escala:true},
  {id:'n3',txt:'Longa significa que a curva demora a terminar. Espere para acelerar.',trava:true},
  {id:'n4',txt:'O aviso também aparece no alto da tela. Siga as notas até o fim do trecho.',pos:MAPA.marca.fim-25}],
  fim:{id:'n5',txt:'É assim que o copiloto ajuda você na corrida.'}},
 {nome:'Estrada',txt:'Salto, atoleiro, relógio e chegada',passos:[
  {id:'e0',txt:'A estrada tem obstáculos além das curvas. Neste módulo, você vai passar por um salto e por um atoleiro.',trava:true},
  {id:'e1',txt:'O primeiro é o salto. Deixe o carro reto um pouco antes da rampa. No ar, não vire nem use o freio.',pos:PA[2].marca.salto-110},
  {id:'e2',txt:'Deixe o carro reto e acelere.',get teclas(){return dica('up')},get pad(){return botao('gas')},pos:PA[2].marca.salto+22},
  {id:'e3',txt:'Agora vem um atoleiro. Entre com velocidade e continue acelerando.',get teclas(){return dica('up')},get pad(){return botao('gas')},pos:PA[2].marca.lama+26},
  {id:'e6',txt:'Os obstáculos acabaram. Agora siga o copiloto por mais duas curvas. Depois delas vem a chegada.',pos:PA[2].marca.curvas[3]},
  {id:'e4',txt:'A corrida tem três parciais e a chegada. Fora da pista, o carro perde tempo. Siga até o portão.',pos:PRE+PA[2].len}],
  fim:{id:'e5',txt:'Você chegou ao fim. Agora já conhece os comandos, o copiloto e os obstáculos. Boa corrida.'}}];
/* o que fazer em cada passo com os botões na tela */
const NO_TOQUE={c1:'Pedal grande',get c2(){return{slider:'Deslize o dedo para os lados',setas:'Setas',volante:'Gire o volante'}[tqModo]},c3:'Pedal pequeno',c4:'Pedal pequeno',h1:'Direção + Alavanca',c5:'Pista',c6:'Câmera',e2:'Pedal grande',e3:'Pedal grande'};
let aula=null;
const feitas=()=>store.get('modulos')||[],arqAula=id=>falas['aula'+id]??=novaFala(`vozes/tutorial/${id}.mp3${VERSAO}`);
function iniciaAula(i){const antes=aula?.antes||[M,E],L=AULAS[i];duelo=alvo=best=null;gar=false;audio();cala();
 setCar(CARS.find(c=>c.id==='quattro'),TEAMS[0]);store.set('carro',antes[0].id);store.set('equipe',antes[1].id);consertaCarro();
 if(T.st!==PA[i])build(PA[i]);const K0=PA[i].marca;if(K0.ini)T.notes=T.notes.filter(q=>q.s>K0.ini&&q.s<K0.fim);/* em Estrada, o copiloto só fala as duas curvas entre as explicações do narrador */
 for(const q of T.notes)q.said=+(i===2&&(q.s<K0.curvas[1]||q.s>K0.curvas[3]));
 clearFx();place((K0.ini||PRE)+14);C.sujo=0;time=0;cpi=9;splits=[];rec=[];ni=0;noteK='';$('note').innerHTML='';camM=0;
 aula={i,p:-1,antes};chamaCopiloto();daVez=VOZES.find(v=>v.id==='veterano');
 for(const p of[...L.passos,L.fim])arqAula(p.id);for(const q of T.notes)arqVoz(daVez,nota(q),1);
 $('best').textContent=L.nome;$('prog').innerHTML='<i id="pc"></i>';$('prog').hidden=true;$('nome').hidden=true;$('msg').classList.remove('on');show('run');snapCam();document.activeElement?.blur();proximoPasso()}
/* em Estrada, o copiloto espera o narrador acabar e mais uma pausa curta */
const narrando=()=>aula?.i===2&&(!!aula.fala||aula.t<aula.livre);
function encerraAula(){if(!aula)return;const a=aula.antes;aula=null;$('aula').hidden=true;$('prog').hidden=false;cala();setCar(a[0],a[1])}
/* fala e devolve o controle da fila para as notas quando acaba; ler é o tempo de leitura quando não há voz */
function falaAula(){const a=aula,{id,txt}=a.passo;cala();reagindo=false;a.fala=null;a.ler=a.t+1+txt.length*.055;if(!sound||!voice)return;const e=falando=a.fala=arqAula(id),acabou=()=>{if(a.fala===e){a.fala=null;a.ler=a.t+.3;a.livre=a.t+1.2}if(falando===e)proxima()};
 e.currentTime=0;e.onended=acabou;e.onerror=()=>{if(a.fala===e)a.fala=null;if(falando===e)proxima()};e.play().catch(e.onerror)}
function proximoPasso(){const a=aula,L=AULAS[a.i];a.p++;const p=L.passos[a.p]||L.fim,fim=p===L.fim;if(fim){blip(880,.3);blip(1318,.4);if(!depura)store.set('modulos',[...new Set([...feitas(),a.i])])}
 a.pad=usaPad;Object.assign(a,{t:0,livre:0,esq:0,dir:0,puxou:0,freou:false,voltou:false,feito:false,lembrou:0,cam:camM,passo:p});
 /* fora da estrada, a ré pode estar bloqueada por uma árvore */
 if(p.id==='c4'&&Math.abs(C.d)>4.5){place(C.s);snapCam()}
 const k=a.pad?p.pad:TOQUE?NO_TOQUE[p.id]:p.teclas;$('aula').hidden=false;$('aula').className='';$('aula').innerHTML=`<small>${L.nome}${fim?', concluído':`, passo ${a.p+1} de ${L.passos.length}`}</small><p>${p.txt}</p>${p.escala?'<div class="escala">'+[1,2,3,4,5,6].map(g=>noteH({g,dir:1}).replace(/Esquerda /,'')).join('')+'</div>':''}${k?`<kbd>${k}</kbd>`:''}<i>${a.pad?'View'+(fim?' continua':' pula este passo'):TOQUE?'Toque aqui para '+(fim?'continuar':'pular'):'Enter'+(fim?' continua':' pula este passo')}</i>`;falaAula()}
function pulaPasso(){const a=aula;if(!a||mode!=='run')return;if(a.passo===AULAS[a.i].fim)return fechaAula();
 /* ao pular um trecho de pista, leva o carro para onde o próximo passo começa */
 if(C.s<a.passo.pos){place(a.passo.pos+5);snapCam()}proximoPasso()}
function fechaAula(){const i=aula.i;encerraAula();abre('tutorial');const n=$('modulos').children[i+1]?.querySelector('button');(n||$('tutorial').querySelector('[data-volta]')).focus()}
/* chamado a cada passo da simulação, no lugar das parciais e da chegada */
function passoAula(dt,i){const a=aula,p=a.passo;a.t+=dt;if(C.st>.35)a.dir+=dt;if(C.st<-.35)a.esq+=dt;if(i.br)a.freou=true;if(i.hb&&Math.abs(C.st)>.15&&C.vf>4)a.puxou+=dt;
 /* pausa no meio da frase: começa a frase de novo */
 if(a.fala?.paused)falaAula();
 const lido=!a.fala&&a.t>a.ler;
 if(a.i===0&&C.s>T.fin-60){const v=C.vf;place(PRE+14);C.vx=Math.sin(C.a)*v;C.vz=Math.cos(C.a)*v;snapCam()}
 if(C.s>T.fin+POST-160){C.vx=C.vz=0}
 if(p===AULAS[a.i].fim){if(lido&&a.t>2.5)fechaAula();return}
 if(p.trava){if(lido)proximoPasso();return}
 if(!a.feito&&(p.pos?C.s>p.pos&&C.air<.16:p.ate(a))){a.feito=true;if(!p.pos){blip(660,.2);$('aula').className='feito';$('aula').querySelector('i').textContent='Feito'}}
 if(a.feito){if(lido)proximoPasso();return}
 if(p.pos&&lido&&a.t>a.ler+1.5)$('aula').hidden=true;
 /* quem ficou parado no passo ouve a instrução de novo */
 if(!p.pos&&lido&&a.t>a.ler+10&&a.lembrou<2){a.lembrou++;falaAula()}}

/* ---------- Telas ---------- */
function telaTutorial(){const f=feitas(),prox=AULAS.findIndex((_,i)=>!f.includes(i));$('modulos').innerHTML=AULAS.map((a,i)=>`<li><button data-m="${i}"${i===Math.max(prox,0)?' data-foco':''}><b>${i+1}. ${a.nome}</b><span>${a.txt}</span><em>${f.includes(i)?'Feito':''}</em></button></li>`).join('');
 for(const b of $('modulos').querySelectorAll('button'))b.onclick=()=>iniciaAula(+b.dataset.m)}
/* pergunta uma vez por conta, depois do primeiro acesso */
function aposEntrar(){const v=store.get('convite')||[];if(!conta||v.includes(conta.uid))return abre('titulo');store.set('convite',[...v,conta.uid]);abre('convite')}
$('btuto').onclick=()=>abre('tutorial');$('simtuto').onclick=()=>iniciaAula(0);
