'use strict';
/* ---------- Créditos ----------
   Músicas: nome, autor e página no OpenGameArt, todas CC0 */
const CREDITOS=[
 ['Funked Up','Joth','funked-up'],
 ['Midnight Cruiser','Zane Little Music','midnight-cruiser'],
 ['Funky House','Of Far Different Nature','funky-house'],
 ['Hot Roadway [Remake]','MintoDog','hot-roadway-remake'],
 ['Fever Stadium','MintoDog','fever-stadium'],
 ['Action Track','LushoGames','action-track'],
 ['Pixel Sprinter','Zane Little Music','pixel-sprinter'],
 ['Black Diamond','Joth','black-diamond'],
 ['Lost in the Snow Wave','hatmix','lost-in-the-snow-wave'],
 ['Happy synths loop with slight christmas feeling','3xBlast','happy-synths-loop-with-slight-christmas-feeling'],
 ['Arabic / Eastern Electronic Synth','agent178','arabic-eastern-electronic-synth'],
 ['Darbuka Delight','Adiutorium','darbuka-delight'],
 ['Sassy Sultan','iamoneabe','sassy-sultan'],
 ['Suez Crisis','Spring Spring','suez-crisis'],
 ['Country','Pro Sensory','country'],
 ['Sunny Side Up','Pro Sensory','sunny-side-up-updated-version'],
 ["Danza D' Bots II",'LushoGames','danza-d-bots-ii'],
 ['Bossa Nova','Joth','bossa-nova'],
 ['Mad Bossa','Spring Spring','mad-bossa'],
 ['Rhythm Garden','congusbongus','rhythm-garden'],
 ['Tropical Loop','wipics','tropical-loop']];
$('faixas').innerHTML=CREDITOS.map(([n,a,u])=>`<li><a href="https://opengameart.org/content/${u}" target="_blank" rel="noopener">${n}</a><span>${a}</span></li>`).join('');
$('bcred').onclick=()=>{abre('creditos');$('creditos').scrollTop=0};
