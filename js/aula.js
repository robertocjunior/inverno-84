'use strict';
/* ---------- Tutorial ----------
   Quatro módulos em um trecho próprio, fora da lista de corridas. Cada passo só termina quando a pessoa faz o que foi pedido.
   A voz é do Veterano, em vozes/tutorial/<passo>.mp3; sem o áudio, fica o texto na tela. */
const RAIO={1:28,2:38,3:55,4:80,5:125,6:180};
/* r reta, c curva (lado, número, ângulo), s reta com salto, l reta com atoleiro, m começo de módulo */
const TRACO=[['m'],['r',700],
 ['m'],['r',190],['c',1,4,.9],['r',210],['c',-1,2,1.3],['r',190],['c',1,2,1.2],['r',150],
 ['m'],['r',170],['c',-1,3,1.2],['r',140],['c',1,5,.9],['r',160],['c',-1,4,1.25],['r',170],['c',1,1,1.4],['r',150],['c',-1,6,.65],['r',170],
 ['m'],['s',340],['r',60],['l',300],['r',330]];
const ESCOLA=(()=>{let s=PRE+10;const m=[],c=[],o={};for(const t of TRACO){const L=t[0]==='c'?Math.max(t[3]*RAIO[t[2]],16):t[1]||0;if(t[0]==='m')m.push(s);if(t[0]==='c')c.push([s,s+L]);if(t[0]==='s')o.salto=s+L*.45;if(t[0]==='l')o.lama=s+L*.5;s+=L}
 return{...STAGES.find(e=>e.id==='cacau'),id:'escola',name:'Fazenda Escola',sub:'Tutorial',txt:'',seed:1984,len:s-PRE,rel:.35,poca:0,atoleiro:0,traco:TRACO,lamaEm:[o.lama],portoes:m.slice(1),marcas:{m:[...m,s],c,...o}}})();
const MK=ESCOLA.marcas,CV=MK.c;
/* trava: ouve parado; ate: condição para avançar; volta: [limite, para onde voltar, aviso] se passar sem fazer */
const AULAS=[
 {nome:'Comandos',txt:'Acelerar, virar, frear, ré e voltar à pista',passos:[
  {id:'c1',txt:'Bem-vindo à escola! Seta para cima ou W acelera. Anda, que o relógio não espera!',teclas:'↑ ou W',pad:'RT',ate:()=>C.vf>13},
  {id:'c2',txt:'Bom! Agora vira para um lado e para o outro. Setas, ou A e D.',teclas:'← → ou A D',pad:'Direcional esquerdo',ate:a=>a.esq>.25&&a.dir>.25},
  {id:'c3',txt:'Agora freia! Seta para baixo ou S, até parar.',teclas:'↓ ou S',pad:'LT',ate:a=>Math.abs(C.vf)<1.2&&a.freou},
  {id:'c4',txt:'Continua segurando, que ele anda de ré.',teclas:'↓ ou S',pad:'LT',ate:()=>C.vf<-2.5},
  {id:'c5',txt:'Saiu da estrada ou ficou preso? Aperta R, que eu te levo de volta. Experimenta!',teclas:'R',pad:'Y',ate:a=>a.voltou},
  {id:'c6',txt:'A tecla C troca a câmera. Escolhe a que você enxerga melhor.',teclas:'C',ate:a=>camM!==a.cam||a.pad&&a.lido}],
  fim:{id:'c7',txt:'Aprendeu a mexer no carro. Já é alguma coisa!'}},
 {nome:'Curvas',txt:'Frear antes, sair acelerando e usar o freio de mão',passos:[
  {id:'v1',txt:'Curva é assim: freia na reta, vira, e só acelera na saída. Nessa ordem!',trava:true},
  {id:'v2',txt:'Vem uma curva média para a esquerda. Alivia, vira e acelera!',teclas:'↓ depois ←',pad:'LT e direcional',ate:()=>C.s>CV[0][1]+15},
  {id:'v3',txt:'A próxima é fechada, para a direita. Vira e dá um toque no freio de mão, na barra de espaço.',teclas:'→ + Espaço',pad:'Direcional + A',ate:a=>a.puxou&&C.s>CV[1][0]-15,volta:[CV[1][1]+12,CV[1][0]-130,'v3e']},
  {id:'v4',txt:'Isso! Solta o freio de mão, aponta para onde quer ir e acelera.',teclas:'↑',pad:'RT',ate:()=>C.s>CV[1][1]+25&&C.vf>9},
  {id:'v5',txt:'Agora sozinho. Esquerda, fechada!',teclas:'← + Espaço',pad:'Direcional + A',ate:()=>C.s>CV[2][1]+20}],
  fim:{id:'v6',txt:'Até que você leva jeito. Mas não se anima!'}},
 {nome:'Copiloto',txt:'O que querem dizer o lado, o número e longa',notas:true,passos:[
  {id:'n1',txt:'Eu leio a estrada antes de você. Primeiro o lado, depois o número.',trava:true},
  {id:'n2',txt:'Quanto menor o número, mais fechada a curva. Um é quase parando. Seis é pé embaixo!',trava:true,escala:true},
  {id:'n3',txt:'Longa quer dizer que a curva demora a acabar. Não acelera cedo!',trava:true},
  {id:'n4',txt:'O aviso também aparece no alto da tela. Agora vai, e confia em mim!',some:true,ate:()=>C.s>MK.m[3]-25}],
  fim:{id:'n5',txt:'Viu só? Escutou, chegou inteiro!'}},
 {nome:'Estrada',txt:'Salto, atoleiro, relógio e chegada',notas:true,passos:[
  {id:'e1',txt:'Estrada tem surpresa. No salto, endireita o carro antes e não freia no ar!',trava:true},
  {id:'e2',txt:'Vai, pé embaixo! O salto é logo ali.',teclas:'↑',pad:'RT',ate:()=>C.s>MK.salto+22&&C.air<.16},
  {id:'e3',txt:'Agora um atoleiro. Entra embalado e não tira o pé!',teclas:'↑',pad:'RT',ate:()=>C.s>MK.lama+26},
  {id:'e4',txt:'Na corrida vale o relógio: três parciais e a chegada. Fora da pista você perde tempo. Acelera até o portão!',ate:()=>C.s>T.fin}],
  fim:{id:'e5',txt:'Terminou! Agora já dá para sentar do seu lado sem rezar. Bom trabalho!'}}];
const AVISOS={v3e:'Faltou o freio de mão. De novo, e com vontade!'};
let aula=null;
const feitas=()=>store.get('aulas')||[],arqAula=id=>falas['aula'+id]??=Object.assign(new Audio(`vozes/tutorial/${id}.mp3`),{preload:'auto'});
function iniciaAula(i){const antes=aula?.antes||[M,E],L=AULAS[i];duelo=alvo=best=null;gar=false;audio();cala();
 setCar(CARS.find(c=>c.id==='quattro'),TEAMS[0]);store.set('carro',antes[0].id);store.set('equipe',antes[1].id);
 if(T.st!==ESCOLA)build(ESCOLA);T.todas??=T.notes;T.notes=L.notas?T.todas.filter(q=>q.s>MK.m[i]&&q.s<MK.m[i+1]):[];for(const q of T.notes)q.said=0;
 clearFx();place(MK.m[i]+14);C.sujo=0;time=0;cpi=9;splits=[];rec=[];ni=0;noteK='';$('note').innerHTML='';camM=0;
 aula={i,p:-1,antes,ini:MK.m[i]+14,lim:MK.m[i+1]};chamaCopiloto();daVez=VOZES.find(v=>v.id==='veterano');
 for(const p of[...L.passos,L.fim])arqAula(p.id);for(const q of T.notes)for(let n=1;n<=variacoes(nota(q));n++)arqVoz(daVez,nota(q),n);
 $('best').textContent=L.nome;$('prog').innerHTML='<i id="pc"></i>';$('prog').hidden=true;$('nome').hidden=true;$('msg').classList.remove('on');show('run');snapCam();document.activeElement?.blur();proximoPasso()}
function encerraAula(){if(!aula)return;const a=aula.antes;aula=null;$('aula').hidden=true;$('prog').hidden=false;cala();if(T.todas)T.notes=T.todas;setCar(a[0],a[1])}
/* fala e devolve o controle da fila para as notas quando acaba */
function falaAula(id,txt){cala();reagindo=false;aula.fala=null;aula.ler=1+txt.length*.055;if(!sound||!voice)return;const e=falando=aula.fala=arqAula(id),a=aula,acabou=()=>{if(a.fala===e){a.fala=null;a.ler=Math.min(a.ler,a.t+.35)}if(falando===e)proxima()};
 e.currentTime=0;e.onended=acabou;e.onerror=()=>{if(a.fala===e)a.fala=null;if(falando===e)proxima()};e.play().catch(e.onerror)}
function proximoPasso(){const a=aula,L=AULAS[a.i];a.p++;const p=a.p<L.passos.length?L.passos[a.p]:L.fim;if(a.p<L.passos.length&&a.p)blip(660,.2);if(p===L.fim){blip(880,.3);blip(1318,.4);store.set('aulas',[...new Set([...feitas(),a.i])])}
 a.pad=!![...(navigator.getGamepads?.()||[])].find(Boolean);Object.assign(a,{t:0,esq:0,dir:0,max:Math.abs(C.vf),freou:false,voltou:false,puxou:false,lido:false,cam:camM,ok:0,passo:p});
 /* fora da estrada, a ré pode estar bloqueada por uma árvore */
 if(p.id==='c4'&&Math.abs(C.d)>4.5){place(C.s);snapCam()}
 const k=a.pad?p.pad:p.teclas;$('aula').hidden=false;$('aula').innerHTML=`<small>${L.nome}${p===L.fim?', concluído':`, passo ${a.p+1} de ${L.passos.length}`}</small><p>${p.txt}</p>${p.escala?'<div class="escala">'+[1,2,3,4,5,6].map(g=>noteH({g,dir:1}).replace(/Esquerda /,'')).join('')+'</div>':''}${k?`<kbd>${k}</kbd>`:''}<i>${p===L.fim?'Enter continua':'Enter pula este passo'}</i>`;falaAula(p.id,p.txt)}
function pulaPasso(){const a=aula;if(!a||mode!=='run')return;if(a.p>=AULAS[a.i].passos.length)return fechaAula();
 /* ao pular um trecho de pista, leva o carro para onde o próximo passo começa */
 const q={v2:CV[0][1]+20,v3:CV[1][1]+16,v4:CV[1][1]+30,v5:CV[2][1]+25,e2:MK.salto+40,e3:MK.lama+40}[a.passo.id];if(q&&C.s<q){place(q);snapCam()}proximoPasso()}
function fechaAula(){const i=aula.i;encerraAula();abre('tutorial');const n=$('modulos').children[i+1]?.querySelector('button');(n||$('tutorial').querySelector('[data-volta]')).focus()}
/* chamado a cada passo da simulação, no lugar das parciais e da chegada */
function passoAula(dt,i){const a=aula,p=a.passo;a.t+=dt;if(a.fala?.paused)a.fala=null;if(C.st>.35)a.dir+=dt;if(C.st<-.35)a.esq+=dt;a.max=Math.max(a.max,Math.abs(C.vf));if(i.br)a.freou=true;if(i.hb&&Math.abs(C.st)>.15&&C.vf>5)a.puxou=true;
 a.lido=!a.fala&&a.t>a.ler;if(p.some&&a.lido&&a.t>6)$('aula').hidden=true;
 if(p===AULAS[a.i].fim){if(a.lido&&a.t>2.5)fechaAula();return}
 /* o módulo de comandos dá voltas na mesma reta */
 if(a.i===0&&C.s>a.lim-60){const v=C.vf;place(a.ini);C.vx=Math.sin(C.a)*v;C.vz=Math.cos(C.a)*v;snapCam()}
 if(p.volta&&C.s>p.volta[0]&&!a.puxou){place(p.volta[1]);snapCam();a.esq=a.dir=0;const t=AVISOS[p.volta[2]];$('aula').querySelector('p').textContent=t;falaAula(p.volta[2],t);return}
 if(p.trava?a.lido:p.ate(a))a.ok+=dt;if(a.ok>(p.trava?.15:.35))proximoPasso()}

/* ---------- Telas ---------- */
function telaTutorial(){const f=feitas(),prox=AULAS.findIndex((_,i)=>!f.includes(i));$('modulos').innerHTML=AULAS.map((a,i)=>`<li><button data-m="${i}"${i===Math.max(prox,0)?' data-foco':''}><b>${i+1}. ${a.nome}</b><span>${a.txt}</span><em>${f.includes(i)?'Feito':''}</em></button></li>`).join('');
 for(const b of $('modulos').querySelectorAll('button'))b.onclick=()=>iniciaAula(+b.dataset.m)}
/* pergunta uma vez por conta, depois do primeiro acesso */
function aposEntrar(){const v=store.get('convite')||[];if(!conta||v.includes(conta.uid))return abre('titulo');store.set('convite',[...v,conta.uid]);abre('convite')}
$('btuto').onclick=()=>abre('tutorial');$('simtuto').onclick=()=>iniciaAula(0);
