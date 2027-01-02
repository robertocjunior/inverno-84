'use strict';
/* ---------- Terrenos ----------
   Cada trecho tem um ou dois selos, e cada veículo também. Com um selo em comum, o carro rende mais.
   Ninguém fica mais lento que antes: o bônus só soma, e soma mais para quem é mais fraco. */
const TERRENOS={
 neve:['Neve e gelo','#a9d8ff','<g fill="none" stroke="#0c1a2a" stroke-width="2.4" stroke-linecap="round"><path id="r" d="M20 11v22M16.500 13.500 20 17l3.500-3.500M16.500 30.500 20 27l3.500 3.500"/><path d="M20 11v22M16.500 13.500 20 17l3.500-3.500M16.500 30.500 20 27l3.500 3.500" transform="rotate(60 20 22)"/><path d="M20 11v22M16.500 13.500 20 17l3.500-3.500M16.500 30.500 20 27l3.500 3.500" transform="rotate(120 20 22)"/></g>'],
 barro:['Lama e barro','#c98350','<g fill="#2a1206"><path d="M9 27c0-3 3-3 4-5s0-5 3-6 4 2 6 1 5-1 6 2-1 4 1 6 4 2 3 5-6 2-8 3-3 2-5 1-4-1-6-1-4-3-4-6z"/><circle cx="12" cy="14" r="2.300"/><circle cx="21" cy="11" r="1.800"/><circle cx="30.500" cy="13.500" r="2.600"/></g>'],
 praia:['Praia','#7fd6b4','<g fill="none" stroke="#07291f" stroke-width="2.600" stroke-linecap="round"><path d="M19 33c0-6 .5-11 3-16"/><path d="M22 17c-2-4-6-5-10-3M22 17c-4-1-8 1-9 6M22 17c1-4 5-6 9-3M22 17c4-1 7 2 7 6M22 17c-1-3 0-5 2-7"/><path d="M11 33.500h18"/></g>'],
 deserto:['Deserto','#f2c25c','<g fill="#3a2205"><circle cx="26.500" cy="15" r="4"/><path d="M7 27c5-5 9-6 13-2s7 3 13 0v7L20 39 7 32z"/></g><path d="M7 32c5-3 9-3 13 0s8 2 13 0" fill="none" stroke="#f2c25c" stroke-width="1.800"/>'],
 pedra:['Terra e pedra','#c9c0b0','<g fill="#2b2620" stroke="#c9c0b0" stroke-width="1.200" stroke-linejoin="round"><path d="M13 22l3-7 7-3 6 5 1 6z"/><path d="M6 32l2-7 6-4 7 4 1 7z"/><path d="M20 32l2-8 6-3 5 4 1.500 7z"/></g><path d="M16.500 18l5-3M10 27l4-3M24 27l4-3" stroke="#c9c0b0" stroke-width="1.500" stroke-linecap="round"/>'],
 asfalto:['Asfalto','#98a8ba','<path d="M15 11h10l6 22H9z" fill="#10161e"/><path d="M20 13v4M20 20v4.500M20 28v5" stroke="#f4d35e" stroke-width="2.200"/>']};
const DO_TRECHO={},DO_CARRO={};
for(const[t,l]of Object.entries({
 neve:'rovaniemi vargasen sestriere porvenir turini',asfalto:'calvi turini',
 pedra:'ouninpohja fafe safari elatia condor chocolate atacama veadeiros serradamesa canastra colatina sertao',
 barro:'sweetlamb bacabal transamazonica cacau sooretama pedraazul',
 praia:'regencia juparana barreirinhas lagorosa',deserto:'tenere rubalkhali uyuni atacama alula jalapao'}))for(const i of l.split(' '))(DO_TRECHO[i]??=[]).push(t);
for(const[t,l]of Object.entries({
 neve:'quattro delta evo mini a110',asfalto:'stratos a110 xsara r5 p206 mini',
 pedra:'lince escort quattro t16 impreza evo p206 celica xsara',
 barro:'willys band t4 l200 rs200 impreza celica',
 praia:'x3 t4 dakar willys l200 ranger',deserto:'dakar pajero hilux ranger t16 x3 band'}))for(const i of l.split(' '))(DO_CARRO[i]??=[]).push(t);
const doTrecho=s=>DO_TRECHO[s?.id]||[],doCarro=c=>DO_CARRO[c?.id]||[],combina=(c,s)=>doCarro(c).some(t=>doTrecho(s).includes(t));
/* números que a física usa; sem selo em comum, são os do próprio carro */
const ajustado=c=>({vm:Math.max(c.vm*1.01,mix(c.vm,50.6,.8)),ac:Math.max(c.ac*1.02,mix(c.ac,14.3,.8)),gr:c.gr*1.06,of:(c.of||1)*.7,bonus:true});
let rendC,rendS,rendV;
function rende(c=M,s=T.st){if(c!==rendC||s!==rendS){rendC=c;rendS=s;rendV=combina(c,s)?ajustado(c):{vm:c.vm,ac:c.ac,gr:c.gr,of:c.of||1,bonus:false}}return rendV}
/* selo hexagonal; aceso quando há combinação */
const SELOS={};for(const[k,[,cor,ic]]of Object.entries(TERRENOS))SELOS[k]='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 44"><path d="M20 1.500 38 11.800v20.400L20 42.500 2 32.200V11.800z" fill="${cor}" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linejoin="round"/>${ic.replace(' id="r"','')}</svg>`);
const selo=(t,luz='')=>`<em class="selo ${luz}" role="img" title="${TERRENOS[t][0]}" aria-label="${TERRENOS[t][0]}" style="background-image:url(&quot;${SELOS[t]}&quot;)"></em>`;
const selosTrecho=s=>`<span class="selos">${doTrecho(s).map(t=>selo(t)).join('')}</span>`;
const selosVeiculo=c=>`<span class="selos">${doCarro(c).map(t=>selo(t)).join('')}</span>`;
const selosCarro=(c,s)=>`<span class="selos">${doCarro(c).map(t=>selo(t,doTrecho(s).includes(t)?'aceso':'apagado')).join('')}</span>`;
