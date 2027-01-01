'use strict';
/* ---------- Trilha ----------
   Todas as faixas são CC0 (domínio público); autores e links em js/creditos.js.
   Cada lugar tem a sua lista, em ordem sorteada e sem repetir até acabar. */
const FAIXAS={
 menu:['funked-up', 'midnight-cruiser', 'funky-house'],
 Mundial:['hot-roadway', 'fever-stadium', 'action-track', 'pixel-sprinter'],
 Inverno:['black-diamond', 'lost-in-the-snow-wave', 'happy-synths'],
 Deserto:['arabsynthwave', 'darbuka-delight', 'sassy-sultan', 'suez-crisis'],
 'Sertão':['country', 'sunny-side-up', 'danza-d-bots'],
 Brasil:['bossa-nova', 'mad-bossa', 'rhythm-garden', 'tropical-loop']};
const VOL={menu:.5,corrida:.36,pausa:.14};
let som=null,saindo=[],lugar='',fila={},ultima='',semTrilha=false;
function sorteia(l){let f=fila[l];if(!f?.length){f=fila[l]=FAIXAS[l].map(a=>[Math.random(),a]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);if(f.length>1&&f[0]===ultima)f.push(f.shift())}return ultima=f.shift()}
function toca(l){if(som)saindo.push(som);lugar=l;const e=som=novaMusica('musicas/'+sorteia(l)+'.mp3');e.volume=0;
 e.onended=()=>{if(som===e){som=null;toca(lugar)}};
 /* sem o arquivo, volta a trilha sintetizada */
 e.onerror=()=>{if(som===e){som=null;semTrilha=true}};
 e.play().catch(()=>{})}
/* chamada a cada quadro: escolhe a lista do lugar e faz a passagem entre as faixas */
function trilha(dt){if(!AC||semTrilha||TOQUE&&!tocadores.length)return;const corre=mode!=='menu',l=corre?T.st.grupo:'menu',liga=sound&&musica&&!document.hidden;
 saindo=saindo.filter(e=>{e.volume=Math.max(0,e.volume-dt*.6);if(e.volume>0&&liga)return true;e.pause();e.removeAttribute('src');return false});
 if(!liga){if(som&&!som.paused)som.pause();return}
 if(!som||l!==lugar){toca(l);return}
 if(som.paused&&!som.ended)som.play().catch(()=>{});
 const v=mode==='pause'?VOL.pausa:(corre?VOL.corrida:VOL.menu)*(falando?.45:1);som.volume=clamp(som.volume+clamp(v-som.volume,-dt*.5,dt*.5),0,1)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&som)som.pause()});
